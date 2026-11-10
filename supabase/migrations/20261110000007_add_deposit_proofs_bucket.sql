insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
	'deposit-proofs',
	'deposit-proofs',
	false,
	10485760,
	array['image/png', 'image/jpeg', 'application/pdf']
)
on conflict (id) do update
set public = excluded.public,
	file_size_limit = excluded.file_size_limit,
	allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Members can upload their own deposit proof" on storage.objects;

create policy "Members can upload their own deposit proof"
	on storage.objects
	for insert
	to authenticated
	with check (
		bucket_id = 'deposit-proofs'
		and (storage.foldername(name))[1] = (select auth.uid()::text)
	);

drop policy if exists "Members can read their own deposit proof" on storage.objects;

create policy "Members can read their own deposit proof"
	on storage.objects
	for select
	to authenticated
	using (
		bucket_id = 'deposit-proofs'
		and (storage.foldername(name))[1] = (select auth.uid()::text)
	);

drop policy if exists "Members can delete their own deposit proof" on storage.objects;

create policy "Members can delete their own deposit proof"
	on storage.objects
	for delete
	to authenticated
	using (
		bucket_id = 'deposit-proofs'
		and (storage.foldername(name))[1] = (select auth.uid()::text)
	);
