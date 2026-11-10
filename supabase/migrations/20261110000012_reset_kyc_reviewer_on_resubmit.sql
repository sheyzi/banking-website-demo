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
		reviewed_by = null,
		rejection_reason = null,
		current_step = 'review',
		completed_steps = '["terms","personal","employment","address","next_of_kin","documents","review"]'::jsonb,
		updated_at = now()
	where user_id = v_user_id
	returning * into v_application;

	return v_application;
end;
$$;
