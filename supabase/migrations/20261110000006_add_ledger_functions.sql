create or replace function public.get_account_summary()
returns table (
	available_cents bigint,
	pending_cents bigint,
	pending_count bigint,
	money_in_cents bigint,
	money_out_cents bigint,
	daily_deposit_cents bigint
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
		coalesce(sum(amount_cents) filter (where status = 'completed'), 0)::bigint,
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
		), 0)::bigint
	from scoped;
$$;

revoke all on function public.get_account_summary() from public, anon;
grant execute on function public.get_account_summary() to authenticated;

create or replace function public.create_deposit(
	p_amount_cents bigint,
	p_method text,
	p_network text,
	p_proof_path text,
	p_proof_name text,
	p_crypto_amount numeric default null,
	p_crypto_rate_cents bigint default null
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_user_id uuid := auth.uid();
	v_daily_cents bigint;
	v_reference text;
	v_description text;
	v_network text;
	v_metadata jsonb;
	v_transaction public.transactions;
begin
	if v_user_id is null then
		raise exception 'Not authenticated';
	end if;

	if p_amount_cents is null or p_amount_cents < 1000 or p_amount_cents > 1000000 then
		raise exception 'Deposit amount must be between $10.00 and $10,000.00';
	end if;

	if p_method not in ('bank_transfer', 'usdt', 'bitcoin') then
		raise exception 'Choose a valid deposit method';
	end if;

	if p_proof_path is null or p_proof_path = '' then
		raise exception 'Upload a payment proof before submitting';
	end if;

	if p_proof_path not like v_user_id::text || '/%' then
		raise exception 'Invalid payment proof';
	end if;

	if p_proof_name is null or btrim(p_proof_name) = '' then
		raise exception 'Upload a payment proof before submitting';
	end if;

	if p_method = 'usdt' then
		if p_network is distinct from 'trc20' then
			raise exception 'Choose a valid network';
		end if;
		v_description := 'USDT deposit';
		v_network := 'trc20';
	elsif p_method = 'bitcoin' then
		if p_network is distinct from 'bitcoin' then
			raise exception 'Choose a valid network';
		end if;
		v_description := 'Bitcoin deposit';
		v_network := 'bitcoin';
	else
		v_description := 'Bank transfer deposit';
		v_network := null;
	end if;

	select coalesce(sum(amount_cents), 0)
	into v_daily_cents
	from public.transactions
	where user_id = v_user_id
		and type = 'deposit'
		and method is not null
		and status in ('pending', 'completed')
		and created_at >= date_trunc('day', now());

	if v_daily_cents + p_amount_cents > 2500000 then
		raise exception 'The daily deposit limit is $25,000.00. Pending deposits count toward this limit';
	end if;

	v_reference := 'DEP-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

	v_metadata := jsonb_strip_nulls(jsonb_build_object(
		'crypto_asset', case
			when p_method = 'usdt' then 'USDT'
			when p_method = 'bitcoin' then 'BTC'
			else null
		end,
		'crypto_amount', p_crypto_amount,
		'crypto_rate_cents', p_crypto_rate_cents,
		'crypto_network', case
			when p_method = 'usdt' then 'TRC20'
			when p_method = 'bitcoin' then 'Bitcoin'
			else null
		end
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
		proof_path,
		proof_name,
		metadata
	)
	values (
		v_user_id,
		v_reference,
		'deposit',
		'pending',
		p_method,
		v_network,
		v_description,
		'Deposit',
		p_amount_cents,
		p_proof_path,
		left(btrim(p_proof_name), 200),
		v_metadata
	)
	returning * into v_transaction;

	return v_transaction;
end;
$$;

revoke all on function public.create_deposit(bigint, text, text, text, text, numeric, bigint) from public, anon;
grant execute on function public.create_deposit(bigint, text, text, text, text, numeric, bigint) to authenticated;

create or replace function public.search_transactions(
	p_search text default null,
	p_type text default null,
	p_status text default null,
	p_from date default null,
	p_to date default null,
	p_sort text default 'date_desc',
	p_limit integer default 10,
	p_offset integer default 0
)
returns table (
	id uuid,
	reference text,
	type text,
	status text,
	method text,
	network text,
	description text,
	category text,
	amount_cents bigint,
	proof_name text,
	metadata jsonb,
	created_at timestamptz,
	settled_at timestamptz,
	total_count bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
	with filtered as (
		select *
		from public.transactions
		where user_id = (select auth.uid())
			and (p_type is null or type = p_type)
			and (p_status is null or status = p_status)
			and (p_from is null or created_at >= p_from::timestamptz)
			and (p_to is null or created_at < (p_to + 1)::timestamptz)
			and (
				p_search is null
				or btrim(p_search) = ''
				or description ilike '%' || p_search || '%'
				or reference ilike '%' || p_search || '%'
				or category ilike '%' || p_search || '%'
			)
	)
	select
		id,
		reference,
		type,
		status,
		method,
		network,
		description,
		category,
		amount_cents,
		proof_name,
		metadata,
		created_at,
		settled_at,
		count(*) over() as total_count
	from filtered
	order by
		case when p_sort = 'date_asc' then created_at end asc nulls last,
		case when p_sort = 'amount_asc' then amount_cents end asc nulls last,
		case when p_sort = 'amount_desc' then amount_cents end desc nulls last,
		created_at desc
	limit greatest(1, least(coalesce(p_limit, 10), 1000))
	offset greatest(coalesce(p_offset, 0), 0);
$$;

revoke all on function public.search_transactions(text, text, text, date, date, text, integer, integer) from public, anon;
grant execute on function public.search_transactions(text, text, text, date, date, text, integer, integer) to authenticated;

create or replace function public.settle_deposit(p_reference text)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_transaction public.transactions;
begin
	if p_reference is null or btrim(p_reference) = '' then
		raise exception 'Deposit reference is required';
	end if;

	update public.transactions
	set status = 'completed',
		settled_at = now()
	where reference = p_reference
		and type = 'deposit'
		and status = 'pending'
	returning * into v_transaction;

	if v_transaction.id is null then
		raise exception 'Pending deposit not found';
	end if;

	return v_transaction;
end;
$$;

revoke all on function public.settle_deposit(text) from public, anon, authenticated;
grant execute on function public.settle_deposit(text) to service_role;
