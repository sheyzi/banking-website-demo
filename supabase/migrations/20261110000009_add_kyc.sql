create table if not exists public.kyc_applications (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null unique references public.profiles (id) on delete cascade,
	status text not null default 'draft'
		check (status in ('draft', 'pending', 'approved', 'rejected')),
	current_step text not null default 'terms'
		check (current_step in ('terms', 'personal', 'employment', 'address', 'next_of_kin', 'documents', 'review')),
	completed_steps jsonb not null default '[]'::jsonb,
	title text,
	gender text,
	full_name text,
	email text,
	phone text,
	date_of_birth date,
	zip text,
	tax_id text,
	account_type text,
	employment_type text,
	annual_income_range text,
	address_line1 text,
	address_line2 text,
	city text,
	state text,
	nationality text,
	kin_name text,
	kin_address text,
	kin_relationship text,
	kin_age integer check (kin_age is null or (kin_age >= 0 and kin_age <= 120)),
	document_type text
		check (document_type is null or document_type in ('passport', 'national_id', 'drivers_license')),
	document_front_path text,
	document_front_name text,
	document_back_path text,
	document_back_name text,
	selfie_path text,
	selfie_name text,
	terms_accepted_at timestamptz,
	submitted_at timestamptz,
	reviewed_at timestamptz,
	rejection_reason text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists kyc_applications_status_idx
	on public.kyc_applications (status, submitted_at);

alter table public.kyc_applications enable row level security;

revoke all on public.kyc_applications from anon, authenticated;
grant select on public.kyc_applications to authenticated;
grant all on public.kyc_applications to service_role;

create policy "Members can read their own verification"
	on public.kyc_applications
	for select
	to authenticated
	using ((select auth.uid()) = user_id);

create or replace function public.save_kyc_draft(
	p_data jsonb,
	p_current_step text,
	p_completed_steps jsonb
)
returns public.kyc_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_user_id uuid := auth.uid();
	v_profile public.profiles;
	v_email text;
	v_date_of_birth date;
	v_existing public.kyc_applications;
	v_application public.kyc_applications;
begin
	if v_user_id is null then
		raise exception 'Not authenticated';
	end if;

	if p_current_step not in ('terms', 'personal', 'employment', 'address', 'next_of_kin', 'documents', 'review') then
		raise exception 'Invalid verification step';
	end if;

	if p_completed_steps is null or jsonb_typeof(p_completed_steps) <> 'array' then
		raise exception 'Invalid verification progress';
	end if;

	if exists (
		select 1
		from jsonb_array_elements_text(p_completed_steps) as step
		where step not in ('terms', 'personal', 'employment', 'address', 'next_of_kin', 'documents', 'review')
	) then
		raise exception 'Invalid verification progress';
	end if;

	select * into v_profile
	from public.profiles
	where id = v_user_id;

	if v_profile.id is null then
		raise exception 'Profile not found';
	end if;

	select email into v_email
	from auth.users
	where id = v_user_id;

	v_date_of_birth := v_profile.date_of_birth;

	if v_date_of_birth is null and nullif(btrim(p_data ->> 'dateOfBirth'), '') is not null then
		v_date_of_birth := (p_data ->> 'dateOfBirth')::date;

		if v_date_of_birth > (current_date - interval '18 years') then
			raise exception 'You must be at least 18 years old';
		end if;

		update public.profiles
		set date_of_birth = v_date_of_birth,
			updated_at = now()
		where id = v_user_id
			and date_of_birth is null;
	end if;

	select * into v_existing
	from public.kyc_applications
	where user_id = v_user_id;

	if v_existing.status in ('pending', 'approved') then
		raise exception 'This verification cannot be edited in its current status';
	end if;

	insert into public.kyc_applications (
		user_id,
		status,
		current_step,
		completed_steps,
		title,
		gender,
		full_name,
		email,
		phone,
		date_of_birth,
		zip,
		tax_id,
		account_type,
		employment_type,
		annual_income_range,
		address_line1,
		address_line2,
		city,
		state,
		nationality,
		kin_name,
		kin_address,
		kin_relationship,
		kin_age,
		document_type,
		document_front_path,
		document_front_name,
		document_back_path,
		document_back_name,
		selfie_path,
		selfie_name,
		terms_accepted_at,
		updated_at
	)
	values (
		v_user_id,
		'draft',
		p_current_step,
		p_completed_steps,
		nullif(btrim(p_data ->> 'title'), ''),
		nullif(btrim(p_data ->> 'gender'), ''),
		v_profile.full_name,
		v_email,
		nullif(btrim(p_data ->> 'phone'), ''),
		v_date_of_birth,
		nullif(btrim(p_data ->> 'zip'), ''),
		nullif(btrim(p_data ->> 'taxId'), ''),
		v_profile.account_type,
		nullif(btrim(p_data ->> 'employmentType'), ''),
		nullif(btrim(p_data ->> 'annualIncomeRange'), ''),
		nullif(btrim(p_data ->> 'addressLine1'), ''),
		nullif(btrim(p_data ->> 'addressLine2'), ''),
		nullif(btrim(p_data ->> 'city'), ''),
		nullif(btrim(p_data ->> 'state'), ''),
		nullif(btrim(p_data ->> 'nationality'), ''),
		nullif(btrim(p_data ->> 'kinName'), ''),
		nullif(btrim(p_data ->> 'kinAddress'), ''),
		nullif(btrim(p_data ->> 'kinRelationship'), ''),
		nullif(p_data ->> 'kinAge', '')::integer,
		nullif(btrim(p_data ->> 'documentType'), ''),
		nullif(btrim(p_data ->> 'documentFrontPath'), ''),
		nullif(btrim(p_data ->> 'documentFrontName'), ''),
		nullif(btrim(p_data ->> 'documentBackPath'), ''),
		nullif(btrim(p_data ->> 'documentBackName'), ''),
		nullif(btrim(p_data ->> 'selfiePath'), ''),
		nullif(btrim(p_data ->> 'selfieName'), ''),
		case when p_data ->> 'termsAccepted' = 'true' then now() else null end,
		now()
	)
	on conflict (user_id) do update
	set current_step = excluded.current_step,
		completed_steps = excluded.completed_steps,
		title = excluded.title,
		gender = excluded.gender,
		full_name = excluded.full_name,
		email = excluded.email,
		phone = excluded.phone,
		date_of_birth = excluded.date_of_birth,
		zip = excluded.zip,
		tax_id = excluded.tax_id,
		account_type = excluded.account_type,
		employment_type = excluded.employment_type,
		annual_income_range = excluded.annual_income_range,
		address_line1 = excluded.address_line1,
		address_line2 = excluded.address_line2,
		city = excluded.city,
		state = excluded.state,
		nationality = excluded.nationality,
		kin_name = excluded.kin_name,
		kin_address = excluded.kin_address,
		kin_relationship = excluded.kin_relationship,
		kin_age = excluded.kin_age,
		document_type = excluded.document_type,
		document_front_path = excluded.document_front_path,
		document_front_name = excluded.document_front_name,
		document_back_path = excluded.document_back_path,
		document_back_name = excluded.document_back_name,
		selfie_path = excluded.selfie_path,
		selfie_name = excluded.selfie_name,
		terms_accepted_at = coalesce(public.kyc_applications.terms_accepted_at, excluded.terms_accepted_at),
		updated_at = now()
	returning * into v_application;

	return v_application;
end;
$$;

revoke all on function public.save_kyc_draft(jsonb, text, jsonb) from public, anon;
grant execute on function public.save_kyc_draft(jsonb, text, jsonb) to authenticated;

create or replace function public.submit_kyc()
returns public.kyc_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_user_id uuid := auth.uid();
	v_application public.kyc_applications;
begin
	if v_user_id is null then
		raise exception 'Not authenticated';
	end if;

	select * into v_application
	from public.kyc_applications
	where user_id = v_user_id;

	if v_application.id is null then
		raise exception 'Start the verification before submitting';
	end if;

	if v_application.status not in ('draft', 'rejected') then
		raise exception 'This verification cannot be submitted in its current status';
	end if;

	if v_application.terms_accepted_at is null then
		raise exception 'Accept the verification terms before submitting';
	end if;

	if coalesce(v_application.title, '') = ''
		or coalesce(v_application.gender, '') = ''
		or coalesce(v_application.phone, '') = ''
		or v_application.date_of_birth is null
		or coalesce(v_application.zip, '') = ''
		or coalesce(v_application.tax_id, '') = ''
		or coalesce(v_application.employment_type, '') = ''
		or coalesce(v_application.annual_income_range, '') = ''
		or coalesce(v_application.address_line1, '') = ''
		or coalesce(v_application.city, '') = ''
		or coalesce(v_application.state, '') = ''
		or coalesce(v_application.nationality, '') = ''
		or coalesce(v_application.kin_name, '') = ''
		or coalesce(v_application.kin_address, '') = ''
		or coalesce(v_application.kin_relationship, '') = ''
		or v_application.kin_age is null then
		raise exception 'Complete all required verification details';
	end if;

	if v_application.document_type = 'passport' then
		if coalesce(v_application.document_front_path, '') = ''
			or coalesce(v_application.selfie_path, '') = '' then
			raise exception 'Upload the passport photo page and passport photograph';
		end if;
	elsif v_application.document_type in ('national_id', 'drivers_license') then
		if coalesce(v_application.document_front_path, '') = ''
			or coalesce(v_application.document_back_path, '') = '' then
			raise exception 'Upload the front and back of your document';
		end if;
	else
		raise exception 'Choose a document type';
	end if;

	if v_application.document_front_path not like v_user_id::text || '/%'
		or (v_application.document_back_path is not null and v_application.document_back_path not like v_user_id::text || '/%')
		or (v_application.selfie_path is not null and v_application.selfie_path not like v_user_id::text || '/%') then
		raise exception 'Invalid verification document';
	end if;

	update public.kyc_applications
	set status = 'pending',
		submitted_at = now(),
		reviewed_at = null,
		rejection_reason = null,
		current_step = 'review',
		completed_steps = '["terms","personal","employment","address","next_of_kin","documents","review"]'::jsonb,
		updated_at = now()
	where user_id = v_user_id
	returning * into v_application;

	return v_application;
end;
$$;

revoke all on function public.submit_kyc() from public, anon;
grant execute on function public.submit_kyc() to authenticated;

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

revoke all on function public.review_kyc(uuid, text, text) from public, anon, authenticated;
grant execute on function public.review_kyc(uuid, text, text) to service_role;

create or replace function public.enforce_transfer_kyc()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
	if new.type = 'transfer' and new.status = 'pending' then
		if not exists (
			select 1
			from public.kyc_applications
			where user_id = new.user_id
				and status = 'approved'
		) then
			raise exception 'Complete identity verification before sending transfers';
		end if;
	end if;

	return new;
end;
$$;

drop trigger if exists enforce_transfer_kyc on public.transactions;

create trigger enforce_transfer_kyc
	before insert on public.transactions
	for each row
	execute procedure public.enforce_transfer_kyc();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
	'kyc-documents',
	'kyc-documents',
	false,
	10485760,
	array['image/png', 'image/jpeg', 'application/pdf']
)
on conflict (id) do update
set public = excluded.public,
	file_size_limit = excluded.file_size_limit,
	allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Members can upload their own KYC documents" on storage.objects;

create policy "Members can upload their own KYC documents"
	on storage.objects
	for insert
	to authenticated
	with check (
		bucket_id = 'kyc-documents'
		and (storage.foldername(name))[1] = (select auth.uid()::text)
	);

drop policy if exists "Members can read their own KYC documents" on storage.objects;

create policy "Members can read their own KYC documents"
	on storage.objects
	for select
	to authenticated
	using (
		bucket_id = 'kyc-documents'
		and (storage.foldername(name))[1] = (select auth.uid()::text)
	);

drop policy if exists "Members can delete their own KYC documents" on storage.objects;

create policy "Members can delete their own KYC documents"
	on storage.objects
	for delete
	to authenticated
	using (
		bucket_id = 'kyc-documents'
		and (storage.foldername(name))[1] = (select auth.uid()::text)
	);
