<script lang="ts">
	import MethodBadge from './MethodBadge.svelte';
	import type { DepositMethod } from '#lib/types';
	import { formatCents, formatCryptoAmount } from '#lib/utils/format';
	import { depositMethodLabel } from '#lib/utils/transactions';

	interface Props {
		method: DepositMethod;
		amountCents: number;
		accountType: string;
		accountNumber: string;
		cryptoAmount: number;
		asset: string | null;
	}

	let { method, amountCents, accountType, accountNumber, cryptoAmount, asset }: Props = $props();
</script>

<div class="rounded-xl border border-line bg-cream-100/60 px-4 py-4 sm:px-5">
	<dl class="grid grid-cols-2 gap-4 sm:grid-cols-4">
		<div class="flex items-center gap-2.5">
			<MethodBadge {method} size="sm" />
			<div class="min-w-0">
				<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">Method</dt>
				<dd class="mt-0.5 truncate text-sm font-semibold text-navy-900">
					{depositMethodLabel(method)}
				</dd>
			</div>
		</div>

		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">Amount</dt>
			<dd class="mt-0.5 text-sm font-semibold text-navy-900">{formatCents(amountCents)}</dd>
		</div>

		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">BMU fee</dt>
			<dd class="mt-0.5 text-sm font-semibold text-sage-700">$0.00</dd>
		</div>

		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">Total</dt>
			<dd class="mt-0.5 font-serif text-xl text-navy-900">{formatCents(amountCents)}</dd>
		</div>
	</dl>

	<div
		class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted"
	>
		<span>Depositing to {accountType} ••••{accountNumber.slice(-4)}</span>
		{#if asset}
			<span>{formatCryptoAmount(cryptoAmount, asset)}</span>
		{:else}
			<span>No BMU fee. Pending review.</span>
		{/if}
	</div>
</div>
