<script lang="ts">
	import { resolve } from '$app/paths';
	import DepositReceipt from '#lib/components/deposit/DepositReceipt.svelte';
	import DepositWizard from '#lib/components/deposit/DepositWizard.svelte';
	import RecentDeposits from '#lib/components/deposit/RecentDeposits.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { LedgerTransaction } from '#lib/types';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let receipt = $state<LedgerTransaction | null>(null);

	function showReceipt(deposit: LedgerTransaction) {
		receipt = deposit;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}
</script>

<Seo
	title="Deposit | BMU Bank"
	description="Add money to your BMU account by bank transfer, USDT, or Bitcoin."
	noindex
/>

<div class="mx-auto w-full max-w-4xl">
	<a
		href={resolve('dashboard')}
		class="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition hover:text-gold-700"
	>
		<Icon name="arrow-left" size={16} />
		Back to Dashboard
	</a>

	<div class="mt-4">
		<h1 class="text-3xl text-navy-900 sm:text-4xl">Fund Your Account</h1>
		<p class="mt-2 max-w-2xl text-sm leading-6 text-muted">
			Add money to your BMU checking account. Every deposit is reviewed by a banker before the funds
			become available.
		</p>
	</div>

	{#if data.user}
		{#if receipt}
			<DepositReceipt deposit={receipt} onreset={() => (receipt = null)} />
		{:else}
			<DepositWizard
				userId={data.user.id}
				profile={data.profile}
				summary={data.summary}
				remainingCents={data.remainingCents}
				limits={data.limits}
				bank={data.bank}
				wallets={data.wallets}
				onreceipt={showReceipt}
			/>
		{/if}
	{/if}

	<RecentDeposits deposits={data.recentDeposits} />

	<div class="mt-6 flex items-start gap-3 rounded-card border border-line bg-cream-100 p-5">
		<span
			class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
		>
			<Icon name="shield-check" size={19} />
		</span>
		<div>
			<h2 class="text-sm font-semibold text-navy-900">Your deposit is secure</h2>
			<p class="mt-1 text-xs leading-5 text-muted">
				Payment proofs are stored privately and reviewed before funds are released.
			</p>
		</div>
	</div>
</div>
