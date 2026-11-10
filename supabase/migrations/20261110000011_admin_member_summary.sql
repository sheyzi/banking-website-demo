create or replace function public.admin_member_summary(p_user_id uuid)
returns table (
	available_cents bigint,
	pending_in_cents bigint,
	pending_in_count bigint,
	pending_out_cents bigint,
	pending_out_count bigint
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
		coalesce(sum(amount_cents) filter (where status = 'completed'), 0)::bigint,
		coalesce(sum(amount_cents) filter (
			where type = 'deposit' and method is not null and status = 'pending'
		), 0)::bigint,
		count(*) filter (
			where type = 'deposit' and method is not null and status = 'pending'
		)::bigint,
		coalesce(sum(-amount_cents) filter (
			where type = 'transfer' and status = 'pending'
		), 0)::bigint,
		count(*) filter (
			where type = 'transfer' and status = 'pending'
		)::bigint
	from public.transactions
	where user_id = p_user_id;
end;
$$;

revoke all on function public.admin_member_summary(uuid) from public, anon;
grant execute on function public.admin_member_summary(uuid) to authenticated, service_role;
