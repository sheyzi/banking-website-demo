alter table public.profiles
	add column if not exists role text not null default 'member'
		check (role in ('member', 'admin'));

create or replace function public.is_admin(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
	select exists (
		select 1
		from public.profiles
		where id = coalesce(p_user_id, auth.uid())
			and role = 'admin'
	);
$$;

revoke all on function public.is_admin(uuid) from public, anon;
grant execute on function public.is_admin(uuid) to authenticated, service_role;

drop policy if exists "Admins can read all profiles" on public.profiles;

create policy "Admins can read all profiles"
	on public.profiles
	for select
	to authenticated
	using (public.is_admin());

drop policy if exists "Admins can read all transactions" on public.transactions;

create policy "Admins can read all transactions"
	on public.transactions
	for select
	to authenticated
	using (public.is_admin());

drop policy if exists "Admins can read all verification applications" on public.kyc_applications;

create policy "Admins can read all verification applications"
	on public.kyc_applications
	for select
	to authenticated
	using (public.is_admin());

drop policy if exists "Admins can read all deposit proofs" on storage.objects;

create policy "Admins can read all deposit proofs"
	on storage.objects
	for select
	to authenticated
	using (bucket_id = 'deposit-proofs' and public.is_admin());

drop policy if exists "Admins can read all KYC documents" on storage.objects;

create policy "Admins can read all KYC documents"
	on storage.objects
	for select
	to authenticated
	using (bucket_id = 'kyc-documents' and public.is_admin());

alter table public.transactions
	add column if not exists reviewed_by uuid references auth.users (id) on delete set null,
	add column if not exists review_note text;

alter table public.kyc_applications
	add column if not exists reviewed_by uuid references auth.users (id) on delete set null;

create or replace function public.review_kyc(
	p_user_id uuid,
	p_decision text,
	p_reason text default null
)
returns public.kyc_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_application public.kyc_applications;
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_user_id is null then
		raise exception 'Member is required';
	end if;

	if p_decision not in ('approve', 'reject') then
		raise exception 'Choose approve or reject';
	end if;

	if p_decision = 'reject' and (p_reason is null or btrim(p_reason) = '') then
		raise exception 'A rejection reason is required';
	end if;

	update public.kyc_applications
	set status = case when p_decision = 'approve' then 'approved' else 'rejected' end,
		reviewed_at = now(),
		reviewed_by = auth.uid(),
		rejection_reason = case when p_decision = 'reject' then btrim(p_reason) else null end,
		updated_at = now()
	where user_id = p_user_id
		and status = 'pending'
	returning * into v_application;

	if v_application.id is null then
		raise exception 'Pending verification not found';
	end if;

	return v_application;
end;
$$;

revoke all on function public.review_kyc(uuid, text, text) from public, anon;
grant execute on function public.review_kyc(uuid, text, text) to authenticated, service_role;

create or replace function public.review_transaction(
	p_reference text,
	p_decision text,
	p_reason text default null
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_transaction public.transactions;
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_reference is null or btrim(p_reference) = '' then
		raise exception 'Transaction reference is required';
	end if;

	if p_decision not in ('approve', 'reject') then
		raise exception 'Choose approve or reject';
	end if;

	if p_decision = 'reject' and (p_reason is null or btrim(p_reason) = '') then
		raise exception 'A rejection reason is required';
	end if;

	update public.transactions
	set status = case when p_decision = 'approve' then 'completed' else 'failed' end,
		settled_at = now(),
		reviewed_by = auth.uid(),
		review_note = nullif(btrim(coalesce(p_reason, '')), '')
	where reference = p_reference
		and type in ('deposit', 'transfer')
		and status = 'pending'
	returning * into v_transaction;

	if v_transaction.id is null then
		raise exception 'Pending transaction not found';
	end if;

	return v_transaction;
end;
$$;

revoke all on function public.review_transaction(text, text, text) from public, anon;
grant execute on function public.review_transaction(text, text, text) to authenticated, service_role;

create or replace function public.admin_pending_summary()
returns table (
	pending_kyc_count bigint,
	pending_deposit_count bigint,
	pending_deposit_cents bigint,
	pending_transfer_count bigint,
	pending_transfer_cents bigint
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

	return query
	select
		(select count(*) from public.kyc_applications where status = 'pending')::bigint,
		(select count(*) from public.transactions
			where type = 'deposit' and method is not null and status = 'pending')::bigint,
		(select coalesce(sum(amount_cents), 0) from public.transactions
			where type = 'deposit' and method is not null and status = 'pending')::bigint,
		(select count(*) from public.transactions
			where type = 'transfer' and status = 'pending')::bigint,
		(select coalesce(sum(-amount_cents), 0) from public.transactions
			where type = 'transfer' and status = 'pending')::bigint;
end;
$$;

revoke all on function public.admin_pending_summary() from public, anon;
grant execute on function public.admin_pending_summary() to authenticated, service_role;

drop function if exists public.search_transactions(text, text, text, date, date, text, integer, integer);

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
	review_note text,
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
		review_note,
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

revoke all on function public.search_transactions(text, text, text, date, date, text, integer, integer)
	from public, anon;
grant execute on function public.search_transactions(text, text, text, date, date, text, integer, integer)
	to authenticated;
