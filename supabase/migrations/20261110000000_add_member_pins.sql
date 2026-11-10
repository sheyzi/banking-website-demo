create table if not exists public.member_pins (
	user_id uuid primary key references auth.users (id) on delete cascade,
	pin_hash text not null,
	failed_attempts integer not null default 0,
	locked_until timestamptz,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

alter table public.member_pins enable row level security;

revoke all on public.member_pins from anon, authenticated;

create or replace function public.set_member_pin(pin text)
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
	on conflict (user_id) do update
	set pin_hash = excluded.pin_hash,
		failed_attempts = 0,
		locked_until = null,
		updated_at = now();
end;
$$;

create or replace function public.verify_member_pin(pin text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
	v_user_id uuid := auth.uid();
	v_hash text;
	v_attempts integer;
	v_locked_until timestamptz;
begin
	if v_user_id is null then
		return false;
	end if;

	select pin_hash, failed_attempts, locked_until
	into v_hash, v_attempts, v_locked_until
	from public.member_pins
	where user_id = v_user_id;

	if v_hash is null then
		return false;
	end if;

	if v_locked_until is not null and v_locked_until > now() then
		return false;
	end if;

	if crypt(pin, v_hash) = v_hash then
		update public.member_pins
		set failed_attempts = 0,
			locked_until = null,
			updated_at = now()
		where user_id = v_user_id;

		return true;
	end if;

	v_attempts := v_attempts + 1;

	update public.member_pins
	set failed_attempts = v_attempts,
		locked_until = case
			when v_attempts >= 5 then now() + interval '15 minutes'
			else locked_until
		end,
		updated_at = now()
	where user_id = v_user_id;

	return false;
end;
$$;

revoke all on function public.set_member_pin(text) from public;
revoke all on function public.verify_member_pin(text) from public;

grant execute on function public.set_member_pin(text) to authenticated;
grant execute on function public.verify_member_pin(text) to authenticated;
