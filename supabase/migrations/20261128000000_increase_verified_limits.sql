-- Raise transaction limits for identity-verified members.
--
-- Verified deposits:   $100,000.00 per deposit, $250,000.00 daily
-- Unverified deposits:  $10,000.00 per deposit,  $25,000.00 daily
-- Transfers:           $100,000.00 per transfer, $250,000.00 daily
--
-- Deposits and transfers keep separate daily pools.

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
	v_verified boolean;
	v_max_cents bigint;
	v_daily_limit_cents bigint;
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

	select exists (
		select 1
		from public.kyc_applications
		where user_id = v_user_id
			and status = 'approved'
	) into v_verified;

	if v_verified then
		v_max_cents := 10000000;
		v_daily_limit_cents := 25000000;
	else
		v_max_cents := 1000000;
		v_daily_limit_cents := 2500000;
	end if;

	if p_amount_cents is null or p_amount_cents < 1000 or p_amount_cents > v_max_cents then
		raise exception 'Deposit amount must be between $10.00 and $%',
			to_char(v_max_cents / 100.0, 'FM999,999,999.00');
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

	if v_daily_cents + p_amount_cents > v_daily_limit_cents then
		raise exception 'The daily deposit limit is $%. Pending deposits count toward this limit',
			to_char(v_daily_limit_cents / 100.0, 'FM999,999,999.00');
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
	v_max_cents bigint := 10000000;
	v_daily_limit_cents bigint := 25000000;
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

	if p_amount_cents > v_max_cents then
		raise exception 'Transfers cannot exceed $%',
			to_char(v_max_cents / 100.0, 'FM999,999,999.00');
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

	if v_daily_cents + v_total_cents > v_daily_limit_cents then
		raise exception 'This transfer would exceed your $% daily transfer limit',
			to_char(v_daily_limit_cents / 100.0, 'FM999,999,999.00');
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
