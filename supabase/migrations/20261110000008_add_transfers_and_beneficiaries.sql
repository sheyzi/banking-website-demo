create table if not exists public.beneficiaries (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references public.profiles (id) on delete cascade,
	scope text not null check (scope in ('local', 'international')),
	name text not null check (char_length(name) between 1 and 120),
	account_identifier text not null check (char_length(account_identifier) between 4 and 34),
	bank_name text not null check (char_length(bank_name) between 1 and 120),
	account_type text not null default 'Checking' check (account_type in ('Checking', 'Savings')),
	routing_number text check (routing_number is null or routing_number ~ '^[0-9]{9}$'),
	swift_code text check (
		swift_code is null or swift_code ~ '^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$'
	),
	country text,
	bank_address text check (bank_address is null or char_length(bank_address) <= 200),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	unique (user_id, scope, account_identifier)
);

create index if not exists beneficiaries_user_scope_idx
	on public.beneficiaries (user_id, scope, created_at desc);

alter table public.beneficiaries enable row level security;

grant select, insert, update, delete on public.beneficiaries to authenticated;
grant all on public.beneficiaries to service_role;

create policy "Members can read their own beneficiaries"
	on public.beneficiaries
	for select
	to authenticated
	using ((select auth.uid()) = user_id);

create policy "Members can add their own beneficiaries"
	on public.beneficiaries
	for insert
	to authenticated
	with check ((select auth.uid()) = user_id);

create policy "Members can update their own beneficiaries"
	on public.beneficiaries
	for update
	to authenticated
	using ((select auth.uid()) = user_id)
	with check ((select auth.uid()) = user_id);

create policy "Members can delete their own beneficiaries"
	on public.beneficiaries
	for delete
	to authenticated
	using ((select auth.uid()) = user_id);

create index if not exists transactions_user_type_status_created_idx
	on public.transactions (user_id, type, status, created_at desc);

drop function if exists public.get_account_summary();

create or replace function public.get_account_summary()
returns table (
	available_cents bigint,
	pending_cents bigint,
	pending_count bigint,
	money_in_cents bigint,
	money_out_cents bigint,
	daily_deposit_cents bigint,
	pending_out_cents bigint,
	pending_out_count bigint,
	daily_transfer_cents bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
	with scoped as (
		select *
		from public.transactions
		where user_id = (select auth.uid())
	)
	select
		(
			coalesce(sum(amount_cents) filter (where status = 'completed'), 0)
			+ coalesce(sum(amount_cents) filter (where status = 'pending' and amount_cents < 0), 0)
		)::bigint,
		coalesce(sum(amount_cents) filter (where status = 'pending' and amount_cents > 0), 0)::bigint,
		count(*) filter (where status = 'pending' and amount_cents > 0)::bigint,
		coalesce(sum(amount_cents) filter (
			where status = 'completed'
				and amount_cents > 0
				and coalesce(settled_at, created_at) >= date_trunc('month', now())
		), 0)::bigint,
		coalesce(sum(-amount_cents) filter (
			where status = 'completed'
				and amount_cents < 0
				and coalesce(settled_at, created_at) >= date_trunc('month', now())
		), 0)::bigint,
		coalesce(sum(amount_cents) filter (
			where type = 'deposit'
				and method is not null
				and status in ('pending', 'completed')
				and created_at >= date_trunc('day', now())
		), 0)::bigint,
		coalesce(sum(-amount_cents) filter (
			where status = 'pending' and amount_cents < 0
		), 0)::bigint,
		count(*) filter (where status = 'pending' and amount_cents < 0)::bigint,
		coalesce(sum(-amount_cents) filter (
			where type = 'transfer'
				and status in ('pending', 'completed')
				and created_at >= date_trunc('day', now())
		), 0)::bigint
	from scoped;
$$;

revoke all on function public.get_account_summary() from public, anon;
grant execute on function public.get_account_summary() to authenticated;

create or replace function public.create_transfer(
	p_scope text,
	p_amount_cents bigint,
	p_beneficiary_name text,
	p_account_identifier text,
	p_bank_name text,
	p_account_type text,
	p_routing_number text,
	p_swift_code text,
	p_country text,
	p_bank_address text,
	p_memo text,
	p_beneficiary_id uuid default null
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_user_id uuid := auth.uid();
	v_identifier text;
	v_fee_cents bigint;
	v_total_cents bigint;
	v_available_cents bigint;
	v_daily_cents bigint;
	v_reference text;
	v_description text;
	v_metadata jsonb;
	v_transaction public.transactions;
begin
	if v_user_id is null then
		raise exception 'Not authenticated';
	end if;

	if p_scope not in ('local', 'international') then
		raise exception 'Choose a valid transfer type';
	end if;

	if p_amount_cents is null or p_amount_cents < 1000 then
		raise exception 'Enter a transfer amount of at least $10.00';
	end if;

	if p_amount_cents > 2500000 then
		raise exception 'Transfers cannot exceed $25,000.00';
	end if;

	if p_beneficiary_name is null or btrim(p_beneficiary_name) = '' then
		raise exception 'Enter the beneficiary name';
	end if;

	if p_bank_name is null or btrim(p_bank_name) = '' then
		raise exception 'Enter the bank name';
	end if;

	if p_account_type not in ('Checking', 'Savings') then
		raise exception 'Choose a valid account type';
	end if;

	v_identifier := regexp_replace(btrim(p_account_identifier), '[^A-Za-z0-9]', '', 'g');

	if length(v_identifier) < 4 or length(v_identifier) > 34 then
		raise exception 'Enter a valid account number or IBAN';
	end if;

	if p_scope = 'local' then
		if v_identifier !~ '^[0-9]{4,17}$' then
			raise exception 'Enter a valid account number';
		end if;

		if p_routing_number is null or p_routing_number !~ '^[0-9]{9}$' then
			raise exception 'Enter a valid 9-digit routing number';
		end if;
	else
		if p_swift_code is null or p_swift_code !~ '^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$' then
			raise exception 'Enter a valid SWIFT/BIC code';
		end if;

		if p_country is null or btrim(p_country) = '' then
			raise exception 'Choose the beneficiary country';
		end if;

		if p_bank_address is null or btrim(p_bank_address) = '' then
			raise exception 'Enter the bank address';
		end if;
	end if;

	if p_beneficiary_id is not null and not exists (
		select 1
		from public.beneficiaries
		where id = p_beneficiary_id and user_id = v_user_id
	) then
		raise exception 'Beneficiary not found';
	end if;

	v_fee_cents := case when p_scope = 'international' then 2500 else 0 end;
	v_total_cents := p_amount_cents + v_fee_cents;

	select (
		coalesce(sum(amount_cents) filter (where status = 'completed'), 0)
		+ coalesce(sum(amount_cents) filter (where status = 'pending' and amount_cents < 0), 0)
	)::bigint
	into v_available_cents
	from public.transactions
	where user_id = v_user_id;

	if v_total_cents > v_available_cents then
		raise exception 'This transfer exceeds your available balance';
	end if;

	select coalesce(sum(-amount_cents), 0)::bigint
	into v_daily_cents
	from public.transactions
	where user_id = v_user_id
		and type = 'transfer'
		and status in ('pending', 'completed')
		and created_at >= date_trunc('day', now());

	if v_daily_cents + v_total_cents > 2500000 then
		raise exception 'This transfer would exceed your $25,000.00 daily transfer limit';
	end if;

	v_reference := case when p_scope = 'local' then 'LTR-' else 'ITR-' end
		|| to_char(now(), 'YYYYMMDD') || '-'
		|| upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

	v_description := case
		when p_scope = 'local' then 'Local transfer to '
		else 'International wire to '
	end || left(btrim(p_beneficiary_name), 120);

	v_metadata := jsonb_strip_nulls(jsonb_build_object(
		'channel', p_scope,
		'beneficiary_id', p_beneficiary_id,
		'beneficiary_name', left(btrim(p_beneficiary_name), 120),
		'bank_name', left(btrim(p_bank_name), 120),
		'account_last4', right(v_identifier, 4),
		'account_type', p_account_type,
		'routing_number', p_routing_number,
		'swift_code', p_swift_code,
		'country', p_country,
		'bank_address', p_bank_address,
		'transfer_amount_cents', p_amount_cents,
		'fee_cents', v_fee_cents,
		'total_cents', v_total_cents,
		'memo', nullif(left(btrim(coalesce(p_memo, '')), 140), '')
	));

	insert into public.transactions (
		user_id,
		reference,
		type,
		status,
		method,
		network,
		description,
		category,
		amount_cents,
		metadata
	)
	values (
		v_user_id,
		v_reference,
		'transfer',
		'pending',
		null,
		null,
		v_description,
		'Transfer',
		-v_total_cents,
		v_metadata
	)
	returning * into v_transaction;

	return v_transaction;
end;
$$;

revoke all on function public.create_transfer(text, bigint, text, text, text, text, text, text, text, text, text, uuid)
	from public, anon;
grant execute on function public.create_transfer(text, bigint, text, text, text, text, text, text, text, text, text, uuid)
	to authenticated;

create or replace function public.settle_transfer(p_reference text)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_transaction public.transactions;
begin
	if p_reference is null or btrim(p_reference) = '' then
		raise exception 'Transfer reference is required';
	end if;

	update public.transactions
	set status = 'completed',
		settled_at = now()
	where reference = p_reference
		and type = 'transfer'
		and status = 'pending'
	returning * into v_transaction;

	if v_transaction.id is null then
		raise exception 'Pending transfer not found';
	end if;

	return v_transaction;
end;
$$;

revoke all on function public.settle_transfer(text) from public, anon, authenticated;
grant execute on function public.settle_transfer(text) to service_role;
