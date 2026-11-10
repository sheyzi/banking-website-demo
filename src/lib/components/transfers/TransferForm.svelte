<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { untrack } from 'svelte';
	import { toast } from 'svelte-sonner';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { countries } from '#lib/data/countries';
	import { accountTypes, quickTransferAmounts } from '#lib/data/transfers';
	import type { AccountSummary, Beneficiary, BeneficiaryScope, TransferDraft } from '#lib/types';
	import { formatCents, formatCurrency } from '#lib/utils/format';
	import { parseAmountToCents } from '#lib/utils/money';
	import {
		beneficiaryFieldErrors,
		maxTransferAmountCents,
		normalizeIdentifier,
		normalizeSwiftCode,
		transferFeeCents,
		transferFieldErrors,
		type TransferFieldErrors
	} from '#lib/utils/transfers';

	interface Props {
		scope: BeneficiaryScope;
		summary: AccountSummary;
		remainingDailyCents: number;
		selectedBeneficiary: Beneficiary | null;
		onpreview: (draft: TransferDraft) => void;
	}

	let { scope, summary, remainingDailyCents, selectedBeneficiary, onpreview }: Props = $props();

	const accountTypeOptions = accountTypes.map((type) => ({ value: type, label: type }));
	const countryOptions = countries.map((country) => ({ value: country, label: country }));

	const initialBeneficiary = untrack(() => selectedBeneficiary);

	let amount = $state('');
	let beneficiaryName = $state(initialBeneficiary?.name ?? '');
	let accountIdentifier = $state(initialBeneficiary?.account_identifier ?? '');
	let bankName = $state(initialBeneficiary?.bank_name ?? '');
	let accountType = $state<string>(initialBeneficiary?.account_type ?? 'Checking');
	let routingNumber = $state(initialBeneficiary?.routing_number ?? '');
	let swiftCode = $state(initialBeneficiary?.swift_code ?? '');
	let country = $state(initialBeneficiary?.country ?? '');
	let bankAddress = $state(initialBeneficiary?.bank_address ?? '');
	let memo = $state('');
	let pin = $state('');
	let showPin = $state(false);
	let errors = $state<TransferFieldErrors>({});

	const amountCents = $derived(parseAmountToCents(amount) ?? 0);
	const feeCents = $derived(transferFeeCents(scope));
	const totalCents = $derived(amountCents + feeCents);
	const maxCents = $derived(
		maxTransferAmountCents(summary.available_cents, remainingDailyCents, scope)
	);

	function clearError(key: keyof TransferFieldErrors) {
		errors = { ...errors, [key]: undefined };
	}

	function setQuickAmount(value: number) {
		amount = String(value);
		clearError('amount');
	}

	function setMaxAmount() {
		if (maxCents <= 0) return;
		amount = (maxCents / 100).toFixed(2);
		clearError('amount');
	}

	function draftFromState(): TransferDraft {
		return {
			scope,
			amountCents,
			beneficiaryName: beneficiaryName.trim(),
			accountIdentifier: normalizeIdentifier(accountIdentifier),
			bankName: bankName.trim(),
			accountType: accountType === 'Savings' ? 'Savings' : 'Checking',
			routingNumber: routingNumber.replace(/\D/g, ''),
			swiftCode: normalizeSwiftCode(swiftCode),
			country,
			bankAddress: bankAddress.trim(),
			memo: memo.trim(),
			pin,
			beneficiaryId: selectedBeneficiary?.id ?? null
		};
	}

	function handlePreview() {
		const draft = draftFromState();
		const nextErrors = transferFieldErrors(draft, summary.available_cents, remainingDailyCents);

		if (
			scope === 'international' &&
			draft.country &&
			!(countries as readonly string[]).includes(draft.country)
		) {
			nextErrors.country = 'Choose a valid country.';
		}

		errors = nextErrors;

		if (Object.keys(nextErrors).length === 0) {
			onpreview(draft);
		}
	}

	function handleSaveClick(event: MouseEvent) {
		const draft = draftFromState();
		const nextErrors = beneficiaryFieldErrors(draft);

		if (
			scope === 'international' &&
			draft.country &&
			!(countries as readonly string[]).includes(draft.country)
		) {
			nextErrors.country = 'Choose a valid country.';
		}

		if (Object.keys(nextErrors).length > 0) {
			event.preventDefault();
			errors = nextErrors;
			return;
		}

		errors = {};
	}
</script>

<div id="transfer-form" class="mt-5 rounded-card border border-line bg-cream-50 shadow-card">
	<form class="p-5 sm:p-7" onsubmit={(event) => event.preventDefault()}>
		<section>
			<div class="flex items-center gap-2.5">
				<span class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500">
					<Icon name="coins" size={17} />
				</span>
				<div>
					<h2 class="text-lg text-navy-900">Transfer Amount</h2>
					<p class="mt-0.5 text-xs text-muted">
						The amount and fee are held until the transfer is approved.
					</p>
				</div>
			</div>

			<div class="mt-5">
				<FormField
					label="Amount to transfer"
					for="transfer-amount"
					required
					error={errors.amount}
					hint="Minimum $10.00. Available to transfer: {formatCents(maxCents)}."
				>
					<div class="relative">
						<span
							class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-serif text-2xl text-muted"
						>
							$
						</span>
						<input
							id="transfer-amount"
							name="amount"
							type="text"
							inputmode="decimal"
							bind:value={amount}
							oninput={() => clearError('amount')}
							class="{controlClass} py-4 pr-4 pl-10 font-serif text-2xl"
							placeholder="0.00"
							autocomplete="off"
							aria-invalid={errors.amount ? 'true' : undefined}
							aria-describedby={errors.amount ? 'transfer-amount-error' : 'transfer-amount-hint'}
						/>
					</div>
				</FormField>

				<div class="mt-3 flex flex-wrap gap-2">
					{#each quickTransferAmounts as quick (quick)}
						<button
							type="button"
							class="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition {amountCents ===
							quick * 100
								? 'border-gold-500 bg-gold-100 text-gold-700'
								: 'border-line bg-cream-50 text-navy-800 hover:border-gold-500/50'}"
							onclick={() => setQuickAmount(quick)}
						>
							{formatCurrency(quick)}
						</button>
					{/each}
					<button
						type="button"
						class="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition {amountCents ===
							maxCents && maxCents > 0
							? 'border-gold-500 bg-gold-100 text-gold-700'
							: 'border-line bg-cream-50 text-navy-800 hover:border-gold-500/50'} disabled:cursor-not-allowed disabled:opacity-40"
						disabled={maxCents === 0}
						onclick={setMaxAmount}
					>
						Max
					</button>
				</div>

				<div
					class="mt-4 flex flex-col gap-2 rounded-lg border border-line bg-cream-100/70 px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between"
				>
					<span
						>Transfer amount: <strong class="text-navy-900">{formatCents(amountCents)}</strong
						></span
					>
					<span>
						{feeCents === 0 ? 'No transfer fee' : `Wire fee ${formatCents(feeCents)}`}
					</span>
					<span>Total hold: <strong class="text-navy-900">{formatCents(totalCents)}</strong></span>
				</div>
			</div>
		</section>

		<section class="mt-7 border-t border-line pt-6">
			<div class="flex items-center gap-2.5">
				<span
					class="flex h-9 w-9 items-center justify-center rounded-lg bg-cream-100 text-navy-800"
				>
					<Icon name="users" size={17} />
				</span>
				<div>
					<h2 class="text-lg text-navy-900">Beneficiary Details</h2>
					<p class="mt-0.5 text-xs text-muted">
						Enter the details exactly as they appear on the receiving account.
					</p>
				</div>
			</div>

			<div class="mt-5 grid gap-5 sm:grid-cols-2">
				<FormField
					label="Account holder name"
					for="beneficiary-name"
					required
					error={errors.beneficiaryName}
				>
					<input
						id="beneficiary-name"
						name="beneficiaryName"
						type="text"
						bind:value={beneficiaryName}
						oninput={() => clearError('beneficiaryName')}
						class={controlClass}
						autocomplete="name"
						placeholder="Full name as on the bank account"
					/>
				</FormField>

				<FormField
					label={scope === 'local' ? 'Account number' : 'Account number or IBAN'}
					for="account-identifier"
					required
					error={errors.accountIdentifier}
				>
					<input
						id="account-identifier"
						name="accountIdentifier"
						type="text"
						bind:value={accountIdentifier}
						oninput={() => clearError('accountIdentifier')}
						class="{controlClass} font-mono"
						autocomplete="off"
						placeholder={scope === 'local'
							? 'Enter account number'
							: 'Enter account number or IBAN'}
					/>
				</FormField>

				<FormField label="Bank name" for="bank-name" required error={errors.bankName}>
					<input
						id="bank-name"
						name="bankName"
						type="text"
						bind:value={bankName}
						oninput={() => clearError('bankName')}
						class={controlClass}
						autocomplete="organization"
						placeholder="Enter bank name"
					/>
				</FormField>

				<FormField label="Account type" for="account-type" required error={errors.accountType}>
					<Select
						id="account-type"
						name="accountType"
						bind:value={accountType}
						options={accountTypeOptions}
						placeholder="Select account type"
						ariaLabel="Account type"
					/>
				</FormField>

				{#if scope === 'local'}
					<div class="sm:col-span-2">
						<FormField
							label="Routing number"
							for="routing-number"
							required
							error={errors.routingNumber}
							hint="9 digits, found on your checks."
						>
							<input
								id="routing-number"
								name="routingNumber"
								type="text"
								inputmode="numeric"
								maxlength="9"
								bind:value={routingNumber}
								oninput={() => clearError('routingNumber')}
								class="{controlClass} font-mono"
								autocomplete="off"
								placeholder="Enter 9-digit routing number"
							/>
						</FormField>
					</div>
				{:else}
					<FormField label="Country" for="country" required error={errors.country}>
						<Select
							id="country"
							name="country"
							bind:value={country}
							options={countryOptions}
							placeholder="Select country"
							ariaLabel="Beneficiary country"
						/>
					</FormField>

					<FormField
						label="SWIFT/BIC code"
						for="swift-code"
						required
						error={errors.swiftCode}
						hint="8 or 11 character bank identifier code."
					>
						<input
							id="swift-code"
							name="swiftCode"
							type="text"
							maxlength="11"
							bind:value={swiftCode}
							oninput={() => clearError('swiftCode')}
							class="{controlClass} font-mono uppercase"
							autocomplete="off"
							placeholder="Enter SWIFT/BIC code"
						/>
					</FormField>

					<div class="sm:col-span-2">
						<FormField label="Bank address" for="bank-address" required error={errors.bankAddress}>
							<input
								id="bank-address"
								name="bankAddress"
								type="text"
								bind:value={bankAddress}
								oninput={() => clearError('bankAddress')}
								class={controlClass}
								autocomplete="street-address"
								placeholder="Street, city, and country of the bank"
							/>
						</FormField>
					</div>
				{/if}
			</div>
		</section>

		<section class="mt-7 border-t border-line pt-6">
			<div class="flex items-center gap-2.5">
				<span
					class="flex h-9 w-9 items-center justify-center rounded-lg bg-cream-100 text-navy-800"
				>
					<Icon name="file-text" size={17} />
				</span>
				<div>
					<h2 class="text-lg text-navy-900">Additional Information</h2>
					<p class="mt-0.5 text-xs text-muted">
						Add a memo and confirm the transfer with your transaction PIN.
					</p>
				</div>
			</div>

			<div class="mt-5 space-y-5">
				<FormField
					label="Description or memo"
					for="transfer-memo"
					error={errors.memo}
					hint="Optional. Up to 140 characters."
				>
					<textarea
						id="transfer-memo"
						name="memo"
						rows="3"
						maxlength="140"
						bind:value={memo}
						oninput={() => clearError('memo')}
						class={controlClass}
						placeholder="What is this transfer for?"></textarea>
				</FormField>

				<FormField
					label="Transaction PIN"
					for="transfer-pin"
					required
					error={errors.pin}
					hint="This is your transaction PIN, not your login password."
				>
					<div class="relative">
						<input
							id="transfer-pin"
							name="pin"
							type={showPin ? 'text' : 'password'}
							inputmode="numeric"
							pattern={'[0-9]{6}'}
							maxlength="6"
							bind:value={pin}
							oninput={() => clearError('pin')}
							class="{controlClass} pr-11 tracking-[0.35em]"
							autocomplete="off"
							placeholder="••••••"
							aria-invalid={errors.pin ? 'true' : undefined}
							aria-describedby={errors.pin ? 'transfer-pin-error' : 'transfer-pin-hint'}
						/>
						<button
							type="button"
							class="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-cream-200 hover:text-navy-900"
							aria-label={showPin ? 'Hide transaction PIN' : 'Show transaction PIN'}
							onclick={() => (showPin = !showPin)}
						>
							<Icon name={showPin ? 'eye-off' : 'eye'} size={16} />
						</button>
					</div>
				</FormField>
			</div>
		</section>

		<div class="mt-7 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center">
			<Button type="button" variant="primary" size="lg" class="sm:flex-1" onclick={handlePreview}>
				Preview Transfer
				<Icon name="arrow-right" size={17} />
			</Button>
			<Button
				type="submit"
				form="save-beneficiary-form"
				variant="outline-dark"
				size="md"
				onclick={handleSaveClick}
			>
				<Icon name="bookmark" size={16} />
				Save Beneficiary
			</Button>
			<Button href="/dashboard" variant="ghost" size="md">
				<Icon name="arrow-left" size={16} />
				Back to Dashboard
			</Button>
		</div>
	</form>

	<form
		id="save-beneficiary-form"
		method="POST"
		action="?/saveBeneficiary"
		use:enhance={() => {
			return async ({ result, update }) => {
				if (result.type === 'success') {
					toast.custom(BmuToast, {
						componentProps: {
							title: 'Beneficiary saved.',
							description: `${beneficiaryName.trim() || 'This beneficiary'} is ready for Quick Transfer.`
						},
						duration: 3600
					});
					await invalidateAll();
				} else {
					const message =
						result.type === 'failure' ? (result.data?.message as string | undefined) : undefined;

					if (message) {
						toast.custom(BmuToast, {
							componentProps: {
								title: 'Could not save beneficiary.',
								description: message
							},
							duration: 4000
						});
					}

					await update();
				}
			};
		}}
		class="hidden"
	>
		<input type="hidden" name="beneficiaryName" value={beneficiaryName} />
		<input type="hidden" name="accountIdentifier" value={accountIdentifier} />
		<input type="hidden" name="bankName" value={bankName} />
		<input type="hidden" name="accountType" value={accountType} />
		<input type="hidden" name="routingNumber" value={routingNumber} />
		<input type="hidden" name="swiftCode" value={swiftCode} />
		<input type="hidden" name="country" value={country} />
		<input type="hidden" name="bankAddress" value={bankAddress} />
	</form>
</div>
