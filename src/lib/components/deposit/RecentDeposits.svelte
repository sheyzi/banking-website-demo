<script lang="ts">
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/ui/Icon.svelte';
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import MethodBadge from './MethodBadge.svelte';
	import type { LedgerTransaction } from '#lib/types';
	import { formatCents, formatDateTime } from '#lib/utils/format';
	import { depositMethodLabel } from '#lib/utils/transactions';

	interface Props {
		deposits: LedgerTransaction[];
	}

	let { deposits }: Props = $props();
</script>

<section class="mt-6 rounded-2xl border border-line bg-cream-50 p-5 shadow-card sm:p-6">
	<div class="flex items-center justify-between gap-3">
		<div>
			<h2 class="text-lg text-navy-900">Recent Deposits</h2>
			<p class="mt-1 text-xs text-muted">Funding deposits and their review status.</p>
		</div>
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<a
			href={`${resolve('dashboard/transactions')}?type=deposit`}
			class="text-xs font-semibold text-gold-700 transition hover:text-navy-900"
		>
			View all
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</div>

	{#if deposits.length === 0}
		<div
			class="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-cream-100/60 px-6 py-8 text-center"
		>
			<span
				class="flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted"
			>
				<Icon name="download" size={20} />
			</span>
			<p class="mt-3 text-sm font-medium text-navy-900">No deposits yet</p>
			<p class="mt-1 text-xs text-muted">
				Your first deposit will appear here with its review status.
			</p>
		</div>
	{:else}
		<ul class="mt-4 divide-y divide-line">
			{#each deposits as deposit (deposit.id)}
				<li class="flex items-center gap-3 py-3.5 first:pt-4 last:pb-0">
					<MethodBadge method={deposit.method ?? 'bank_transfer'} size="sm" />
					<div class="min-w-0 flex-1">
						<p class="truncate text-sm font-medium text-navy-900">
							{depositMethodLabel(deposit.method) || deposit.description}
						</p>
						<p class="mt-0.5 truncate text-xs text-muted">
							{formatDateTime(deposit.created_at)} · {deposit.reference}
						</p>
					</div>
					<div class="shrink-0 text-right">
						<p class="text-sm font-semibold text-navy-900">{formatCents(deposit.amount_cents)}</p>
						<div class="mt-1 flex justify-end">
							<StatusBadge status={deposit.status} />
						</div>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>
