create table if not exists public.deposit_settings (
	id smallint primary key default 1 check (id = 1),
	bank_name text not null default 'BMU Bank',
	account_holder text,
	routing_number text not null default '121000002',
	account_number text,
	bank_instructions text not null default 'Use your BMU account number as the memo so we can match the transfer.',
	usdt_address text not null default 'TQ7mK2vN9pR4sX8cD3fG6hJ1kL5nP0qS2t',
	usdt_network text not null default 'TRC20',
	usdt_rate_cents bigint not null default 100 check (usdt_rate_cents > 0),
	bitcoin_address text not null default 'bc1q7x9k2m4n8p3r5t6v0w2y4z6a8c0e2g4h6j8k7l',
	bitcoin_network text not null default 'Bitcoin',
	bitcoin_rate_cents bigint not null default 10000000 check (bitcoin_rate_cents > 0),
	use_live_rates boolean not null default true,
	updated_at timestamp with time zone not null default now(),
	updated_by uuid references auth.users (id) on delete set null
);

insert into public.deposit_settings (id)
values (1)
on conflict (id) do nothing;

alter table public.deposit_settings enable row level security;

drop policy if exists "Signed-in users can read deposit settings" on public.deposit_settings;

create policy "Signed-in users can read deposit settings"
	on public.deposit_settings
	for select
	to authenticated
	using (true);

create or replace function public.admin_update_deposit_settings(
	p_bank_name text,
	p_account_holder text,
	p_routing_number text,
	p_account_number text,
	p_bank_instructions text,
	p_usdt_address text,
	p_usdt_network text,
	p_usdt_rate_cents bigint,
	p_bitcoin_address text,
	p_bitcoin_network text,
	p_bitcoin_rate_cents bigint,
	p_use_live_rates boolean
)
returns public.deposit_settings
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_settings public.deposit_settings;
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if coalesce(btrim(p_bank_name), '') = '' or length(btrim(p_bank_name)) > 120 then
		raise exception 'Enter a bank name';
	end if;

	if coalesce(btrim(p_routing_number), '') !~ '^[0-9]{9}$' then
		raise exception 'Enter a valid 9-digit routing number';
	end if;

	if coalesce(btrim(p_account_number), '') <> ''
		and btrim(p_account_number) !~ '^[0-9]{4,17}$' then
		raise exception 'Enter a valid shared account number or leave it blank';
	end if;

	if coalesce(btrim(p_bank_instructions), '') = ''
		or length(btrim(p_bank_instructions)) > 500 then
		raise exception 'Enter transfer instructions';
	end if;

	if coalesce(btrim(p_usdt_address), '') = '' or length(btrim(p_usdt_address)) > 200 then
		raise exception 'Enter a USDT wallet address';
	end if;

	if coalesce(btrim(p_usdt_network), '') = '' or length(btrim(p_usdt_network)) > 40 then
		raise exception 'Enter a USDT network label';
	end if;

	if p_usdt_rate_cents is null or p_usdt_rate_cents < 1 or p_usdt_rate_cents > 1000000000 then
		raise exception 'Enter a valid USDT fallback rate';
	end if;

	if coalesce(btrim(p_bitcoin_address), '') = '' or length(btrim(p_bitcoin_address)) > 200 then
		raise exception 'Enter a Bitcoin wallet address';
	end if;

	if coalesce(btrim(p_bitcoin_network), '') = '' or length(btrim(p_bitcoin_network)) > 40 then
		raise exception 'Enter a Bitcoin network label';
	end if;

	if p_bitcoin_rate_cents is null or p_bitcoin_rate_cents < 1 or p_bitcoin_rate_cents > 1000000000 then
		raise exception 'Enter a valid Bitcoin fallback rate';
	end if;

	insert into public.deposit_settings (
		id,
		bank_name,
		account_holder,
		routing_number,
		account_number,
		bank_instructions,
		usdt_address,
		usdt_network,
		usdt_rate_cents,
		bitcoin_address,
		bitcoin_network,
		bitcoin_rate_cents,
		use_live_rates,
		updated_at,
		updated_by
	)
	values (
		1,
		btrim(p_bank_name),
		nullif(btrim(coalesce(p_account_holder, '')), ''),
		btrim(p_routing_number),
		nullif(btrim(coalesce(p_account_number, '')), ''),
		btrim(p_bank_instructions),
		btrim(p_usdt_address),
		btrim(p_usdt_network),
		p_usdt_rate_cents,
		btrim(p_bitcoin_address),
		btrim(p_bitcoin_network),
		p_bitcoin_rate_cents,
		coalesce(p_use_live_rates, true),
		now(),
		auth.uid()
	)
	on conflict (id) do update
	set bank_name = excluded.bank_name,
		account_holder = excluded.account_holder,
		routing_number = excluded.routing_number,
		account_number = excluded.account_number,
		bank_instructions = excluded.bank_instructions,
		usdt_address = excluded.usdt_address,
		usdt_network = excluded.usdt_network,
		usdt_rate_cents = excluded.usdt_rate_cents,
		bitcoin_address = excluded.bitcoin_address,
		bitcoin_network = excluded.bitcoin_network,
		bitcoin_rate_cents = excluded.bitcoin_rate_cents,
		use_live_rates = excluded.use_live_rates,
		updated_at = excluded.updated_at,
		updated_by = excluded.updated_by
	returning * into v_settings;

	return v_settings;
end;
$$;

revoke all on function public.admin_update_deposit_settings(text, text, text, text, text, text, text, bigint, text, text, bigint, boolean)
	from public, anon;
grant execute on function public.admin_update_deposit_settings(text, text, text, text, text, text, text, bigint, text, text, bigint, boolean)
	to authenticated, service_role;

create or replace function public.admin_list_members(
	p_search text default null,
	p_kyc text default null,
	p_limit integer default 10,
	p_offset integer default 0
)
returns table (
	user_id uuid,
	full_name text,
	email text,
	account_number text,
	role text,
	account_type text,
	kyc_status text,
	available_cents bigint,
	pending_in_cents bigint,
	pending_out_cents bigint,
	created_at timestamp with time zone,
	total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_kyc is not null and p_kyc not in ('approved', 'pending', 'unverified') then
		raise exception 'Choose a valid verification filter';
	end if;

	return query
	with filtered as (
		select
			p.id as user_id,
			p.full_name,
			u.email::text as email,
			p.account_number,
			p.role,
			p.account_type,
			k.status::text as kyc_status,
			(
				coalesce(sum(t.amount_cents) filter (where t.status = 'completed'), 0)
				+ coalesce(sum(t.amount_cents) filter (
					where t.status = 'pending' and t.amount_cents < 0
				), 0)
			)::bigint as available_cents,
			coalesce(sum(t.amount_cents) filter (
				where t.type = 'deposit' and t.method is not null and t.status = 'pending'
			), 0)::bigint as pending_in_cents,
			coalesce(sum(-t.amount_cents) filter (
				where t.type = 'transfer' and t.status = 'pending'
			), 0)::bigint as pending_out_cents,
			p.created_at
		from public.profiles p
		join auth.users u on u.id = p.id
		left join public.kyc_applications k on k.user_id = p.id
		left join public.transactions t on t.user_id = p.id
		where (
			coalesce(btrim(p_search), '') = ''
			or p.full_name ilike '%' || btrim(p_search) || '%'
			or u.email ilike '%' || btrim(p_search) || '%'
			or p.account_number ilike '%' || btrim(p_search) || '%'
		)
		group by p.id, p.full_name, u.email, p.account_number, p.role, p.account_type, k.status, p.created_at
	)
	select
		f.user_id,
		f.full_name,
		f.email,
		f.account_number,
		f.role,
		f.account_type,
		f.kyc_status,
		f.available_cents,
		f.pending_in_cents,
		f.pending_out_cents,
		f.created_at,
		count(*) over () as total_count
	from filtered f
	where (
		p_kyc is null
		or (p_kyc = 'approved' and f.kyc_status = 'approved')
		or (p_kyc = 'pending' and f.kyc_status = 'pending')
		or (p_kyc = 'unverified' and (
			f.kyc_status is null or f.kyc_status in ('draft', 'rejected')
		))
	)
	order by f.created_at desc
	limit greatest(1, least(coalesce(p_limit, 10), 100))
	offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

revoke all on function public.admin_list_members(text, text, integer, integer) from public, anon;
grant execute on function public.admin_list_members(text, text, integer, integer)
	to authenticated, service_role;

create or replace function public.admin_member_access(p_user_id uuid)
returns table (
	email text,
	has_pin boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_user_id is null then
		raise exception 'Member is required';
	end if;

	return query
	select
		u.email::text,
		exists (
			select 1
			from public.member_pins mp
			where mp.user_id = p_user_id
		)
	from auth.users u
	where u.id = p_user_id;
end;
$$;

revoke all on function public.admin_member_access(uuid) from public, anon;
grant execute on function public.admin_member_access(uuid) to authenticated, service_role;

create or replace function public.admin_update_member(
	p_user_id uuid,
	p_phone text,
	p_address_line1 text,
	p_address_line2 text,
	p_city text,
	p_state text,
	p_country text,
	p_zip text,
	p_account_type text
)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_profile public.profiles;
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_user_id is null then
		raise exception 'Member is required';
	end if;

	if coalesce(btrim(p_account_type), '') not in ('Checking Account', 'Savings Account') then
		raise exception 'Choose a valid account type';
	end if;

	if length(btrim(coalesce(p_phone, ''))) > 30
		or length(btrim(coalesce(p_address_line1, ''))) > 200
		or length(btrim(coalesce(p_address_line2, ''))) > 200
		or length(btrim(coalesce(p_city, ''))) > 100
		or length(btrim(coalesce(p_state, ''))) > 100
		or length(btrim(coalesce(p_country, ''))) > 100
		or length(btrim(coalesce(p_zip, ''))) > 20 then
		raise exception 'One of the contact details is too long';
	end if;

	update public.profiles
	set phone = nullif(btrim(coalesce(p_phone, '')), ''),
		address_line1 = nullif(btrim(coalesce(p_address_line1, '')), ''),
		address_line2 = nullif(btrim(coalesce(p_address_line2, '')), ''),
		city = nullif(btrim(coalesce(p_city, '')), ''),
		state = nullif(btrim(coalesce(p_state, '')), ''),
		country = nullif(btrim(coalesce(p_country, '')), ''),
		zip = nullif(btrim(coalesce(p_zip, '')), ''),
		account_type = btrim(p_account_type),
		updated_at = now()
	where id = p_user_id
	returning * into v_profile;

	if v_profile.id is null then
		raise exception 'Member not found';
	end if;

	return v_profile;
end;
$$;

revoke all on function public.admin_update_member(uuid, text, text, text, text, text, text, text, text)
	from public, anon;
grant execute on function public.admin_update_member(uuid, text, text, text, text, text, text, text, text)
	to authenticated, service_role;

create or replace function public.admin_set_member_role(
	p_user_id uuid,
	p_role text
)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_profile public.profiles;
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_user_id is null then
		raise exception 'Member is required';
	end if;

	if p_role not in ('member', 'admin') then
		raise exception 'Choose a valid role';
	end if;

	if p_user_id = auth.uid() then
		raise exception 'You cannot change your own admin access';
	end if;

	update public.profiles
	set role = p_role,
		updated_at = now()
	where id = p_user_id
	returning * into v_profile;

	if v_profile.id is null then
		raise exception 'Member not found';
	end if;

	return v_profile;
end;
$$;

revoke all on function public.admin_set_member_role(uuid, text) from public, anon;
grant execute on function public.admin_set_member_role(uuid, text) to authenticated, service_role;

create or replace function public.admin_reset_member_pin(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_user_id is null then
		raise exception 'Member is required';
	end if;

	if not exists (
		select 1
		from public.profiles
		where id = p_user_id
	) then
		raise exception 'Member not found';
	end if;

	delete from public.member_pins
	where user_id = p_user_id;
end;
$$;

revoke all on function public.admin_reset_member_pin(uuid) from public, anon;
grant execute on function public.admin_reset_member_pin(uuid) to authenticated, service_role;

drop policy if exists "Admins can read all beneficiaries" on public.beneficiaries;

create policy "Admins can read all beneficiaries"
	on public.beneficiaries
	for select
	to authenticated
	using (public.is_admin());
