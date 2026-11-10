<script lang="ts">
	import { onMount } from 'svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { formatCents } from '#lib/utils/format';
	import { parseAmountToCents } from '#lib/utils/money';

	type Mode = 'transaction' | 'balance';

	interface Props {
		mode: Mode;
		availableCents: number;
		onclose: () => void;
	}

	let { mode, availableCents, onclose }: Props = $props();

	const transactionOptions = [
		{
			value: 'deposit_credit',
			label: 'Deposit (credit)',
			summary: 'Add funds as a completed deposit.',
			defaultCategory: 'Deposit'
		},
		{
			value: 'adjustment_credit',
			label: 'Adjustment (credit)',
			summary: 'Add funds with a general ledger adjustment.',
			defaultCategory: 'Adjustment'
		},
		{
			value: 'interest_credit',
			label: 'Interest (credit)',
			summary: 'Post interest earned on the account.',
			defaultCategory: 'Interest'
		},
		{
			value: 'adjustment_debit',
			label: 'Adjustment (debit)',
			summary: 'Remove funds with a general ledger adjustment.',
			defaultCategory: 'Adjustment'
		},
		{
			value: 'payment_debit',
			label: 'Payment (debit)',
			summary: 'Record an outgoing payment.',
			defaultCategory: 'Payment'
		},
		{
			value: 'fee_debit',
			label: 'Fee (debit)',
			summary: 'Charge a service or account fee.',
			defaultCategory: 'Fee'
		}
	];

	const selectOptions = transactionOptions.map(({ value, label }) => ({ value, label }));

	let step = $state(1);
	let entry = $state('deposit_credit');
	let amount = $state('');
	let description = $state('');
	let category = $state('');
	let note = $state('');
	let targetBalance = $state('');
	let reason = $state('');
	let error = $state('');

	const selectedEntry = $derived(
		transactionOptions.find((option) => option.value === entry) ?? transactionOptions[0]
	);
	const amountCents = $derived(parseAmountToCents(amount));
	const targetCents = $derived(parseAmountToCents(targetBalance));
	const difference = $derived(targetCents === null ? null : targetCents - availableCents);
	const totalSteps = $derived(mode === 'transaction' ? 3 : 2);

	const stepLabels = $derived(
		mode === 'transaction' ? ['Type', 'Details', 'Review'] : ['Balance', 'Review']
	);

	onMount(() => {
		const originalOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		return () => {
			document.body.style.overflow = originalOverflow;
		};
	});

	function next() {
		error = '';

		if (mode === 'transaction') {
			if (step === 1) {
				step = 2;
				return;
			}

			if (step === 2) {
				if (!amountCents || amountCents <= 0) {
					error = 'Enter an amount greater than zero.';
					return;
				}

				if (!description.trim()) {
					error = 'Enter a description the member will see.';
					return;
				}

				step = 3;
			}

			return;
		}

		if (step === 1) {
			if (targetCents === null || targetCents < 0) {
				error = 'Enter a valid target balance of zero or more.';
				return;
			}

			if (!reason.trim()) {
				error = 'Enter a reason the member will see.';
				return;
			}

			step = 2;
		}
	}

	function back() {
		error = '';
		step = Math.max(1, step - 1);
	}

	function closeOnEscape(event: KeyboardEvent) {
		if (event.key === 'Escape') onclose();
	}

	function handleBackdrop(event: MouseEvent) {
		if (event.target === event.currentTarget) onclose();
	}
</script>

<svelte:window onkeydown={closeOnEscape} />

<div
	class="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
	role="presentation"
	onclick={handleBackdrop}
>
	<div
		class="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-line bg-cream-50 shadow-soft sm:rounded-2xl"
		role="dialog"
		aria-modal="true"
		aria-labelledby="ledger-modal-title"
	>
		<div class="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
			<div class="flex items-start gap-3">
				<span
					class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
				>
					<Icon name={mode === 'transaction' ? 'receipt' : 'wallet'} size={18} />
				</span>
				<div>
					<h2 id="ledger-modal-title" class="text-xl text-navy-900">
						{mode === 'transaction' ? 'Post a transaction' : 'Set available balance'}
					</h2>
					<p class="mt-0.5 text-xs leading-5 text-muted">
						{mode === 'transaction'
							? 'Choose the transaction, add the details, then review before posting.'
							: 'Set the exact balance the member should have. The difference is posted as an audited adjustment.'}
					</p>
				</div>
			</div>
			<button
				type="button"
				class="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-cream-100 hover:text-navy-900"
				aria-label="Close"
				onclick={onclose}
			>
				<Icon name="x" size={17} />
			</button>
		</div>

		<div class="overflow-y-auto px-5 py-5 sm:px-6">
			<ol class="flex items-center gap-2" aria-label="Steps">
				{#each stepLabels as label, index (label)}
					{@const number = index + 1}
					<li class="flex items-center gap-2">
						<span
							class="flex h-6 w-6 items-center justify-center rounded-full text-[0.62rem] font-semibold {step ===
							number
								? 'bg-navy-900 text-gold-500'
								: step > number
									? 'bg-sage-100 text-sage-700'
									: 'bg-cream-200 text-muted'}"
						>
							{#if step > number}
								<Icon name="check" size={11} />
							{:else}
								{number}
							{/if}
						</span>
						<span
							class="text-[0.68rem] font-semibold {step === number
								? 'text-navy-900'
								: 'text-muted'}"
						>
							{label}
						</span>
						{#if number < totalSteps}
							<span class="mx-0.5 h-px w-5 bg-line sm:w-8"></span>
						{/if}
					</li>
				{/each}
			</ol>

			{#if error}
				<div
					class="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-red-800"
					role="alert"
				>
					{error}
				</div>
			{/if}

			{#if mode === 'transaction'}
				<form method="POST" action="?/postTransaction" class="mt-5">
					<div class:hidden={step !== 1}>
						<p class="text-sm font-semibold text-navy-900">What kind of transaction is this?</p>
						<p class="mt-0.5 text-xs text-muted">
							Credits add funds. Debits remove funds. The member sees the description and category.
						</p>
						<div class="mt-3">
							<Select
								name="entry"
								bind:value={entry}
								options={selectOptions}
								placeholder="Choose a transaction type"
								ariaLabel="Transaction type"
							/>
						</div>
						<div class="mt-3 rounded-lg border border-line bg-cream-100/60 px-3.5 py-3">
							<p class="text-xs font-semibold text-navy-900">{selectedEntry.label}</p>
							<p class="mt-0.5 text-[0.68rem] leading-5 text-muted">{selectedEntry.summary}</p>
						</div>
					</div>

					<div class:hidden={step !== 2} class="space-y-4">
						<div>
							<label for="ledger-amount" class="block text-sm font-medium text-navy-900">
								Amount
							</label>
							<div class="relative mt-1.5">
								<span
									class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-serif text-xl text-muted"
								>
									$
								</span>
								<input
									id="ledger-amount"
									name="amount"
									type="text"
									inputmode="decimal"
									bind:value={amount}
									class="{controlClass} pl-9 font-mono"
									placeholder="0.00"
									autocomplete="off"
								/>
							</div>
							{#if amountCents}
								<p class="mt-1 text-xs text-muted">{formatCents(amountCents)}</p>
							{/if}
						</div>

						<div>
							<label for="ledger-description" class="block text-sm font-medium text-navy-900">
								Description
							</label>
							<input
								id="ledger-description"
								name="description"
								type="text"
								bind:value={description}
								class="{controlClass} mt-1.5"
								maxlength="200"
								placeholder="What the member will see"
								autocomplete="off"
							/>
						</div>

						<div>
							<label for="ledger-category" class="block text-sm font-medium text-navy-900">
								Category <span class="font-normal text-muted">(optional)</span>
							</label>
							<input
								id="ledger-category"
								name="category"
								type="text"
								bind:value={category}
								class="{controlClass} mt-1.5"
								maxlength="50"
								placeholder={selectedEntry.defaultCategory}
								autocomplete="off"
							/>
						</div>
					</div>

					<div class:hidden={step !== 3} class="space-y-4">
						<div class="rounded-xl border border-line bg-cream-100/60 p-4">
							<p class="text-[0.6rem] font-semibold tracking-[0.1em] text-muted uppercase">
								Transaction summary
							</p>
							<div class="mt-3 space-y-2 text-sm">
								<div class="flex items-start justify-between gap-3">
									<span class="text-muted">Type</span>
									<span class="text-right font-semibold text-navy-900">{selectedEntry.label}</span>
								</div>
								<div class="flex items-start justify-between gap-3">
									<span class="text-muted">Amount</span>
									<span class="text-right font-semibold text-navy-900">
										{amountCents ? formatCents(amountCents) : 'Not set'}
									</span>
								</div>
								<div class="flex items-start justify-between gap-3">
									<span class="text-muted">Description</span>
									<span class="max-w-[16rem] text-right font-medium text-navy-900">
										{description || 'Not set'}
									</span>
								</div>
								<div class="flex items-start justify-between gap-3">
									<span class="text-muted">Category</span>
									<span class="text-right font-medium text-navy-900">
										{category || selectedEntry.defaultCategory}
									</span>
								</div>
							</div>
						</div>

						<div>
							<label for="ledger-note" class="block text-sm font-medium text-navy-900">
								Internal note <span class="font-normal text-muted">(optional)</span>
							</label>
							<textarea
								id="ledger-note"
								name="note"
								rows="2"
								bind:value={note}
								class="{controlClass} mt-1.5 resize-y"
								maxlength="500"
								placeholder="Stored for the audit trail, not shown to the member"></textarea>
						</div>

						<p
							class="flex items-start gap-2 rounded-lg bg-cream-100 px-3 py-2.5 text-[0.68rem] leading-5 text-muted"
						>
							<Icon name="lock" size={12} class="mt-0.5 shrink-0 text-gold-600" />
							This posts immediately as a completed transaction and records your admin account.
						</p>
					</div>

					<div class="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
						<button
							type="button"
							class="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-muted transition hover:bg-cream-100 hover:text-navy-900"
							onclick={step === 1 ? onclose : back}
						>
							{step === 1 ? 'Cancel' : 'Back'}
						</button>
						{#if step < 3}
							<button
								type="button"
								class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-navy-800"
								onclick={next}
							>
								Continue
								<Icon name="arrow-right" size={15} />
							</button>
						{:else}
							<button
								type="submit"
								class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-navy-800"
							>
								<Icon name="check" size={15} />
								Post Transaction
							</button>
						{/if}
					</div>
				</form>
			{:else}
				<form method="POST" action="?/setBalance" class="mt-5">
					<div class:hidden={step !== 1} class="space-y-4">
						<div class="rounded-lg border border-line bg-cream-100/60 px-3.5 py-3">
							<p class="text-[0.6rem] font-semibold tracking-[0.1em] text-muted uppercase">
								Current available balance
							</p>
							<p class="mt-1 font-serif text-2xl text-navy-900">{formatCents(availableCents)}</p>
						</div>

						<div>
							<label for="ledger-target-balance" class="block text-sm font-medium text-navy-900">
								Target available balance
							</label>
							<div class="relative mt-1.5">
								<span
									class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-serif text-xl text-muted"
								>
									$
								</span>
								<input
									id="ledger-target-balance"
									name="targetBalance"
									type="text"
									inputmode="decimal"
									bind:value={targetBalance}
									class="{controlClass} pl-9 font-mono"
									placeholder="0.00"
									autocomplete="off"
								/>
							</div>
							{#if difference !== null && difference !== 0}
								<p class="mt-1.5 text-xs {difference > 0 ? 'text-sage-700' : 'text-gold-700'}">
									This posts a {formatCents(Math.abs(difference))}
									{difference > 0 ? 'credit' : 'debit'} adjustment.
								</p>
							{:else if difference === 0}
								<p class="mt-1.5 text-xs text-muted">The balance is already at this amount.</p>
							{/if}
						</div>

						<div>
							<label for="ledger-balance-reason" class="block text-sm font-medium text-navy-900">
								Reason
							</label>
							<input
								id="ledger-balance-reason"
								name="reason"
								type="text"
								bind:value={reason}
								class="{controlClass} mt-1.5"
								maxlength="200"
								placeholder="What the member will see"
								autocomplete="off"
							/>
						</div>
					</div>

					<div class:hidden={step !== 2} class="space-y-4">
						<div class="rounded-xl border border-line bg-cream-100/60 p-4">
							<p class="text-[0.6rem] font-semibold tracking-[0.1em] text-muted uppercase">
								Balance review
							</p>
							<div class="mt-3 space-y-2 text-sm">
								<div class="flex items-start justify-between gap-3">
									<span class="text-muted">Current balance</span>
									<span class="font-semibold text-navy-900">{formatCents(availableCents)}</span>
								</div>
								<div class="flex items-start justify-between gap-3">
									<span class="text-muted">New balance</span>
									<span class="font-semibold text-navy-900">
										{targetCents !== null ? formatCents(targetCents) : 'Not set'}
									</span>
								</div>
								<div class="flex items-start justify-between gap-3">
									<span class="text-muted">Adjustment</span>
									<span
										class="font-semibold {difference !== null && difference > 0
											? 'text-sage-700'
											: difference !== null && difference < 0
												? 'text-gold-700'
												: 'text-navy-900'}"
									>
										{difference === null || difference === 0
											? 'No change'
											: `${difference > 0 ? 'Credit' : 'Debit'} ${formatCents(Math.abs(difference))}`}
									</span>
								</div>
								<div class="flex items-start justify-between gap-3">
									<span class="text-muted">Reason</span>
									<span class="max-w-[16rem] text-right font-medium text-navy-900">
										{reason || 'Not set'}
									</span>
								</div>
							</div>
						</div>

						<div>
							<label for="ledger-balance-note" class="block text-sm font-medium text-navy-900">
								Internal note <span class="font-normal text-muted">(optional)</span>
							</label>
							<textarea
								id="ledger-balance-note"
								name="note"
								rows="2"
								bind:value={note}
								class="{controlClass} mt-1.5 resize-y"
								maxlength="500"
								placeholder="Stored for the audit trail, not shown to the member"></textarea>
						</div>

						<p
							class="flex items-start gap-2 rounded-lg bg-cream-100 px-3 py-2.5 text-[0.68rem] leading-5 text-muted"
						>
							<Icon name="lock" size={12} class="mt-0.5 shrink-0 text-gold-600" />
							The difference posts immediately as an adjustment and records your admin account.
						</p>
					</div>

					<div class="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
						<button
							type="button"
							class="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-muted transition hover:bg-cream-100 hover:text-navy-900"
							onclick={step === 1 ? onclose : back}
						>
							{step === 1 ? 'Cancel' : 'Back'}
						</button>
						{#if step < 2}
							<button
								type="button"
								class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-navy-800"
								onclick={next}
							>
								Review Balance
								<Icon name="arrow-right" size={15} />
							</button>
						{:else}
							<button
								type="submit"
								class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-navy-800"
							>
								<Icon name="check" size={15} />
								Set Available Balance
							</button>
						{/if}
					</div>
				</form>
			{/if}
		</div>
	</div>
</div>
