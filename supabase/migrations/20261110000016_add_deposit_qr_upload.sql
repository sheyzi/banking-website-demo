alter table public.deposit_settings
	add column if not exists usdt_qr_path text,
	add column if not exists bitcoin_qr_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
	'deposit-qr',
	'deposit-qr',
	true,
	2097152,
	array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
	file_size_limit = excluded.file_size_limit,
	allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read deposit QR codes" on storage.objects;

create policy "Public can read deposit QR codes"
	on storage.objects
	for select
	to public
	using (bucket_id = 'deposit-qr');

drop policy if exists "Admins can upload deposit QR codes" on storage.objects;

create policy "Admins can upload deposit QR codes"
	on storage.objects
	for insert
	to authenticated
	with check (bucket_id = 'deposit-qr' and public.is_admin());

drop policy if exists "Admins can update deposit QR codes" on storage.objects;

create policy "Admins can update deposit QR codes"
	on storage.objects
	for update
	to authenticated
	using (bucket_id = 'deposit-qr' and public.is_admin())
	with check (bucket_id = 'deposit-qr' and public.is_admin());

drop policy if exists "Admins can delete deposit QR codes" on storage.objects;

create policy "Admins can delete deposit QR codes"
	on storage.objects
	for delete
	to authenticated
	using (bucket_id = 'deposit-qr' and public.is_admin());

create or replace function public.admin_set_deposit_qr(
	p_kind text,
	p_path text
)
returns public.deposit_settings
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_settings public.deposit_settings;
begin
	if not (public.is_admin() or auth.role() = 'service_role') then
		raise exception 'Not authorized';
	end if;

	if p_kind not in ('usdt', 'bitcoin') then
		raise exception 'Choose a valid wallet';
	end if;

	if p_path is not null and p_path !~ '^(usdt|bitcoin)/[A-Za-z0-9._-]+$' then
		raise exception 'Invalid QR path';
	end if;

	update public.deposit_settings
	set usdt_qr_path = case when p_kind = 'usdt' then p_path else usdt_qr_path end,
		bitcoin_qr_path = case when p_kind = 'bitcoin' then p_path else bitcoin_qr_path end,
		updated_at = now(),
		updated_by = auth.uid()
	where id = 1
	returning * into v_settings;

	if v_settings.id is null then
		raise exception 'Deposit settings not found';
	end if;

	return v_settings;
end;
$$;

revoke all on function public.admin_set_deposit_qr(text, text) from public, anon;
grant execute on function public.admin_set_deposit_qr(text, text) to authenticated, service_role;
