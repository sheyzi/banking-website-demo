<script lang="ts">
	import { resolve } from '$app/paths';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { formatCents, formatDateTime } from '#lib/utils/format';
	import { transactionIcon, transactionTypeLabel } from '#lib/utils/transactions';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const hasFilters = $derived(
		Boolean(
			data.filters.q ||
			data.filters.type ||
			data.filters.status ||
			data.filters.from ||
			data.filters.to
		)
	);
	const start = $derived(data.count === 0 ? 0 : (data.page - 1) * data.pageSize + 1);
	const end = $derived(Math.min(data.count, data.page * data.pageSize));

	function buildPageUrl(page: number) {
		const params: string[] = [];
		const add = (key: string, value: string) => {
			params.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
		};

		if (data.filters.q) add('q', data.filters.q);
		if (data.filters.type) add('type', data.filters.type);
		if (data.filters.status) add('status', data.filters.status);
		if (data.filters.from) add('from', data.filters.from);
		if (data.filters.to) add('to', data.filters.to);
		if (data.filters.sort !== 'date_desc') add('sort', data.filters.sort);
		if (page > 1) add('page', String(page));

		const query = params.join('&');
		return `${resolve('dashboard/transactions')}${query ? `?${query}` : ''}`;
	}
</script>

<Seo
	title="Transactions | BMU Bank"
	description="Review every completed and pending transaction on your BMU account."
	noindex
/>

<div class="mx-auto w-full max-w-7xl">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-2xl text-navy-900 sm:text-3xl">Transactions</h1>
			<p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
				Every completed and pending entry on your checking account, with filters, search, and a CSV
				export.
			</p>
		</div>
		<span
			class="inline-flex w-fit rounded-full bg-cream-100 px-3 py-1 text-[0.62rem] font-semibold tracking-[0.12em] text-navy-800 uppercase"
		>
			Live ledger
		</span>
	</div>

	<div class="mt-5 grid gap-3 sm:grid-cols-3">
		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<span class="text-[0.62rem] font-semibold tracking-[0.12em] text-muted uppercase">
					Available balance
				</span>
				<span class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500">
					<Icon name="wallet" size={17} />
				</span>
			</div>
			<p class="mt-3 font-serif text-2xl text-navy-900">
				{formatCents(data.summary.available_cents)}
			</p>
			<p class="mt-1 text-xs text-muted">Completed transactions only</p>
		</div>

		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<span class="text-[0.62rem] font-semibold tracking-[0.12em] text-muted uppercase">
					Pending review
				</span>
				<span class="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-100 text-gold-700">
					<Icon name="clock" size={17} />
				</span>
			</div>
			<p class="mt-3 font-serif text-2xl text-navy-900">
				{formatCents(data.summary.pending_cents)}
			</p>
			<p class="mt-1 text-xs text-muted">
				{data.summary.pending_count}
				{data.summary.pending_count === 1 ? 'deposit' : 'deposits'} awaiting approval
			</p>
		</div>

		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<span class="text-[0.62rem] font-semibold tracking-[0.12em] text-muted uppercase">
					On hold
				</span>
				<span class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-100 text-navy-800">
					<Icon name="send" size={17} />
				</span>
			</div>
			<p class="mt-3 font-serif text-2xl text-navy-900">
				{formatCents(data.summary.pending_out_cents)}
			</p>
			<p class="mt-1 text-xs text-muted">
				{data.summary.pending_out_count}
				{data.summary.pending_out_count === 1 ? 'transfer' : 'transfers'} awaiting approval
			</p>
		</div>
	</div>

	<form
		method="GET"
		action={resolve('dashboard/transactions')}
		class="mt-5 rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5"
	>
		<div class="grid grid-cols-2 gap-3 xl:grid-cols-3">
			<div class="col-span-2 xl:col-span-1">
				<label for="transaction-search" class="block text-xs font-semibold text-navy-900">
					Search
				</label>
				<input
					id="transaction-search"
					name="q"
					type="search"
					value={data.filters.q}
					placeholder="Description, reference, or category"
					class="{controlClass} mt-1.5"
				/>
			</div>

			<div>
				<label for="transaction-type" class="block text-xs font-semibold text-navy-900">
					Type
				</label>
				<select
					id="transaction-type"
					name="type"
					class="{controlClass} mt-1.5"
					value={data.filters.type}
				>
					<option value="">All types</option>
					<option value="deposit">Deposits</option>
					<option value="payment">Payments</option>
					<option value="transfer">Transfers</option>
					<option value="adjustment">Adjustments</option>
					<option value="interest">Interest</option>
					<option value="fee">Fees</option>
				</select>
			</div>

			<div>
				<label for="transaction-status" class="block text-xs font-semibold text-navy-900">
					Status
				</label>
				<select
					id="transaction-status"
					name="status"
					class="{controlClass} mt-1.5"
					value={data.filters.status}
				>
					<option value="">All statuses</option>
					<option value="completed">Completed</option>
					<option value="pending">Pending</option>
					<option value="failed">Failed</option>
				</select>
			</div>

			<div>
				<label for="transaction-from" class="block text-xs font-semibold text-navy-900">
					From
				</label>
				<input
					id="transaction-from"
					name="from"
					type="date"
					value={data.filters.from}
					class="{controlClass} mt-1.5"
				/>
			</div>

			<div>
				<label for="transaction-to" class="block text-xs font-semibold text-navy-900">To</label>
				<input
					id="transaction-to"
					name="to"
					type="date"
					value={data.filters.to}
					class="{controlClass} mt-1.5"
				/>
			</div>

			<div class="col-span-2 xl:col-span-1">
				<label for="transaction-sort" class="block text-xs font-semibold text-navy-900">
					Sort
				</label>
				<select
					id="transaction-sort"
					name="sort"
					class="{controlClass} mt-1.5"
					value={data.filters.sort}
				>
					<option value="date_desc">Newest first</option>
					<option value="date_asc">Oldest first</option>
					<option value="amount_desc">Amount high to low</option>
					<option value="amount_asc">Amount low to high</option>
				</select>
			</div>
		</div>

		<div class="mt-4 flex flex-wrap items-center gap-3">
			<Button type="submit" variant="primary" size="sm">Apply Filters</Button>
			<a
				href={resolve('dashboard/transactions')}
				class="text-sm font-semibold text-gold-700 transition hover:text-navy-900"
			>
				Reset
			</a>
			<button
				type="submit"
				formaction={resolve('dashboard/transactions/export')}
				formmethod="GET"
				class="ml-auto inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-navy-900/20 px-4 py-2 text-sm font-semibold text-navy-900 transition hover:border-navy-900/45 hover:bg-navy-900/5"
			>
				<Icon name="download" size={15} />
				Export CSV
			</button>
		</div>
	</form>

	<section class="mt-5 overflow-hidden rounded-card border border-line bg-cream-50 shadow-card">
		{#if data.transactions.length === 0}
			<div class="px-6 py-14 text-center">
				<span
					class="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line text-muted"
				>
					<Icon name={hasFilters ? 'chart' : 'download'} size={22} />
				</span>
				<p class="mt-3 text-sm font-semibold text-navy-900">
					{hasFilters ? 'No transactions match these filters.' : 'No transactions yet.'}
				</p>
				<p class="mx-auto mt-1 max-w-md text-xs leading-5 text-muted">
					{hasFilters
						? 'Try a different search, date range, or transaction type.'
						: 'Make your first deposit to start your account activity.'}
				</p>
				{#if hasFilters}
					<a
						href={resolve('dashboard/transactions')}
						class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 hover:text-navy-900"
					>
						Reset filters
					</a>
				{:else}
					<Button href="/dashboard/deposit" variant="primary" size="sm" class="mt-4">
						Make a Deposit
					</Button>
				{/if}
			</div>
		{:else}
			<div class="hidden overflow-x-auto lg:block">
				<table class="w-full min-w-[58rem] text-left text-sm">
					<thead>
						<tr
							class="border-b border-line bg-cream-100/60 text-[0.62rem] tracking-[0.12em] text-muted uppercase"
						>
							<th class="px-4 py-3 font-semibold">Date</th>
							<th class="px-4 py-3 font-semibold">Description</th>
							<th class="px-4 py-3 font-semibold">Reference</th>
							<th class="px-4 py-3 font-semibold">Type</th>
							<th class="px-4 py-3 font-semibold">Status</th>
							<th class="px-4 py-3 text-right font-semibold">Amount</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-line">
						{#each data.transactions as transaction (transaction.id)}
							<tr class="transition hover:bg-cream-100/60">
								<td class="px-4 py-3.5 text-xs whitespace-nowrap text-muted">
									{formatDateTime(transaction.created_at)}
								</td>
								<td class="px-4 py-3.5">
									<div class="flex items-center gap-2.5">
										<span
											class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cream-100 text-navy-800"
										>
											<Icon name={transactionIcon(transaction)} size={15} />
										</span>
										<div class="min-w-0">
											<p class="truncate text-sm font-medium text-navy-900">
												{transaction.description}
											</p>
											<p class="mt-0.5 flex items-center gap-1 text-xs text-muted">
												{transaction.category}
												{#if transaction.proof_name}
													<span aria-hidden="true">·</span>
													<span
														class="inline-flex items-center gap-1"
														title={transaction.proof_name}
													>
														<Icon name="file-text" size={11} />
														Proof
													</span>
												{/if}
											</p>
											{#if transaction.status === 'failed' && transaction.review_note}
												<p
													class="mt-1.5 flex max-w-md items-start gap-1.5 rounded-md border border-red-200 bg-red-50 px-2 py-1 text-[0.68rem] leading-4 text-red-800"
												>
													<Icon name="alert-triangle" size={10} class="mt-0.5 shrink-0" />
													<span>
														<span class="font-semibold">Banker note:</span>
														{transaction.review_note}
													</span>
												</p>
											{/if}
										</div>
									</div>
								</td>
								<td class="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-muted">
									{transaction.reference}
								</td>
								<td class="px-4 py-3.5 text-xs font-medium whitespace-nowrap text-navy-900">
									{transactionTypeLabel(transaction)}
								</td>
								<td class="px-4 py-3.5 whitespace-nowrap">
									<StatusBadge status={transaction.status} />
								</td>
								<td
									class="px-4 py-3.5 text-right text-sm font-semibold whitespace-nowrap {transaction.amount_cents >
									0
										? 'text-sage-700'
										: 'text-navy-900'}"
								>
									{transaction.amount_cents > 0 ? '+' : ''}{formatCents(transaction.amount_cents)}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<ul class="divide-y divide-line lg:hidden">
				{#each data.transactions as transaction (transaction.id)}
					<li class="p-4">
						<div class="flex items-start gap-3">
							<span
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream-100 text-navy-800"
							>
								<Icon name={transactionIcon(transaction)} size={16} />
							</span>
							<div class="min-w-0 flex-1">
								<div class="flex items-start justify-between gap-3">
									<div class="min-w-0">
										<p class="truncate text-sm font-semibold text-navy-900">
											{transaction.description}
										</p>
										<p class="mt-0.5 text-xs text-muted">{transaction.category}</p>
									</div>
									<p
										class="shrink-0 text-sm font-semibold {transaction.amount_cents > 0
											? 'text-sage-700'
											: 'text-navy-900'}"
									>
										{transaction.amount_cents > 0 ? '+' : ''}{formatCents(transaction.amount_cents)}
									</p>
								</div>
								<div class="mt-2 flex flex-wrap items-center gap-2 text-[0.68rem] text-muted">
									<StatusBadge status={transaction.status} />
									<span>{transactionTypeLabel(transaction)}</span>
									<span aria-hidden="true">·</span>
									<span>{formatDateTime(transaction.created_at)}</span>
								</div>
								<p class="mt-1 truncate font-mono text-[0.68rem] text-muted">
									{transaction.reference}
								</p>
								{#if transaction.proof_name}
									<p class="mt-1 flex items-center gap-1 text-[0.68rem] text-muted">
										<Icon name="file-text" size={11} />
										{transaction.proof_name}
									</p>
								{/if}
								{#if transaction.status === 'failed' && transaction.review_note}
									<div
										class="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-800"
									>
										<p class="font-semibold">Banker note</p>
										<p class="mt-0.5">{transaction.review_note}</p>
									</div>
								{/if}
							</div>
						</div>
					</li>
				{/each}
			</ul>

			<div
				class="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
			>
				<p class="text-xs text-muted">Showing {start}–{end} of {data.count}</p>
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<div class="flex items-center gap-2">
					{#if data.page > 1}
						<a
							href={buildPageUrl(data.page - 1)}
							class="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-gold-500/50 hover:bg-cream-100"
						>
							Previous
						</a>
					{:else}
						<span
							class="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted opacity-40"
						>
							Previous
						</span>
					{/if}
					<span class="text-xs text-muted">Page {data.page} of {data.pageCount}</span>
					{#if data.page < data.pageCount}
						<a
							href={buildPageUrl(data.page + 1)}
							class="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-gold-500/50 hover:bg-cream-100"
						>
							Next
						</a>
					{:else}
						<span
							class="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted opacity-40"
						>
							Next
						</span>
					{/if}
				</div>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</div>
		{/if}
	</section>

	<p class="mt-4 text-xs leading-5 text-muted">
		Pending deposits are reviewed by a BMU banker before they are added to your available balance.
		The CSV export includes up to 1,000 matching transactions.
	</p>
</div>
