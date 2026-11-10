<script lang="ts">
	import { toast } from 'svelte-sonner';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { DepositWallet } from '#lib/types';
	import { copyText } from '#lib/utils/clipboard';
	import { formatCents, formatCryptoAmount } from '#lib/utils/format';

	interface Props {
		wallet: DepositWallet;
		amountCents: number;
		cryptoAmount: number;
	}

	let { wallet, amountCents, cryptoAmount }: Props = $props();

	const rateLabel = $derived(`1 ${wallet.asset} = ${formatCents(wallet.rateCents)}`);

	async function copyAddress() {
		const copied = await copyText(wallet.address);

		toast.custom(BmuToast, {
			componentProps: {
				title: copied ? 'Deposit address copied.' : 'Could not copy the address.',
				description: copied ? wallet.address : 'Select the address and copy it manually.'
			},
			duration: 3200
		});
	}
</script>

<section>
	<div class="flex items-start justify-between gap-3">
		<div>
			<h3 class="text-lg text-navy-900">Send {wallet.asset === 'BTC' ? 'Bitcoin' : 'USDT'}</h3>
			<p class="mt-1 text-sm leading-6 text-muted">
				Use the address below and the {wallet.network} network.
			</p>
		</div>
		<span
			class="shrink-0 rounded-full bg-cream-100 px-2.5 py-1 text-[0.62rem] font-semibold tracking-[0.1em] text-navy-800 uppercase"
		>
			{wallet.network}
		</span>
	</div>

	<div class="mt-5">
		<p class="text-[0.62rem] font-semibold tracking-[0.14em] text-muted uppercase">
			Deposit address
		</p>
		<div class="mt-2 flex items-center gap-2 rounded-lg border border-line bg-cream-100/70 p-3">
			<code class="min-w-0 flex-1 font-mono text-xs leading-5 break-all text-navy-900">
				{wallet.address}
			</code>
			<button
				type="button"
				class="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-cream-200 hover:text-navy-900"
				aria-label="Copy deposit address"
				onclick={copyAddress}
			>
				<Icon name="copy" size={14} />
			</button>
		</div>
	</div>

	<div class="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
		<div class="min-w-0">
			<p class="text-sm text-navy-900">
				You send <strong>{formatCryptoAmount(cryptoAmount, wallet.asset)}</strong>
			</p>
			<p class="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
				<span>Estimated at {rateLabel}.</span>
				{#if wallet.rateSource === 'live'}
					<span
						class="rounded-full bg-sage-100 px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.06em] text-sage-700 uppercase"
					>
						Live rate
					</span>
				{:else}
					<span
						class="rounded-full bg-cream-200 px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.06em] text-muted uppercase"
					>
						Fixed rate
					</span>
				{/if}
			</p>
			<p class="mt-3 font-serif text-2xl text-navy-900">{formatCents(amountCents)}</p>
		</div>

		{#if wallet.qr}
			<div class="mx-auto shrink-0 rounded-xl border border-line bg-cream-50 p-2.5 sm:mx-0">
				<img
					src={wallet.qr}
					alt={`${wallet.asset} ${wallet.network} deposit address QR code`}
					width="160"
					height="160"
					class="h-40 w-40"
				/>
			</div>
		{/if}
	</div>

	<div class="mt-5">
		<div
			class="flex items-start gap-2 rounded-lg border border-line bg-cream-100/70 px-3.5 py-3 text-xs leading-5 text-muted"
		>
			<Icon name="shield-check" size={16} class="mt-0.5 shrink-0 text-gold-600" />
			<span>
				Send only {wallet.asset} on the {wallet.network} network. Sending another asset or network can
				result in lost funds.
			</span>
		</div>
	</div>
</section>
