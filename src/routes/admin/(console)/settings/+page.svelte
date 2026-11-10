<script lang="ts">
	import { page } from '$app/state';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { formatCents, formatDateTime } from '#lib/utils/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const settings = $derived(data.settings);
	const rates = $derived(data.rates);
	const qrWallets = $derived([
		{
			kind: 'usdt' as const,
			label: 'USDT',
			qr: data.qr.usdt,
			custom: Boolean(settings.usdt_qr_path)
		},
		{
			kind: 'bitcoin' as const,
			label: 'Bitcoin',
			qr: data.qr.bitcoin,
			custom: Boolean(settings.bitcoin_qr_path)
		}
	]);

	function rateValue(cents: number) {
		return (cents / 100).toFixed(2);
	}
</script>

<Seo
	title="Deposit Settings | BMU Admin"
	description="Manage the bank details and crypto wallets shown on the member deposit page."
	noindex
/>

<div class="mx-auto w-full max-w-6xl">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-2xl text-navy-900 sm:text-3xl">Deposit settings</h1>
			<p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
				Change the receiving bank details, crypto wallet addresses, and rate source shown to members
				on the deposit page. Changes apply immediately.
			</p>
		</div>
		<span
			class="inline-flex w-fit items-center gap-1.5 rounded-full bg-cream-100 px-3 py-1.5 text-[0.65rem] font-semibold text-muted"
		>
			<Icon name="clock" size={13} class="text-gold-600" />
			Saved {formatDateTime(settings.updated_at)}
		</span>
	</div>

	{#if page.form?.message}
		<div
			class="mt-4 flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm {page.form.success
				? 'border-sage-500/30 bg-sage-100/70 text-sage-700'
				: 'border-red-200 bg-red-50 text-red-800'}"
			role="status"
		>
			<Icon
				name={page.form.success ? 'check-circle' : 'alert-triangle'}
				size={17}
				class="mt-0.5 shrink-0"
			/>
			<p>{page.form.message}</p>
		</div>
	{/if}

	<section
		class="mt-5 rounded-card border p-4 shadow-card sm:p-5 {rates.liveAvailable
			? 'border-sage-500/30 bg-sage-100/50'
			: rates.liveRequested
				? 'border-gold-500/40 bg-gold-100/50'
				: 'border-line bg-cream-50'}"
	>
		<div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
			<div class="flex items-start gap-3">
				<span
					class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg {rates.liveAvailable
						? 'bg-sage-500/15 text-sage-700'
						: 'bg-gold-500/15 text-gold-700'}"
				>
					<Icon name={rates.liveAvailable ? 'trending-up' : 'clock'} size={19} />
				</span>
				<div>
					<p class="text-sm font-semibold text-navy-900">
						{rates.liveAvailable
							? 'Live market rates are active'
							: rates.liveRequested
								? 'Live rates are temporarily unavailable'
								: 'Fixed rates are active'}
					</p>
					<p class="mt-0.5 text-xs leading-5 text-muted">
						{rates.liveAvailable
							? 'Crypto amounts use the latest USD price, cached for one minute. The fallback rates below are used only if the provider is unavailable.'
							: rates.liveRequested
								? 'Members currently see the saved fallback rates. Refresh the live rates or turn live pricing off.'
								: 'Members see the fallback rates below. Turn on live pricing to follow the market.'}
					</p>
				</div>
			</div>

			{#if settings.use_live_rates}
				<form method="POST" action="?/refreshRates" class="shrink-0">
					<button
						type="submit"
						class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-navy-900/20 px-3.5 py-2 text-xs font-semibold text-navy-900 transition hover:border-navy-900/45 hover:bg-cream-50"
					>
						<Icon name="refresh-cw" size={13} />
						Refresh live rates
					</button>
				</form>
			{/if}
		</div>

		<div class="mt-4 grid gap-3 sm:grid-cols-2">
			<div class="rounded-xl border border-line bg-cream-50 p-3.5">
				<div class="flex items-center justify-between gap-2">
					<p class="text-[0.6rem] font-semibold tracking-[0.1em] text-muted uppercase">USDT</p>
					<span
						class="rounded-full px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.06em] uppercase {rates
							.usdt.source === 'live'
							? 'bg-sage-100 text-sage-700'
							: 'bg-cream-200 text-muted'}"
					>
						{rates.usdt.source === 'live' ? 'Live' : 'Fallback'}
					</span>
				</div>
				<p class="mt-2 font-serif text-xl text-navy-900">{formatCents(rates.usdt.rateCents)}</p>
				<p class="mt-0.5 text-[0.68rem] text-muted">
					{rates.usdt.updatedAt
						? `Updated ${formatDateTime(rates.usdt.updatedAt)}`
						: 'Using the saved fallback rate'}
				</p>
			</div>
			<div class="rounded-xl border border-line bg-cream-50 p-3.5">
				<div class="flex items-center justify-between gap-2">
					<p class="text-[0.6rem] font-semibold tracking-[0.1em] text-muted uppercase">Bitcoin</p>
					<span
						class="rounded-full px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.06em] uppercase {rates
							.bitcoin.source === 'live'
							? 'bg-sage-100 text-sage-700'
							: 'bg-cream-200 text-muted'}"
					>
						{rates.bitcoin.source === 'live' ? 'Live' : 'Fallback'}
					</span>
				</div>
				<p class="mt-2 font-serif text-xl text-navy-900">
					{formatCents(rates.bitcoin.rateCents)}
				</p>
				<p class="mt-0.5 text-[0.68rem] text-muted">
					{rates.bitcoin.updatedAt
						? `Updated ${formatDateTime(rates.bitcoin.updatedAt)}`
						: 'Using the saved fallback rate'}
				</p>
			</div>
		</div>
	</section>

	<form method="POST" action="?/save" class="mt-4 space-y-4">
		<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<div>
					<h2 class="text-lg text-navy-900">Bank transfer details</h2>
					<p class="mt-0.5 text-xs text-muted">
						Shown to members who choose Bank Transfer on the deposit page.
					</p>
				</div>
				<Icon name="landmark" size={18} class="text-gold-600" />
			</div>

			<div class="mt-4 grid gap-4 sm:grid-cols-2">
				<FormField label="Bank name" for="deposit-bank-name" required>
					<input
						id="deposit-bank-name"
						name="bankName"
						type="text"
						value={settings.bank_name}
						class={controlClass}
						maxlength="120"
						required
					/>
				</FormField>
				<FormField
					label="Account holder"
					for="deposit-account-holder"
					hint="Leave blank to use each member's own name."
				>
					<input
						id="deposit-account-holder"
						name="accountHolder"
						type="text"
						value={settings.account_holder ?? ''}
						class={controlClass}
						maxlength="120"
						placeholder="Member's name"
					/>
				</FormField>
				<FormField label="Routing number" for="deposit-routing-number" required>
					<input
						id="deposit-routing-number"
						name="routingNumber"
						type="text"
						inputmode="numeric"
						value={settings.routing_number}
						class="{controlClass} font-mono"
						pattern={'[0-9]{9}'}
						maxlength="9"
						required
					/>
				</FormField>
				<FormField
					label="Shared account number"
					for="deposit-account-number"
					hint="Leave blank to use each member's own BMU account number."
				>
					<input
						id="deposit-account-number"
						name="accountNumber"
						type="text"
						inputmode="numeric"
						value={settings.account_number ?? ''}
						class="{controlClass} font-mono"
						pattern={'[0-9]{4,17}'}
						placeholder="Member's BMU account number"
					/>
				</FormField>
				<div class="sm:col-span-2">
					<FormField label="Transfer instructions" for="deposit-instructions" required>
						<textarea
							id="deposit-instructions"
							name="bankInstructions"
							rows="3"
							value={settings.bank_instructions}
							class="{controlClass} resize-y"
							maxlength="500"
							required></textarea>
					</FormField>
				</div>
			</div>
		</section>

		<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<div>
					<h2 class="text-lg text-navy-900">Crypto wallets and rates</h2>
					<p class="mt-0.5 text-xs text-muted">
						Addresses and networks shown to members, plus the fallback rates used when live pricing
						is unavailable.
					</p>
				</div>
				<Icon name="wallet" size={18} class="text-gold-600" />
			</div>

			<label
				class="mt-4 flex items-start gap-3 rounded-xl border border-line bg-cream-100/60 p-3.5"
			>
				<input
					type="checkbox"
					name="useLiveRates"
					checked={settings.use_live_rates}
					class="mt-0.5 h-4 w-4 rounded border-line text-navy-900 focus:ring-navy-700/20"
				/>
				<span>
					<span class="block text-sm font-semibold text-navy-900">Use live market rates</span>
					<span class="mt-0.5 block text-xs leading-5 text-muted">
						Get USDT and Bitcoin USD prices from CoinGecko, cached for one minute. Saved fallback
						rates are used automatically if the provider cannot be reached.
					</span>
				</span>
			</label>

			<div class="mt-4 grid gap-4 lg:grid-cols-2">
				<div class="rounded-xl border border-line bg-cream-100/40 p-4">
					<div class="flex items-center justify-between gap-2">
						<h3 class="text-sm font-semibold text-navy-900">USDT wallet</h3>
						<span
							class="rounded-full bg-gold-100 px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.06em] text-gold-700 uppercase"
						>
							USDT
						</span>
					</div>
					<div class="mt-3 space-y-4">
						<FormField label="Wallet address" for="deposit-usdt-address" required>
							<input
								id="deposit-usdt-address"
								name="usdtAddress"
								type="text"
								value={settings.usdt_address}
								class="{controlClass} font-mono text-xs"
								maxlength="200"
								required
							/>
						</FormField>
						<div class="grid gap-4 sm:grid-cols-2">
							<FormField label="Network label" for="deposit-usdt-network" required>
								<input
									id="deposit-usdt-network"
									name="usdtNetwork"
									type="text"
									value={settings.usdt_network}
									class={controlClass}
									maxlength="40"
									required
								/>
							</FormField>
							<FormField label="Fallback rate (USD)" for="deposit-usdt-rate" required>
								<input
									id="deposit-usdt-rate"
									name="usdtRate"
									type="number"
									value={rateValue(settings.usdt_rate_cents)}
									class={controlClass}
									min="0.01"
									step="0.01"
									required
								/>
							</FormField>
						</div>
					</div>
				</div>

				<div class="rounded-xl border border-line bg-cream-100/40 p-4">
					<div class="flex items-center justify-between gap-2">
						<h3 class="text-sm font-semibold text-navy-900">Bitcoin wallet</h3>
						<span
							class="rounded-full bg-gold-100 px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.06em] text-gold-700 uppercase"
						>
							BTC
						</span>
					</div>
					<div class="mt-3 space-y-4">
						<FormField label="Wallet address" for="deposit-bitcoin-address" required>
							<input
								id="deposit-bitcoin-address"
								name="bitcoinAddress"
								type="text"
								value={settings.bitcoin_address}
								class="{controlClass} font-mono text-xs"
								maxlength="200"
								required
							/>
						</FormField>
						<div class="grid gap-4 sm:grid-cols-2">
							<FormField label="Network label" for="deposit-bitcoin-network" required>
								<input
									id="deposit-bitcoin-network"
									name="bitcoinNetwork"
									type="text"
									value={settings.bitcoin_network}
									class={controlClass}
									maxlength="40"
									required
								/>
							</FormField>
							<FormField label="Fallback rate (USD)" for="deposit-bitcoin-rate" required>
								<input
									id="deposit-bitcoin-rate"
									name="bitcoinRate"
									type="number"
									value={rateValue(settings.bitcoin_rate_cents)}
									class={controlClass}
									min="0.01"
									step="0.01"
									required
								/>
							</FormField>
						</div>
					</div>
				</div>
			</div>
		</section>

		<div
			class="flex flex-col gap-3 rounded-card border border-line bg-cream-100/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
		>
			<p class="max-w-2xl text-xs leading-5 text-muted">
				Saving updates the member deposit pages immediately. Existing pending deposits keep the rate
				and network recorded when they were submitted.
			</p>
			<Button type="submit" variant="primary" size="md">Save Deposit Settings</Button>
		</div>
	</form>

	<section class="mt-4 rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
		<div class="flex items-center justify-between gap-3">
			<div>
				<h2 class="text-lg text-navy-900">Deposit QR codes</h2>
				<p class="mt-0.5 text-xs text-muted">
					Upload a custom QR code for each wallet, or let BMU generate one from the wallet address.
					A custom QR replaces the generated code until it is removed.
				</p>
			</div>
			<Icon name="upload" size={18} class="text-gold-600" />
		</div>

		<div class="mt-4 grid gap-4 lg:grid-cols-2">
			{#each qrWallets as wallet (wallet.kind)}
				<div class="rounded-xl border border-line bg-cream-100/40 p-4">
					<div class="flex items-start justify-between gap-3">
						<div>
							<h3 class="text-sm font-semibold text-navy-900">{wallet.label} QR</h3>
							<p class="mt-0.5 text-[0.68rem] text-muted">
								{wallet.custom
									? 'Using a custom uploaded QR code.'
									: 'Generated automatically from the wallet address.'}
							</p>
						</div>
						<span
							class="shrink-0 rounded-full px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.06em] uppercase {wallet.custom
								? 'bg-sage-100 text-sage-700'
								: 'bg-cream-200 text-muted'}"
						>
							{wallet.custom ? 'Custom' : 'Auto'}
						</span>
					</div>

					<div class="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
						{#if wallet.qr}
							<div class="shrink-0 rounded-xl border border-line bg-cream-50 p-2">
								<img
									src={wallet.qr}
									alt={`${wallet.label} deposit QR code`}
									width="128"
									height="128"
									class="h-32 w-32"
								/>
							</div>
						{:else}
							<div
								class="flex h-32 w-32 shrink-0 items-center justify-center rounded-xl border border-dashed border-line bg-cream-50 text-muted"
							>
								<Icon name="file-text" size={22} />
							</div>
						{/if}

						<div class="min-w-0 flex-1 space-y-3">
							<form
								method="POST"
								action="?/uploadQr"
								enctype="multipart/form-data"
								class="space-y-2"
							>
								<input type="hidden" name="kind" value={wallet.kind} />
								<label
									for={`${wallet.kind}-qr-file`}
									class="block text-xs font-semibold text-navy-900"
								>
									{wallet.custom ? 'Replace QR image' : 'Upload QR image'}
								</label>
								<input
									id={`${wallet.kind}-qr-file`}
									name="qr"
									type="file"
									accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
									class="block w-full cursor-pointer text-xs text-muted file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-navy-900 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-cream-50"
									required
								/>
								<p class="text-[0.62rem] text-muted">PNG, JPG, or WebP up to 2 MB.</p>
								<Button type="submit" variant="outline-dark" size="sm">
									<Icon name="upload" size={13} />
									{wallet.custom ? 'Replace QR' : 'Upload QR'}
								</Button>
							</form>

							{#if wallet.custom}
								<form
									method="POST"
									action="?/removeQr"
									class="border-t border-line pt-3"
									onsubmit={(event) => {
										if (!window.confirm('Remove this custom QR code and use the generated one?')) {
											event.preventDefault();
										}
									}}
								>
									<input type="hidden" name="kind" value={wallet.kind} />
									<button
										type="submit"
										class="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-red-700 transition hover:text-red-800"
									>
										<Icon name="trash-2" size={13} />
										Remove custom QR
									</button>
								</form>
							{/if}
						</div>
					</div>
				</div>
			{/each}
		</div>
	</section>
</div>
