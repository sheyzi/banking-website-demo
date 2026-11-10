<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { AdminMemberSummary } from '#lib/types';
	import { formatCents } from '#lib/utils/format';

	interface Props {
		summary: AdminMemberSummary;
	}

	let { summary }: Props = $props();
</script>

<div class="grid gap-2.5 sm:grid-cols-3">
	<div class="rounded-xl border border-line bg-cream-100/60 p-3.5">
		<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">Available</p>
		<p class="mt-1.5 font-serif text-lg text-navy-900">{formatCents(summary.available_cents)}</p>
		<p class="mt-0.5 text-[0.65rem] text-muted">Settled balance</p>
	</div>
	<div class="rounded-xl border border-line bg-cream-100/60 p-3.5">
		<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
			Pending deposits
		</p>
		<p class="mt-1.5 font-serif text-lg text-navy-900">{formatCents(summary.pending_in_cents)}</p>
		<p class="mt-0.5 text-[0.65rem] text-muted">
			{summary.pending_in_count}
			{summary.pending_in_count === 1 ? 'deposit' : 'deposits'} awaiting review
		</p>
	</div>
	<div class="rounded-xl border border-line bg-cream-100/60 p-3.5">
		<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
			Transfers on hold
		</p>
		<p class="mt-1.5 flex items-center gap-1.5 font-serif text-lg text-navy-900">
			{formatCents(summary.pending_out_cents)}
			{#if summary.pending_out_count > 0}
				<Icon name="lock" size={12} class="text-gold-600" />
			{/if}
		</p>
		<p class="mt-0.5 text-[0.65rem] text-muted">
			{summary.pending_out_count}
			{summary.pending_out_count === 1 ? 'transfer' : 'transfers'} on hold
		</p>
	</div>
</div>
