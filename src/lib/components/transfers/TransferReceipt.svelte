<script lang="ts">
	import { toast } from 'svelte-sonner';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { transferScopeLabels } from '#lib/data/transfers';
	import type { LedgerTransaction } from '#lib/types';
	import { copyText } from '#lib/utils/clipboard';
	import { formatCents, formatDateTime } from '#lib/utils/format';

	interface Props {
		transfer: LedgerTransaction;
		onreset: () => void;
	}

	let { transfer, onreset }: Props = $props();

	const metadata = $derived(transfer.metadata ?? {});
	const scope = $derived(metadata.channel === 'international' ? 'international' : 'local');
	const isLocal = $derived(scope === 'local');
	const transferAmountCents = $derived(
		typeof metadata.transfer_amount_cents === 'number'
			? metadata.transfer_amount_cents
			: Math.abs(transfer.amount_cents)
	);
	const feeCents = $derived(typeof metadata.fee_cents === 'number' ? metadata.fee_cents : 0);
	const totalCents = $derived(
		typeof metadata.total_cents === 'number'
			? metadata.total_cents
			: Math.abs(transfer.amount_cents)
	);

	async function copyReference() {
		const copied = await copyText(transfer.reference);

		toast.custom(BmuToast, {
			componentProps: {
				title: copied ? 'Reference copied.' : 'Could not copy the reference.',
				description: copied ? transfer.reference : 'Select the reference and copy it manually.'
			},
			duration: 3000
		});
	}
</script>

<div class="mt-5 rounded-2xl border border-line bg-cream-50 p-6 shadow-card sm:p-8" role="status">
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
		<h2 class="mt-3 text-2xl text-navy-900 sm:text-3xl">Transfer submitted</h2>
		<p class="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
			We received your transfer request and sent it to a BMU banker for review.
		</p>
		<p class="mt-5 font-serif text-4xl text-navy-900">{formatCents(transferAmountCents)}</p>
		<p class="mt-1 text-xs text-muted">
			{feeCents === 0 ? 'No transfer fee' : `${formatCents(feeCents)} wire fee`} · {formatCents(
				totalCents
			)} held
		</p>
	</div>

	<div
		class="mt-7 grid gap-4 rounded-xl border border-line bg-cream-100/60 p-4 text-sm sm:grid-cols-2"
	>
		<div class="flex items-center gap-2.5">
			<span
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
			>
				<Icon name={isLocal ? 'send' : 'globe'} size={16} />
			</span>
			<div class="min-w-0">
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Method</p>
				<p class="truncate font-medium text-navy-900">{transferScopeLabels[scope]}</p>
			</div>
		</div>

		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Reference</p>
			<div class="mt-0.5 flex items-center gap-1.5">
				<p class="truncate font-mono text-sm font-medium text-navy-900">{transfer.reference}</p>
				<button
					type="button"
					class="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-cream-200 hover:text-navy-900"
					aria-label="Copy transfer reference"
					onclick={copyReference}
				>
					<Icon name="copy" size={12} />
				</button>
			</div>
		</div>

		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Submitted</p>
			<p class="mt-0.5 font-medium text-navy-900">{formatDateTime(transfer.created_at)}</p>
		</div>

		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Beneficiary</p>
			<p class="mt-0.5 truncate font-medium text-navy-900">
				{metadata.beneficiary_name ?? 'Beneficiary'}
			</p>
		</div>

		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Bank</p>
			<p class="mt-0.5 truncate font-medium text-navy-900">{metadata.bank_name ?? 'Bank'}</p>
		</div>

		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Account</p>
			<p class="mt-0.5 font-mono font-medium text-navy-900">
				•••• {metadata.account_last4 ?? '••••'}
			</p>
		</div>

		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Account type</p>
			<p class="mt-0.5 font-medium text-navy-900">{metadata.account_type ?? 'Checking'}</p>
		</div>

		{#if isLocal}
			<div>
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Routing number</p>
				<p class="mt-0.5 font-mono font-medium text-navy-900">
					{metadata.routing_number ?? 'Not provided'}
				</p>
			</div>
		{:else}
			<div>
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">SWIFT/BIC</p>
				<p class="mt-0.5 font-mono font-medium text-navy-900">
					{metadata.swift_code ?? 'Not provided'}
				</p>
			</div>
			<div>
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Country</p>
				<p class="mt-0.5 font-medium text-navy-900">{metadata.country ?? 'Not provided'}</p>
			</div>
			<div class="sm:col-span-2">
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Bank address</p>
				<p class="mt-0.5 font-medium text-navy-900">{metadata.bank_address ?? 'Not provided'}</p>
			</div>
		{/if}

		{#if metadata.memo}
			<div class="sm:col-span-2">
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Memo</p>
				<p class="mt-0.5 font-medium text-navy-900">{metadata.memo}</p>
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
					<p class="text-sm font-semibold text-navy-900">Transfer submitted</p>
					<p class="mt-0.5 text-xs leading-5 text-muted">
						Your request is in the review queue and the funds are on hold.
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
						A BMU banker is checking the beneficiary and transfer details. The held funds stay
						unavailable during review.
					</p>
				</div>
			</li>
			<li class="flex gap-3">
				<span
					class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-cream-100 text-muted"
				>
					<Icon name="check-circle" size={14} />
				</span>
				<div>
					<p class="text-sm font-semibold text-navy-900">Approved</p>
					<p class="mt-0.5 text-xs leading-5 text-muted">
						Once approved, the transfer is completed and the hold becomes a completed debit.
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
		<Button type="button" variant="ghost" size="md" onclick={onreset}>Make Another Transfer</Button>
	</div>
</div>
