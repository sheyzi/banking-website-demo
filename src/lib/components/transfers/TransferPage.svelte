<script lang="ts">
	import { resolve } from '$app/paths';
	import { tick, untrack } from 'svelte';
	import BeneficiaryQuickList from './BeneficiaryQuickList.svelte';
	import InternationalMethods from './InternationalMethods.svelte';
	import KycRequiredModal from './KycRequiredModal.svelte';
	import KycRequiredPanel from './KycRequiredPanel.svelte';
	import TransferForm from './TransferForm.svelte';
	import TransferPreview from './TransferPreview.svelte';
	import TransferReceipt from './TransferReceipt.svelte';
	import TransferSummary from './TransferSummary.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { transferLimits } from '#lib/data/transfers';
	import type {
		AccountSummary,
		Beneficiary,
		BeneficiaryScope,
		KycSummary,
		LedgerTransaction,
		TransferDraft
	} from '#lib/types';
	import { transferFeeCents } from '#lib/utils/transfers';

	interface Props {
		scope: BeneficiaryScope;
		kyc: KycSummary;
		summary: AccountSummary;
		beneficiaries: Beneficiary[];
		selectedBeneficiary: Beneficiary | null;
		remainingDailyCents: number;
	}

	let { scope, kyc, summary, beneficiaries, selectedBeneficiary, remainingDailyCents }: Props =
		$props();

	let selected = $state<Beneficiary | null>(untrack(() => selectedBeneficiary));
	let preview = $state<TransferDraft | null>(null);
	let receipt = $state<LedgerTransaction | null>(null);
	let formKey = $state(0);
	let showKycModal = $state(untrack(() => kyc.status !== 'approved'));

	const isLocal = $derived(scope === 'local');
	const kycApproved = $derived(kyc.status === 'approved');
	const feeCents = $derived(transferFeeCents(scope));

	async function handleSelect(beneficiary: Beneficiary) {
		selected = beneficiary;
		preview = null;
		receipt = null;
		formKey += 1;
		await tick();
		document
			.getElementById('transfer-form')
			?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	async function handleAddNew() {
		selected = null;
		preview = null;
		receipt = null;
		formKey += 1;
		await tick();
		document
			.getElementById('transfer-form')
			?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		document.getElementById('beneficiary-name')?.focus();
	}

	function handlePreview(draft: TransferDraft) {
		preview = draft;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	async function handleEdit() {
		preview = null;
		await tick();
		document
			.getElementById('transfer-form')
			?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	function handleSuccess(transfer: LedgerTransaction) {
		receipt = transfer;
		preview = null;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	async function handleReset() {
		receipt = null;
		preview = null;
		selected = null;
		formKey += 1;
		await tick();
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function handleDeleted(id: string) {
		if (selected?.id === id) {
			selected = null;
			formKey += 1;
		}
	}
</script>

<Seo
	title={isLocal ? 'Local Transfer | BMU Bank' : 'International Transfer | BMU Bank'}
	description={isLocal
		? 'Send money to another U.S. bank account.'
		: 'Send an international SWIFT wire with BMU.'}
	noindex
/>

<div class="mx-auto w-full max-w-4xl">
	<a
		href={resolve('dashboard/transfers')}
		class="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition hover:text-gold-700"
	>
		<Icon name="arrow-left" size={16} />
		Back to Transfers
	</a>

	<div class="mt-4 flex items-start gap-3">
		<span
			class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-500"
		>
			<Icon name={isLocal ? 'send' : 'globe'} size={20} />
		</span>
		<div>
			<h1 class="text-3xl text-navy-900 sm:text-4xl">
				{isLocal ? 'Local Transfer' : 'International Transfer'}
			</h1>
			<p class="mt-2 max-w-2xl text-sm leading-6 text-muted">
				{isLocal
					? 'Send money to another U.S. bank account. The amount is held until a banker approves the transfer.'
					: 'Send a SWIFT wire to a bank abroad. The amount and wire fee are held until a banker approves the transfer.'}
			</p>
		</div>
	</div>

	<div class="mt-5">
		<TransferSummary
			{scope}
			availableCents={summary.available_cents}
			{remainingDailyCents}
			dailyCents={transferLimits.dailyCents}
			{feeCents}
		/>
	</div>

	{#if kycApproved}
		{#if !isLocal && !preview && !receipt}
			<InternationalMethods />
		{/if}

		{#if !preview && !receipt}
			<BeneficiaryQuickList
				{scope}
				{beneficiaries}
				selectedId={selected?.id ?? null}
				onselect={handleSelect}
				onadd={handleAddNew}
				ondeleted={handleDeleted}
			/>
		{/if}

		<div class:hidden={preview !== null || receipt !== null}>
			{#key formKey}
				<TransferForm
					{scope}
					{summary}
					{remainingDailyCents}
					selectedBeneficiary={selected}
					onpreview={handlePreview}
				/>
			{/key}
		</div>

		{#if preview}
			<TransferPreview
				draft={preview}
				availableCents={summary.available_cents}
				onedit={handleEdit}
				onsuccess={handleSuccess}
			/>
		{/if}

		{#if receipt}
			<TransferReceipt transfer={receipt} onreset={handleReset} />
		{/if}
	{:else}
		<KycRequiredPanel {kyc} />
	{/if}

	{#if !kycApproved && showKycModal}
		<KycRequiredModal {kyc} onclose={() => (showKycModal = false)} />
	{/if}

	<section class="mt-5 rounded-card border border-line bg-cream-100 p-5">
		<div class="flex items-start gap-3">
			<span
				class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
			>
				<Icon name="shield-check" size={19} />
			</span>
			<div>
				<h2 class="text-sm font-semibold text-navy-900">Bank-level security</h2>
				<p class="mt-1 text-xs leading-5 text-muted">
					Transfers are protected with 256-bit SSL encryption, a six-digit transaction PIN, and 24/7
					monitoring. Never share your PIN with anyone.
				</p>
				<div class="mt-3 flex flex-wrap gap-3 text-[0.68rem] text-muted">
					<span class="flex items-center gap-1.5">
						<Icon name="lock" size={12} class="text-sage-700" />
						SSL encrypted
					</span>
					<span class="flex items-center gap-1.5">
						<Icon name="shield-check" size={12} class="text-sage-700" />
						PIN protected
					</span>
					<span class="flex items-center gap-1.5">
						<Icon name="clock" size={12} class="text-sage-700" />
						24/7 monitoring
					</span>
				</div>
			</div>
		</div>
	</section>
</div>
