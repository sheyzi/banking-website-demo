create or replace function public.admin_post_member_transaction(
	p_user_id uuid,
	p_type text,
	p_direction text,
	p_amount_cents bigint,
	p_description text,
	p_category text,
	p_note text
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_signed_cents bigint;
	v_description text := btrim(coalesce(p_description, ''));
	v_category text;
	v_reference text;
	v_note text := nullif(btrim(coalesce(p_note, '')), '');
	v_transaction public.transactions;
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_user_id is null or not exists (
		select 1 from public.profiles where id = p_user_id
	) then
		raise exception 'Member not found';
	end if;

	if p_type not in ('deposit', 'adjustment', 'interest', 'payment', 'fee') then
		raise exception 'Choose a valid transaction type';
	end if;

	if p_direction not in ('credit', 'debit') then
		raise exception 'Choose credit or debit';
	end if;

	if p_amount_cents is null or p_amount_cents <= 0 or p_amount_cents > 1000000000 then
		raise exception 'Enter a valid transaction amount';
	end if;

	if p_type in ('deposit', 'interest') and p_direction <> 'credit' then
		raise exception 'Deposits and interest must be credits';
	end if;

	if p_type in ('payment', 'fee') and p_direction <> 'debit' then
		raise exception 'Payments and fees must be debits';
	end if;

	if v_description = '' or length(v_description) > 200 then
		raise exception 'Enter a description for the transaction';
	end if;

	if length(coalesce(p_category, '')) > 50 then
		raise exception 'The category is too long';
	end if;

	if v_note is not null and length(v_note) > 500 then
		raise exception 'The internal note is too long';
	end if;

	v_signed_cents := case when p_direction = 'credit' then p_amount_cents else -p_amount_cents end;

	v_category := coalesce(
		nullif(btrim(coalesce(p_category, '')), ''),
		case p_type
			when 'deposit' then 'Deposit'
			when 'interest' then 'Interest'
			when 'payment' then 'Payment'
			when 'fee' then 'Fee'
			else 'Adjustment'
		end
	);

	v_reference := 'ADM-' || to_char(now(), 'YYYYMMDD') || '-' ||
		upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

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
		metadata,
		settled_at,
		reviewed_by,
		review_note
	)
	values (
		p_user_id,
		v_reference,
		p_type,
		'completed',
		null,
		null,
		v_description,
		v_category,
		v_signed_cents,
		jsonb_build_object(
			'admin_posted', true,
			'posted_by', auth.uid()
		),
		now(),
		auth.uid(),
		v_note
	)
	returning * into v_transaction;

	return v_transaction;
end;
$$;

revoke all on function public.admin_post_member_transaction(uuid, text, text, bigint, text, text, text)
	from public, anon;
grant execute on function public.admin_post_member_transaction(uuid, text, text, bigint, text, text, text)
	to authenticated, service_role;

create or replace function public.admin_set_member_balance(
	p_user_id uuid,
	p_target_cents bigint,
	p_description text,
	p_note text
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_current_cents bigint;
	v_difference bigint;
	v_description text := btrim(coalesce(p_description, ''));
	v_note text := nullif(btrim(coalesce(p_note, '')), '');
	v_reference text;
	v_transaction public.transactions;
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_user_id is null or not exists (
		select 1 from public.profiles where id = p_user_id
	) then
		raise exception 'Member not found';
	end if;

	if p_target_cents is null or p_target_cents < 0 or p_target_cents > 1000000000 then
		raise exception 'Enter a valid target balance';
	end if;

	if v_description = '' or length(v_description) > 200 then
		raise exception 'Enter a reason for the balance change';
	end if;

	if v_note is not null and length(v_note) > 500 then
		raise exception 'The internal note is too long';
	end if;

	select (
		coalesce(sum(amount_cents) filter (where status = 'completed'), 0)
		+ coalesce(sum(amount_cents) filter (
			where status = 'pending' and amount_cents < 0
		), 0)
	)::bigint
	into v_current_cents
	from public.transactions
	where user_id = p_user_id;

	v_difference := p_target_cents - v_current_cents;

	if v_difference = 0 then
		return null;
	end if;

	v_reference := 'ADM-BAL-' || to_char(now(), 'YYYYMMDD') || '-' ||
		upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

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
		metadata,
		settled_at,
		reviewed_by,
		review_note
	)
	values (
		p_user_id,
		v_reference,
		'adjustment',
		'completed',
		null,
		null,
		v_description,
		'Balance adjustment',
		v_difference,
		jsonb_build_object(
			'admin_posted', true,
			'admin_balance_override', true,
			'previous_available_cents', v_current_cents,
			'target_available_cents', p_target_cents,
			'posted_by', auth.uid()
		),
		now(),
		auth.uid(),
		v_note
	)
	returning * into v_transaction;

	return v_transaction;
end;
$$;

revoke all on function public.admin_set_member_balance(uuid, bigint, text, text)
	from public, anon;
grant execute on function public.admin_set_member_balance(uuid, bigint, text, text)
	to authenticated, service_role;
