<script lang="ts">
	import { resolve } from '$app/paths';
	import AdminPagination from '#lib/components/admin/AdminPagination.svelte';
	import AdminQueueSearch from '#lib/components/admin/AdminQueueSearch.svelte';
	import AdminQueueTabs from '#lib/components/admin/AdminQueueTabs.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import {
		buildAdminQueueUrl,
		buildAdminResetUrl,
		reviewDecisionLabel,
		reviewDecisionTone
	} from '#lib/utils/admin';
	import { formatCents, formatDateTime } from '#lib/utils/format';
	import { depositMethodLabel } from '#lib/utils/transactions';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const base = resolve('admin/deposits');
</script>

<Seo
	title="Deposit Queue | BMU Admin"
	description="Review incoming deposits and payment proofs."
	noindex
/>

<div class="mx-auto w-full max-w-7xl">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-2xl text-navy-900 sm:text-3xl">Deposits</h1>
			<p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
				Confirm incoming funds after checking the payment proof. Approving credits the member's
				available balance immediately.
			</p>
		</div>
		<span
			class="inline-flex w-fit items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1.5 text-[0.65rem] font-semibold text-gold-700"
		>
			<Icon name="download" size={13} />
			{formatCents(data.counts.pending_deposit_cents)} awaiting credit
		</span>
	</div>

	{#if data.done === 'approved'}
		<div
			class="mt-4 flex items-start gap-2.5 rounded-lg border border-sage-500/30 bg-sage-100/70 px-4 py-3 text-sm text-sage-700"
			role="status"
		>
			<Icon name="check-circle" size={17} class="mt-0.5 shrink-0" />
			<p>Deposit approved and credited to the member's available balance.</p>
		</div>
	{:else if data.done === 'rejected'}
		<div
			class="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
			role="status"
		>
			<Icon name="alert-triangle" size={17} class="mt-0.5 shrink-0" />
			<p>The deposit was rejected and marked failed. The member will see your review note.</p>
		</div>
	{/if}

	<div class="mt-5">
		<AdminQueueTabs
			{base}
			tab={data.filters.tab}
			q={data.filters.q}
			pendingCount={data.counts.pending_deposit_count}
			reviewedCount={data.reviewedCount}
		/>
	</div>

	<div class="mt-3">
		<AdminQueueSearch
			action={base}
			tab={data.filters.tab}
			q={data.filters.q}
			placeholder="Search reference, description, or member"
			resetHref={buildAdminResetUrl(base, data.filters.tab)}
		/>
	</div>

	<section class="mt-4 overflow-hidden rounded-card border border-line bg-cream-50 shadow-card">
		{#if data.transactions.length === 0}
			<div class="px-6 py-14 text-center">
				<span
					class="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line text-muted"
				>
					<Icon name={data.filters.q ? 'search' : 'download'} size={22} />
				</span>
				<p class="mt-3 text-sm font-semibold text-navy-900">
					{data.filters.q
						? 'No deposits match this search.'
						: data.filters.tab === 'pending'
							? 'No deposits waiting for review.'
							: 'No reviewed deposits yet.'}
				</p>
				<p class="mx-auto mt-1 max-w-md text-xs leading-5 text-muted">
					{data.filters.q
						? 'Try a different reference, description, or member name.'
						: data.filters.tab === 'pending'
							? 'New member deposits will appear here after proof is uploaded.'
							: 'Approved and rejected deposits will appear here.'}
				</p>
				{#if data.filters.q}
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={buildAdminResetUrl(base, data.filters.tab)}
						class="mt-4 inline-flex text-sm font-semibold text-gold-700 transition hover:text-navy-900"
					>
						Reset search
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/if}
			</div>
		{:else}
			<div class="hidden overflow-x-auto lg:block">
				<table class="w-full min-w-[64rem] text-left text-sm">
					<thead>
						<tr
							class="border-b border-line bg-cream-100/60 text-[0.62rem] tracking-[0.12em] text-muted uppercase"
						>
							<th class="px-4 py-3 font-semibold">Member</th>
							<th class="px-4 py-3 font-semibold">Method</th>
							<th class="px-4 py-3 font-semibold">Reference</th>
							<th class="px-4 py-3 font-semibold">
								{data.filters.tab === 'pending' ? 'Submitted' : 'Reviewed'}
							</th>
							<th class="px-4 py-3 font-semibold">Status</th>
							<th class="px-4 py-3 font-semibold">Reviewer</th>
							<th class="px-4 py-3 text-right font-semibold">Amount</th>
							<th class="px-4 py-3 text-right font-semibold">Open</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-line">
						{#each data.transactions as transaction (transaction.id)}
							<tr class="group transition hover:bg-cream-100/60">
								<td class="px-4 py-3.5">
									<p class="truncate text-sm font-medium text-navy-900">
										{transaction.member?.full_name ?? 'BMU member'}
									</p>
									<p class="font-mono text-[0.68rem] text-muted">
										{transaction.member?.account_number ?? 'No account'}
									</p>
								</td>
								<td class="px-4 py-3.5 text-xs whitespace-nowrap text-navy-900">
									{depositMethodLabel(transaction.method)}
									{#if transaction.network}
										<span class="block text-[0.65rem] text-muted">
											{transaction.network === 'trc20' ? 'TRC20' : 'Bitcoin'}
										</span>
									{/if}
								</td>
								<td class="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-muted">
									{transaction.reference}
								</td>
								<td class="px-4 py-3.5 text-xs whitespace-nowrap text-muted">
									{data.filters.tab === 'pending'
										? formatDateTime(transaction.created_at)
										: transaction.settled_at
											? formatDateTime(transaction.settled_at)
											: 'Not recorded'}
								</td>
								<td class="px-4 py-3.5">
									{#if transaction.status === 'pending'}
										<StatusBadge status="pending" />
									{:else}
										<span
											class="rounded-full px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.06em] uppercase {reviewDecisionTone(
												transaction.status
											)}"
										>
											{reviewDecisionLabel(transaction.status)}
										</span>
									{/if}
									{#if transaction.review_note}
										<p
											class="mt-1 max-w-[14rem] truncate text-[0.68rem] text-muted"
											title={transaction.review_note}
										>
											{transaction.review_note}
										</p>
									{/if}
								</td>
								<td class="px-4 py-3.5 text-xs text-navy-900">
									{transaction.reviewer_name ??
										(data.filters.tab === 'pending' ? 'Awaiting review' : 'Legacy settlement')}
								</td>
								<td
									class="px-4 py-3.5 text-right text-sm font-semibold whitespace-nowrap text-navy-900"
								>
									{formatCents(transaction.amount_cents)}
								</td>
								<td class="px-4 py-3.5 text-right">
									<a
										href={resolve(`admin/deposits/${transaction.reference}`)}
										class="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-navy-900 transition group-hover:border-gold-500/50 group-hover:bg-cream-50"
									>
										{data.filters.tab === 'pending' ? 'Review' : 'View'}
										<Icon name="chevron-right" size={12} />
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<ul class="divide-y divide-line lg:hidden">
				{#each data.transactions as transaction (transaction.id)}
					<li>
						<a
							href={resolve(`admin/deposits/${transaction.reference}`)}
							class="block p-4 transition hover:bg-cream-100/60"
						>
							<div class="flex items-start justify-between gap-3">
								<div class="min-w-0">
									<p class="truncate text-sm font-semibold text-navy-900">
										{transaction.member?.full_name ?? 'BMU member'}
									</p>
									<p class="font-mono text-[0.68rem] text-muted">
										{transaction.reference}
									</p>
								</div>
								<p class="shrink-0 text-sm font-semibold text-navy-900">
									{formatCents(transaction.amount_cents)}
								</p>
							</div>
							<div class="mt-2.5 flex flex-wrap items-center gap-2 text-[0.68rem] text-muted">
								{#if transaction.status === 'pending'}
									<StatusBadge status="pending" />
								{:else}
									<span
										class="rounded-full px-2 py-0.5 text-[0.56rem] font-semibold tracking-[0.06em] uppercase {reviewDecisionTone(
											transaction.status
										)}"
									>
										{reviewDecisionLabel(transaction.status)}
									</span>
								{/if}
								<span>{depositMethodLabel(transaction.method)}</span>
								<span aria-hidden="true">·</span>
								<span>
									{data.filters.tab === 'pending'
										? formatDateTime(transaction.created_at)
										: transaction.settled_at
											? formatDateTime(transaction.settled_at)
											: 'Not recorded'}
								</span>
							</div>
							{#if transaction.review_note}
								<p class="mt-2 rounded-lg bg-cream-100 px-3 py-2 text-xs leading-5 text-muted">
									{transaction.review_note}
								</p>
							{/if}
						</a>
					</li>
				{/each}
			</ul>

			<AdminPagination
				page={data.filters.page}
				pageCount={data.pageCount}
				count={data.count}
				pageSize={data.pageSize}
				prevHref={buildAdminQueueUrl(base, data.filters, data.filters.page - 1)}
				nextHref={buildAdminQueueUrl(base, data.filters, data.filters.page + 1)}
			/>
		{/if}
	</section>
</div>
