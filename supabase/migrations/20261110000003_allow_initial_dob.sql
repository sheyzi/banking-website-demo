create or replace function public.protect_profile_identity()
returns trigger
language plpgsql
as $$
begin
	if new.account_number is distinct from old.account_number then
		raise exception 'Account number cannot be changed';
	end if;

	if new.first_name is distinct from old.first_name
		or new.last_name is distinct from old.last_name then
		raise exception 'Identity details cannot be changed';
	end if;

	if old.date_of_birth is not null
		and new.date_of_birth is distinct from old.date_of_birth then
		raise exception 'Date of birth cannot be changed';
	end if;

	return new;
end;
$$;
