<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { transferScopeLabels } from '#lib/data/transfers';
	import type { LedgerTransaction, TransferDraft } from '#lib/types';
	import { formatCents } from '#lib/utils/format';
	import { maskIdentifier, transferFeeCents, transferTotalCents } from '#lib/utils/transfers';

	interface Props {
		draft: TransferDraft;
		availableCents: number;
		onedit: () => void;
		onsuccess: (transfer: LedgerTransaction) => void;
	}

	let { draft, availableCents, onedit, onsuccess }: Props = $props();

	let submitting = $state(false);
	let submitError = $state('');
	let pinError = $state('');

	const feeCents = $derived(transferFeeCents(draft.scope));
	const totalCents = $derived(transferTotalCents(draft.amountCents, draft.scope));
	const availableAfterCents = $derived(Math.max(0, availableCents - totalCents));
	const isLocal = $derived(draft.scope === 'local');
</script>

<div class="mt-5 rounded-2xl border border-line bg-cream-50 p-5 shadow-card sm:p-7" role="status">
	<div
		class="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between"
	>
		<div class="flex items-start gap-3">
			<span
				class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
			>
				<Icon name={isLocal ? 'send' : 'globe'} size={19} />
			</span>
			<div>
				<h2 class="text-xl text-navy-900">Review your transfer</h2>
				<p class="mt-1 text-sm leading-6 text-muted">Check the details before we hold the funds.</p>
			</div>
		</div>
		<span
			class="inline-flex w-fit rounded-full bg-gold-100 px-3 py-1 text-[0.62rem] font-semibold tracking-[0.12em] text-gold-700 uppercase"
		>
			Pending review
		</span>
	</div>

	<dl class="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-cream-100/60 px-4 py-4 sm:grid-cols-4">
		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">
				Transfer amount
			</dt>
			<dd class="mt-1 text-sm font-semibold text-navy-900">{formatCents(draft.amountCents)}</dd>
		</div>
		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">Fee</dt>
			<dd class="mt-1 text-sm font-semibold text-navy-900">
				{feeCents === 0 ? 'Free' : formatCents(feeCents)}
			</dd>
		</div>
		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">Total hold</dt>
			<dd class="mt-1 font-serif text-xl text-navy-900">{formatCents(totalCents)}</dd>
		</div>
		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">
				Available after
			</dt>
			<dd class="mt-1 text-sm font-semibold text-navy-900">{formatCents(availableAfterCents)}</dd>
		</div>
	</dl>

	<div class="mt-5 grid gap-4 text-sm sm:grid-cols-2">
		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Method</p>
			<p class="mt-1 font-medium text-navy-900">{transferScopeLabels[draft.scope]}</p>
		</div>
		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Beneficiary</p>
			<p class="mt-1 font-medium text-navy-900">{draft.beneficiaryName}</p>
		</div>
		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Bank</p>
			<p class="mt-1 font-medium text-navy-900">{draft.bankName}</p>
		</div>
		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">
				{isLocal ? 'Account number' : 'Account or IBAN'}
			</p>
			<p class="mt-1 font-mono font-medium text-navy-900">
				{maskIdentifier(draft.accountIdentifier)}
			</p>
		</div>
		<div>
			<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Account type</p>
			<p class="mt-1 font-medium text-navy-900">{draft.accountType}</p>
		</div>
		{#if isLocal}
			<div>
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Routing number</p>
				<p class="mt-1 font-mono font-medium text-navy-900">{draft.routingNumber}</p>
			</div>
		{:else}
			<div>
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">SWIFT/BIC</p>
				<p class="mt-1 font-mono font-medium text-navy-900">{draft.swiftCode}</p>
			</div>
			<div>
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Country</p>
				<p class="mt-1 font-medium text-navy-900">{draft.country}</p>
			</div>
			<div class="sm:col-span-2">
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Bank address</p>
				<p class="mt-1 font-medium text-navy-900">{draft.bankAddress}</p>
			</div>
		{/if}
		{#if draft.memo}
			<div class="sm:col-span-2">
				<p class="text-[0.6rem] tracking-[0.12em] text-muted uppercase">Memo</p>
				<p class="mt-1 font-medium text-navy-900">{draft.memo}</p>
			</div>
		{/if}
	</div>

	<div
		class="mt-5 flex items-start gap-2 rounded-lg border border-gold-500/30 bg-gold-100/40 px-3.5 py-3 text-xs leading-5 text-navy-800"
	>
		<Icon name="clock" size={16} class="mt-0.5 shrink-0 text-gold-700" />
		<span>
			The transfer amount and fee will be held from your available balance until a BMU banker
			approves the transfer.
		</span>
	</div>

	{#if submitError}
		<div
			class="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
			role="alert"
		>
			{submitError}
		</div>
	{/if}

	{#if pinError}
		<p class="mt-2 text-xs text-red-700">{pinError}</p>
	{/if}

	<form
		method="POST"
		action="?/submitTransfer"
		use:enhance={() => {
			submitting = true;
			submitError = '';
			pinError = '';

			return async ({ result, update }) => {
				if (result.type === 'success') {
					await new Promise((resolve) => setTimeout(resolve, 1000));
					const transfer = (result.data as { transfer: LedgerTransaction }).transfer;
					submitting = false;
					onsuccess(transfer);
					await invalidateAll();
				} else {
					submitting = false;

					if (result.type === 'failure') {
						submitError = (result.data?.message as string | undefined) ?? '';
						pinError = ((result.data?.errors as { pin?: string } | undefined)?.pin ?? '') || '';
					}

					await update();
				}
			};
		}}
		class="mt-5 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center"
	>
		<input type="hidden" name="amount" value={(draft.amountCents / 100).toFixed(2)} />
		<input type="hidden" name="beneficiaryName" value={draft.beneficiaryName} />
		<input type="hidden" name="accountIdentifier" value={draft.accountIdentifier} />
		<input type="hidden" name="bankName" value={draft.bankName} />
		<input type="hidden" name="accountType" value={draft.accountType} />
		<input type="hidden" name="routingNumber" value={draft.routingNumber} />
		<input type="hidden" name="swiftCode" value={draft.swiftCode} />
		<input type="hidden" name="country" value={draft.country} />
		<input type="hidden" name="bankAddress" value={draft.bankAddress} />
		<input type="hidden" name="memo" value={draft.memo} />
		<input type="hidden" name="pin" value={draft.pin} />
		<input type="hidden" name="beneficiaryId" value={draft.beneficiaryId ?? ''} />

		<Button type="submit" variant="primary" size="lg" class="sm:flex-1" disabled={submitting}>
			{#if submitting}
				<span class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
				></span>
				Holding funds...
			{:else}
				Confirm Transfer
				<Icon name="arrow-right" size={17} />
			{/if}
		</Button>
		<Button type="button" variant="outline-dark" size="md" onclick={onedit} disabled={submitting}>
			<Icon name="arrow-left" size={16} />
			Back to Edit
		</Button>
	</form>
</div>
