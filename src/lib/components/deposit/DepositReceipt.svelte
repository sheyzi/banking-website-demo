<script lang="ts">
	import { toast } from 'svelte-sonner';
	import MethodBadge from './MethodBadge.svelte';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { LedgerTransaction } from '#lib/types';
	import { copyText } from '#lib/utils/clipboard';
	import { formatCents, formatCryptoAmount, formatDateTime } from '#lib/utils/format';
	import { depositMethodLabel } from '#lib/utils/transactions';

	interface Props {
		deposit: LedgerTransaction;
		onreset: () => void;
	}

	let { deposit, onreset }: Props = $props();

	const metadata = $derived(deposit.metadata ?? {});
	const cryptoAmount = $derived(
		typeof metadata.crypto_amount === 'number' ? metadata.crypto_amount : null
	);
	const cryptoAsset = $derived(
		typeof metadata.crypto_asset === 'string' ? metadata.crypto_asset : null
	);

	async function copyReference() {
		const copied = await copyText(deposit.reference);

		toast.custom(BmuToast, {
			componentProps: {
				title: copied ? 'Reference copied.' : 'Could not copy the reference.',
				description: copied ? deposit.reference : 'Select the reference and copy it manually.'
			},
			duration: 3000
		});
	}
</script>

<div class="mt-6 rounded-2xl border border-line bg-cream-50 p-6 shadow-card sm:p-8" role="status">
	<div class="text-center">
		<span
			class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold-100 text-gold-700"
		>
			<Icon name="check-circle" size={28} />
		</span>
		<p
			class="mt-4 inline-flex rounded-full bg-gold-100 px-3 py-1 text-[0.62rem] font-semibold tracking-[0.14em] text-gold-700 uppercase"
		>
			Pending review
		</p>
		<h2 class="mt-3 text-2xl text-navy-900 sm:text-3xl">Deposit submitted</h2>
		<p class="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
			We received your deposit and sent it to a BMU banker for review.
		</p>
		<p class="mt-5 font-serif text-4xl text-navy-900">{formatCents(deposit.amount_cents)}</p>
	</div>

	<div
		class="mt-7 grid gap-4 rounded-xl border border-line bg-cream-100/60 p-4 text-sm sm:grid-cols-2"
	>
		<div class="flex items-center gap-2.5">
			<MethodBadge method={deposit.method ?? 'bank_transfer'} size="sm" />
			<div class="min-w-0">
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Method</p>
				<p class="truncate font-medium text-navy-900">
					{depositMethodLabel(deposit.method) || 'Deposit'}
				</p>
			</div>
		</div>

		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Reference</p>
			<div class="mt-0.5 flex items-center gap-1.5">
				<p class="truncate font-mono text-sm font-medium text-navy-900">{deposit.reference}</p>
				<button
					type="button"
					class="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-cream-200 hover:text-navy-900"
					aria-label="Copy deposit reference"
					onclick={copyReference}
				>
					<Icon name="copy" size={12} />
				</button>
			</div>
		</div>

		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Submitted</p>
			<p class="mt-0.5 font-medium text-navy-900">{formatDateTime(deposit.created_at)}</p>
		</div>

		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Payment proof</p>
			<p class="mt-0.5 truncate font-medium text-navy-900">
				{deposit.proof_name ?? 'Attached'}
			</p>
		</div>

		{#if cryptoAmount && cryptoAsset}
			<div>
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Crypto amount</p>
				<p class="mt-0.5 font-medium text-navy-900">
					{formatCryptoAmount(cryptoAmount, cryptoAsset)}
				</p>
			</div>
		{/if}
	</div>

	<div class="mt-7">
		<h3 class="text-sm font-semibold text-navy-900">What happens next</h3>
		<ol class="mt-4 space-y-4">
			<li class="flex gap-3">
				<span
					class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sage-700"
				>
					<Icon name="check" size={14} />
				</span>
				<div>
					<p class="text-sm font-semibold text-navy-900">Deposit submitted</p>
					<p class="mt-0.5 text-xs leading-5 text-muted">
						Your request and payment proof are in the review queue.
					</p>
				</div>
			</li>
			<li class="flex gap-3">
				<span
					class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-500 text-navy-950"
				>
					<Icon name="clock" size={14} />
				</span>
				<div>
					<p class="text-sm font-semibold text-navy-900">Under review</p>
					<p class="mt-0.5 text-xs leading-5 text-muted">
						A BMU banker is checking your payment proof. Your available balance will not change yet.
					</p>
				</div>
			</li>
			<li class="flex gap-3">
				<span
					class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-cream-100 text-muted"
				>
					<Icon name="wallet" size={14} />
				</span>
				<div>
					<p class="text-sm font-semibold text-navy-900">Funds available</p>
					<p class="mt-0.5 text-xs leading-5 text-muted">
						Once approved, the deposit is added to your available balance and shown as completed.
					</p>
				</div>
			</li>
		</ol>
	</div>

	<div class="mt-7 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:flex-wrap">
		<Button href="/dashboard" variant="primary" size="md">Back to Dashboard</Button>
		<Button href="/dashboard/transactions" variant="outline-dark" size="md">
			View Transactions
		</Button>
		<Button type="button" variant="ghost" size="md" onclick={onreset}>Make Another Deposit</Button>
	</div>
</div>
