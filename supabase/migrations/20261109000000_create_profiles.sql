create table if not exists public.profiles (
	id uuid primary key references auth.users (id) on delete cascade,
	first_name text,
	last_name text,
	full_name text,
	username text,
	phone text,
	zip text,
	account_type text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

create policy "Members can read their own profile"
	on public.profiles
	for select
	to authenticated
	using ((select auth.uid()) = id);

create policy "Members can update their own profile"
	on public.profiles
	for update
	to authenticated
	using ((select auth.uid()) = id)
	with check ((select auth.uid()) = id);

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
		account_type
	)
	values (
		new.id,
		new.raw_user_meta_data ->> 'first_name',
		new.raw_user_meta_data ->> 'last_name',
		coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
		new.raw_user_meta_data ->> 'username',
		new.raw_user_meta_data ->> 'phone',
		new.raw_user_meta_data ->> 'zip',
		new.raw_user_meta_data ->> 'account_type'
	)
	on conflict (id) do nothing;

	return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
	after insert on auth.users
	for each row
	execute procedure public.handle_new_user();
