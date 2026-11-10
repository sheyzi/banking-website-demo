create table if not exists public.site_settings (
	id smallint primary key default 1 check (id = 1),
	support_email text not null default 'support@bmubank.com',
	privacy_email text not null default 'privacy@bmubank.com',
	phone text not null default '1-800-BMU-BANK',
	address_line1 text not null default '1800 Riverfront Drive',
	address_line2 text not null default 'Suite 500',
	city text not null default 'Sacramento',
	state text not null default 'CA',
	zip text not null default '95811',
	updated_at timestamp with time zone not null default now(),
	updated_by uuid references auth.users (id) on delete set null
);

insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

alter table public.site_settings enable row level security;

grant select on public.site_settings to anon, authenticated, service_role;
revoke insert, update, delete on public.site_settings from anon, authenticated;

drop policy if exists "Anyone can read site settings" on public.site_settings;

create policy "Anyone can read site settings"
	on public.site_settings
	for select
	to anon, authenticated
	using (true);

create or replace function public.admin_update_site_settings(
	p_support_email text,
	p_privacy_email text,
	p_phone text,
	p_address_line1 text,
	p_address_line2 text,
	p_city text,
	p_state text,
	p_zip text
)
returns public.site_settings
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_settings public.site_settings;
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if coalesce(btrim(p_support_email), '') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
		or length(btrim(p_support_email)) > 200 then
		raise exception 'Enter a valid support email address';
	end if;

	if coalesce(btrim(p_privacy_email), '') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
		or length(btrim(p_privacy_email)) > 200 then
		raise exception 'Enter a valid privacy email address';
	end if;

	if coalesce(btrim(p_phone), '') = '' or length(btrim(p_phone)) > 40 then
		raise exception 'Enter a phone number';
	end if;

	if coalesce(btrim(p_address_line1), '') = '' or length(btrim(p_address_line1)) > 200 then
		raise exception 'Enter a street address';
	end if;

	if length(btrim(coalesce(p_address_line2, ''))) > 200
		or coalesce(btrim(p_city), '') = ''
		or length(btrim(p_city)) > 100
		or coalesce(btrim(p_state), '') = ''
		or length(btrim(p_state)) > 100
		or coalesce(btrim(p_zip), '') = ''
		or length(btrim(p_zip)) > 20 then
		raise exception 'Enter a complete mailing address';
	end if;

	insert into public.site_settings (
		id,
		support_email,
		privacy_email,
		phone,
		address_line1,
		address_line2,
		city,
		state,
		zip,
		updated_at,
		updated_by
	)
	values (
		1,
		btrim(p_support_email),
		btrim(p_privacy_email),
		btrim(p_phone),
		btrim(p_address_line1),
		nullif(btrim(coalesce(p_address_line2, '')), ''),
		btrim(p_city),
		btrim(p_state),
		btrim(p_zip),
		now(),
		auth.uid()
	)
	on conflict (id) do update
	set support_email = excluded.support_email,
		privacy_email = excluded.privacy_email,
		phone = excluded.phone,
		address_line1 = excluded.address_line1,
		address_line2 = excluded.address_line2,
		city = excluded.city,
		state = excluded.state,
		zip = excluded.zip,
		updated_at = excluded.updated_at,
		updated_by = excluded.updated_by
	returning * into v_settings;

	return v_settings;
end;
$$;

revoke all on function public.admin_update_site_settings(text, text, text, text, text, text, text, text)
	from public, anon;
grant execute on function public.admin_update_site_settings(text, text, text, text, text, text, text, text)
	to authenticated, service_role;
