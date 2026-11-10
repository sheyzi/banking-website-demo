create or replace function public.has_member_pin()
returns boolean
language sql
security definer
set search_path = public
as $$
	select exists (
		select 1
		from public.member_pins
		where user_id = auth.uid()
	);
$$;

create or replace function public.setup_member_pin(pin text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
	if auth.uid() is null then
		raise exception 'Not authenticated';
	end if;

	if pin !~ '^[0-9]{6}$' then
		raise exception 'PIN must be exactly 6 digits';
	end if;

	insert into public.member_pins (user_id, pin_hash, failed_attempts, locked_until)
	values (auth.uid(), crypt(pin, gen_salt('bf', 10)), 0, null)
	on conflict (user_id) do nothing;

	if not found then
		raise exception 'PIN already exists';
	end if;
end;
$$;

revoke all on function public.has_member_pin() from public;
revoke all on function public.setup_member_pin(text) from public;

grant execute on function public.has_member_pin() to authenticated;
grant execute on function public.setup_member_pin(text) to authenticated;
