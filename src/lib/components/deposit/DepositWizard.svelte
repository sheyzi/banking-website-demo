<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import ProofUpload from './ProofUpload.svelte';
	import BankTransferDetails from './BankTransferDetails.svelte';
	import CryptoDetails from './CryptoDetails.svelte';
	import DepositSummary from './DepositSummary.svelte';
	import MethodBadge from './MethodBadge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { depositLimits, depositMethods, depositProof, quickAmounts } from '#lib/data/deposit';
	import { getSupabaseBrowserClient } from '#lib/supabase/client';
	import type {
		AccountSummary,
		DepositBankDetails,
		DepositMethod,
		DepositWallet,
		LedgerTransaction,
		Profile
	} from '#lib/types';
	import { formatCents, formatCurrency } from '#lib/utils/format';
	import { depositMethodLabel } from '#lib/utils/transactions';
	import { parseAmountToCents } from '#lib/utils/money';

	interface Props {
		userId: string;
		profile: Profile | null;
		summary: AccountSummary;
		remainingCents: number;
		limits: { maxCents: number; dailyCents: number };
		bank: DepositBankDetails;
		wallets: { usdt: DepositWallet; bitcoin: DepositWallet };
		onreceipt: (deposit: LedgerTransaction) => void;
	}

	let { userId, profile, summary, remainingCents, limits, bank, wallets, onreceipt }: Props =
		$props();

	let step = $state<1 | 2>(1);
	let method = $state<DepositMethod>('bank_transfer');
	let amount = $state('');
	let amountError = $state('');
	let preparing = $state(false);
	let submitting = $state(false);
	let proofState = $state<'idle' | 'uploading' | 'uploaded' | 'error'>('idle');
	let proofPath = $state('');
	let proofName = $state('');
	let proofSize = $state(0);
	let proofError = $state('');
	let confirmed = $state(false);

	const amountCents = $derived(parseAmountToCents(amount));
	const wallet = $derived(
		method === 'usdt' ? wallets.usdt : method === 'bitcoin' ? wallets.bitcoin : null
	);
	const cryptoAmount = $derived(
		wallet && amountCents ? Math.round((amountCents / wallet.rateCents) * 1e8) / 1e8 : 0
	);
	const accountNumber = $derived(profile?.account_number ?? '');

	function setQuickAmount(value: number) {
		amount = String(value);
		amountError = '';
	}

	function validateAmount() {
		if (!amountCents) {
			amountError = 'Enter an amount to continue.';
			return false;
		}

		if (amountCents < depositLimits.minCents) {
			amountError = 'The minimum deposit is $10.00.';
			return false;
		}

		if (amountCents > limits.maxCents) {
			amountError = `The maximum deposit is ${formatCents(limits.maxCents)}.`;
			return false;
		}

		if (amountCents > remainingCents) {
			amountError = `You have ${formatCents(remainingCents)} remaining on your daily deposit limit.`;
			return false;
		}

		amountError = '';
		return true;
	}

	async function goToPayment() {
		if (preparing) return;
		if (!validateAmount()) return;

		preparing = true;
		await new Promise((resolve) => setTimeout(resolve, 1000));
		preparing = false;
		step = 2;
		confirmed = false;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function goBack() {
		step = 1;
		proofError = '';
	}

	function chooseMethod(next: DepositMethod) {
		method = next;
		amountError = '';
		confirmed = false;
	}

	async function handleProofFile(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];

		if (!file) return;

		proofError = '';
		proofPath = '';
		proofName = '';
		proofSize = 0;

		if (!(depositProof.acceptedTypes as readonly string[]).includes(file.type)) {
			proofError = 'Choose a PNG, JPG, or PDF file.';
			proofState = 'error';
			input.value = '';
			return;
		}

		if (file.size > depositProof.maxBytes) {
			proofError = 'The file must be 10 MB or smaller.';
			proofState = 'error';
			input.value = '';
			return;
		}

		proofState = 'uploading';

		try {
			const supabase = getSupabaseBrowserClient();
			const extension =
				file.type === 'application/pdf' ? 'pdf' : file.type === 'image/png' ? 'png' : 'jpg';
			const path = `${userId}/${crypto.randomUUID()}.${extension}`;
			const { error } = await supabase.storage.from(depositProof.bucket).upload(path, file, {
				cacheControl: '3600',
				contentType: file.type,
				upsert: false
			});

			if (error) {
				console.error(error);
				proofState = 'error';
				proofError = 'We could not upload your proof. Check your connection and try again.';
				input.value = '';
				return;
			}

			proofPath = path;
			proofName = file.name;
			proofSize = file.size;
			proofState = 'uploaded';
		} catch (uploadError) {
			console.error(uploadError);
			proofState = 'error';
			proofError = 'We could not upload your proof. Try again.';
			input.value = '';
		}
	}

	function removeProof() {
		proofPath = '';
		proofName = '';
		proofSize = 0;
		proofState = 'idle';
		proofError = '';
	}
</script>

<div id="deposit-wizard" class="mt-6">
	<div class="overflow-hidden rounded-2xl border border-line bg-cream-50 shadow-card">
		<div class="border-b border-line bg-cream-100/60 px-5 py-4 sm:px-7">
			<ol class="flex items-center gap-3" aria-label="Deposit steps">
				<li class="flex items-center gap-2" aria-current={step === 1 ? 'step' : undefined}>
					<span
						class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold {step ===
						1
							? 'bg-navy-900 text-gold-500'
							: 'bg-sage-100 text-sage-700'}"
					>
						{#if step > 1}
							<Icon name="check" size={13} />
						{:else}
							1
						{/if}
					</span>
					<span class="text-xs font-semibold text-navy-900">Amount</span>
				</li>
				<li class="h-px flex-1 bg-line"></li>
				<li class="flex items-center gap-2" aria-current={step === 2 ? 'step' : undefined}>
					<span
						class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold {step ===
						2
							? 'bg-navy-900 text-gold-500'
							: 'bg-cream-200 text-muted'}"
					>
						2
					</span>
					<span class="text-xs font-semibold {step === 2 ? 'text-navy-900' : 'text-muted'}">
						Payment
					</span>
				</li>
			</ol>
		</div>

		{#if step === 1}
			<div class="p-5 sm:p-7">
				<div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
					<div>
						<h2 class="text-xl text-navy-900">Choose a deposit method</h2>
						<p class="mt-1 max-w-lg text-sm leading-6 text-muted">
							Every deposit is reviewed by a BMU banker before it is added to your balance.
						</p>
					</div>
					<div class="shrink-0 rounded-lg border border-line bg-cream-100 px-3.5 py-2.5">
						<p class="text-[0.6rem] font-semibold tracking-[0.14em] text-muted uppercase">
							Available balance
						</p>
						<p class="mt-0.5 text-sm font-semibold text-navy-900">
							{formatCents(summary.available_cents)}
						</p>
					</div>
				</div>

				<div class="mt-5 grid gap-3 sm:grid-cols-3">
					{#each depositMethods as option (option.id)}
						<button
							type="button"
							class="cursor-pointer rounded-xl border p-4 text-left transition {method === option.id
								? 'border-gold-500 bg-gold-100/30 ring-1 ring-gold-500'
								: 'border-line bg-cream-50 hover:-translate-y-0.5 hover:border-gold-500/50'}"
							aria-pressed={method === option.id}
							onclick={() => chooseMethod(option.id)}
						>
							<div class="flex items-start justify-between gap-2">
								<MethodBadge method={option.id} size="md" />
								{#if method === option.id}
									<span
										class="flex h-5 w-5 items-center justify-center rounded-full bg-gold-500 text-navy-950"
									>
										<Icon name="check" size={12} />
									</span>
								{/if}
							</div>
							<p class="mt-3 text-sm font-semibold text-navy-900">{option.label}</p>
							<p
								class="mt-0.5 text-[0.62rem] font-semibold tracking-[0.08em] text-gold-700 uppercase"
							>
								{option.summary}
							</p>
							<p class="mt-1 text-xs leading-5 text-muted">{option.detail}</p>
						</button>
					{/each}
				</div>

				<div class="mt-7">
					<FormField
						label="Deposit amount"
						for="deposit-amount"
						required
						error={amountError}
						hint={`Minimum $10.00, maximum ${formatCents(limits.maxCents)} per deposit.`}
					>
						<div class="relative">
							<span
								class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-serif text-2xl text-muted"
							>
								$
							</span>
							<input
								id="deposit-amount"
								name="amount"
								type="text"
								inputmode="decimal"
								bind:value={amount}
								oninput={() => (amountError = '')}
								onkeydown={(event) => {
									if (event.key === 'Enter') {
										event.preventDefault();
										goToPayment();
									}
								}}
								class="{controlClass} py-4 pr-4 pl-10 font-serif text-2xl"
								placeholder="0.00"
								autocomplete="off"
								aria-invalid={amountError ? 'true' : undefined}
								aria-describedby={amountError ? 'deposit-amount-error' : 'deposit-amount-hint'}
							/>
						</div>
					</FormField>

					<div class="mt-3 flex flex-wrap gap-2">
						{#each quickAmounts as quick (quick)}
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
					</div>

					<div
						class="mt-4 flex flex-col gap-2 rounded-lg border border-line bg-cream-100/70 px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between"
					>
						<span>
							Daily limit remaining:
							<strong class="text-navy-900">{formatCents(remainingCents)}</strong>
							of {formatCents(limits.dailyCents)}
						</span>
						<span>Pending deposits count toward the limit.</span>
					</div>
				</div>

				<div
					class="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between"
				>
					<p class="text-xs text-muted">
						Depositing to {profile?.account_type ?? 'Checking Account'} ••••{accountNumber.slice(
							-4
						)}
					</p>
					<Button
						type="button"
						variant="primary"
						size="lg"
						onclick={goToPayment}
						disabled={preparing}
					>
						{#if preparing}
							<span
								class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
							></span>
							Preparing payment...
						{:else}
							Continue to Payment
							<Icon name="arrow-right" size={17} />
						{/if}
					</Button>
				</div>
			</div>
		{:else}
			<form
				method="POST"
				use:enhance={() => {
					submitting = true;

					return async ({ result, update }) => {
						if (result.type === 'success') {
							await new Promise((resolve) => setTimeout(resolve, 1000));
							const deposit = (result.data as { deposit: LedgerTransaction }).deposit;
							submitting = false;
							onreceipt(deposit);
							await invalidateAll();
						} else {
							submitting = false;
							await update();
						}
					};
				}}
				class="p-5 sm:p-7"
			>
				<input type="hidden" name="method" value={method} />
				<input type="hidden" name="amount" value={amount} />
				<input
					type="hidden"
					name="network"
					value={method === 'usdt' ? 'trc20' : method === 'bitcoin' ? 'bitcoin' : ''}
				/>
				<input type="hidden" name="proofPath" value={proofPath} />
				<input type="hidden" name="proofName" value={proofName} />

				<div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
					<div>
						<h2 class="text-xl text-navy-900">Complete your payment</h2>
						<p class="mt-1 text-sm leading-6 text-muted">
							{#if method === 'bank_transfer'}
								Send the transfer first, then upload your receipt.
							{:else}
								Send the crypto first, then upload your confirmation.
							{/if}
						</p>
					</div>
					<button
						type="button"
						class="cursor-pointer self-start text-sm font-semibold text-gold-700 transition hover:text-navy-900 sm:self-auto"
						onclick={goBack}
					>
						Change amount
					</button>
				</div>

				<div class="mt-5">
					<DepositSummary
						{method}
						amountCents={amountCents ?? 0}
						accountType={profile?.account_type ?? 'Checking Account'}
						{accountNumber}
						{cryptoAmount}
						asset={wallet?.asset ?? null}
					/>
				</div>

				<div class="mt-5 overflow-hidden rounded-2xl border border-line bg-cream-50 shadow-card">
					<div class="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
						<div class="min-w-0 p-5 sm:p-7 lg:border-r lg:border-line">
							{#if method === 'bank_transfer'}
								<BankTransferDetails
									bankName={bank.bankName}
									accountHolder={bank.accountHolder}
									routingNumber={bank.routingNumber}
									accountNumber={bank.accountNumber}
									amountCents={amountCents ?? 0}
									memo={bank.memo}
									instructions={bank.instructions}
								/>
							{:else if wallet}
								<CryptoDetails {wallet} amountCents={amountCents ?? 0} {cryptoAmount} />
							{/if}
						</div>

						<div class="min-w-0 border-t border-line bg-cream-100/50 p-5 sm:p-7 lg:border-t-0">
							<div class="flex items-start justify-between gap-3">
								<div>
									<h3 class="text-lg text-navy-900">Payment proof</h3>
									<p class="mt-1 text-sm leading-6 text-muted">
										Upload a receipt, screenshot, or PDF. A banker reviews it before the deposit is
										approved.
									</p>
								</div>
								<span
									class="shrink-0 rounded-full bg-gold-100 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.08em] text-gold-700 uppercase"
								>
									Required
								</span>
							</div>

							<ProofUpload
								status={proofState}
								fileName={proofName}
								fileSize={proofSize}
								error={proofError}
								onfile={handleProofFile}
								onremove={removeProof}
							/>

							{#if page.form?.message}
								<div
									class="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
									role="alert"
								>
									{page.form.message}
								</div>
							{/if}

							<label
								class="mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-cream-50 px-4 py-3 text-xs leading-5 text-navy-800"
							>
								<input
									type="checkbox"
									name="confirmed"
									bind:checked={confirmed}
									value="on"
									class="mt-0.5 h-4 w-4 shrink-0 rounded border-line text-gold-600 focus:ring-gold-500/30"
									required
								/>
								<span>
									I have sent {formatCents(amountCents ?? 0)} using {depositMethodLabel(method)}.
								</span>
							</label>

							<Button
								type="submit"
								variant="gold"
								size="lg"
								class="mt-4 w-full"
								disabled={submitting || proofState !== 'uploaded' || !confirmed}
							>
								{#if submitting}
									<span
										class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
									></span>
									Submitting deposit...
								{:else}
									Submit Deposit for Review
								{/if}
							</Button>

							{#if submitting}
								<p class="mt-3 text-center text-[0.68rem] leading-5 text-gold-700">
									Processing your deposit. Please keep this page open.
								</p>
							{:else}
								<p class="mt-3 text-center text-[0.68rem] leading-5 text-muted">
									Your deposit stays pending until a BMU banker approves it. Pending deposits do not
									affect your available balance.
								</p>
							{/if}
						</div>
					</div>
				</div>
			</form>
		{/if}
	</div>
</div>
