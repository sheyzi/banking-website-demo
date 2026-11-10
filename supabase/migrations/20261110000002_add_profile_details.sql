create sequence if not exists public.member_account_number_seq
	start with 96480000001;

alter table public.profiles add column if not exists account_number text;
alter table public.profiles add column if not exists date_of_birth date;
alter table public.profiles add column if not exists address_line1 text;
alter table public.profiles add column if not exists address_line2 text;
alter table public.profiles add column if not exists city text;
alter table public.profiles add column if not exists state text;
alter table public.profiles add column if not exists country text;

update public.profiles
set account_number = nextval('public.member_account_number_seq')::text
where account_number is null;

alter table public.profiles
	alter column account_number set default nextval('public.member_account_number_seq')::text;

alter table public.profiles
	alter column account_number set not null;

alter table public.profiles
	add constraint profiles_account_number_key unique (account_number);

create or replace function public.protect_profile_identity()
returns trigger
language plpgsql
as $$
begin
	if new.account_number is distinct from old.account_number then
		raise exception 'Account number cannot be changed';
	end if;

	if new.first_name is distinct from old.first_name
		or new.last_name is distinct from old.last_name
		or new.date_of_birth is distinct from old.date_of_birth then
		raise exception 'Identity details cannot be changed';
	end if;

	return new;
end;
$$;

drop trigger if exists protect_profile_identity on public.profiles;

create trigger protect_profile_identity
	before update on public.profiles
	for each row
	execute procedure public.protect_profile_identity();

revoke update on public.profiles from authenticated;

grant update (
	phone,
	address_line1,
	address_line2,
	city,
	state,
	country,
	zip,
	updated_at
) on public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
	insert into public.profiles (
		id,
		first_name,
		last_name,
		full_name,
		username,
		phone,
		zip,
		account_type,
		date_of_birth,
		address_line1,
		address_line2,
		city,
		state,
		country
	)
	values (
		new.id,
		new.raw_user_meta_data ->> 'first_name',
		new.raw_user_meta_data ->> 'last_name',
		coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
		new.raw_user_meta_data ->> 'username',
		new.raw_user_meta_data ->> 'phone',
		new.raw_user_meta_data ->> 'zip',
		new.raw_user_meta_data ->> 'account_type',
		nullif(new.raw_user_meta_data ->> 'date_of_birth', '')::date,
		new.raw_user_meta_data ->> 'address_line1',
		new.raw_user_meta_data ->> 'address_line2',
		new.raw_user_meta_data ->> 'city',
		new.raw_user_meta_data ->> 'state',
		new.raw_user_meta_data ->> 'country'
	)
	on conflict (id) do nothing;

	return new;
end;
$$;
