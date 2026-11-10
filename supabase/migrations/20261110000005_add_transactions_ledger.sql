create table if not exists public.transactions (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references public.profiles (id) on delete cascade,
	reference text not null unique,
	type text not null
		check (type in ('deposit', 'payment', 'transfer', 'adjustment', 'interest', 'fee')),
	status text not null default 'completed'
		check (status in ('pending', 'completed', 'failed')),
	method text
		check (method is null or method in ('bank_transfer', 'usdt', 'bitcoin')),
	network text
		check (network is null or network in ('trc20', 'bitcoin')),
	description text not null,
	category text not null default 'Transaction',
	amount_cents bigint not null check (amount_cents <> 0),
	proof_path text,
	proof_name text,
	metadata jsonb not null default '{}'::jsonb,
	created_at timestamptz not null default now(),
	settled_at timestamptz
);

create index if not exists transactions_user_created_idx
	on public.transactions (user_id, created_at desc);

create index if not exists transactions_user_status_idx
	on public.transactions (user_id, status);

create index if not exists transactions_user_type_idx
	on public.transactions (user_id, type);

alter table public.transactions enable row level security;

revoke all on public.transactions from anon, authenticated;
grant select on public.transactions to authenticated;
grant select, insert, update, delete on public.transactions to service_role;

create policy "Members can read their own transactions"
	on public.transactions
	for select
	to authenticated
	using ((select auth.uid()) = user_id);
