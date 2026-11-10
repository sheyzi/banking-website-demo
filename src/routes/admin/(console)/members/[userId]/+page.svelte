<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AdminLedgerModal from '#lib/components/admin/AdminLedgerModal.svelte';
	import AdminMemberSnapshot from '#lib/components/admin/AdminMemberSnapshot.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { kycStatusLabel, kycStatusTone } from '#lib/utils/admin';
	import { formatCents, formatDateTime, formatLongDate } from '#lib/utils/format';
	import { transactionIcon, transactionTypeLabel } from '#lib/utils/transactions';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const profile = $derived(data.profile);
	const displayName = $derived(profile?.full_name ?? 'BMU member');
	const initials = $derived(
		displayName
			.split(' ')
			.filter(Boolean)
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
			.toUpperCase()
	);
	const currentAvailable = $derived(data.summary?.available_cents ?? 0);
	let ledgerAction = $state<'transaction' | 'balance' | null>(null);

	function confirmAction(message: string) {
		return (event: SubmitEvent) => {
			if (!window.confirm(message)) event.preventDefault();
		};
	}

	function formatJoined(value: string) {
		return new Intl.DateTimeFormat('en-US', {
			month: 'long',
			day: 'numeric',
			year: 'numeric'
		}).format(new Date(value));
	}
</script>

<Seo title={`${displayName} | BMU Admin`} description="Manage a BMU member account." noindex />

<div class="mx-auto w-full max-w-7xl">
	<a
		href={resolve('admin/members')}
		class="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition hover:text-gold-700"
	>
		<Icon name="arrow-left" size={16} />
		Back to members
	</a>

	<div class="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
		<div class="flex items-start gap-3">
			<span
				class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-sm font-semibold text-gold-500"
			>
				{initials}
			</span>
			<div>
				<div class="flex flex-wrap items-center gap-2">
					<h1 class="text-2xl text-navy-900 sm:text-3xl">{displayName}</h1>
					<span
						class="rounded-full px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.06em] uppercase {profile?.role ===
						'admin'
							? 'bg-gold-100 text-gold-700'
							: 'bg-cream-100 text-muted'}"
					>
						{profile?.role === 'admin' ? 'Administrator' : 'Member'}
					</span>
					{#if data.kyc}
						<span
							class="rounded-full px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.06em] uppercase {kycStatusTone(
								data.kyc.status
							)}"
						>
							{kycStatusLabel(data.kyc.status)}
						</span>
					{:else}
						<span
							class="rounded-full bg-cream-100 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.06em] text-muted uppercase"
						>
							KYC not started
						</span>
					{/if}
				</div>
				<p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
					<span>{data.email ?? 'Email not available'}</span>
					{#if profile?.account_number}
						<span aria-hidden="true">·</span>
						<span class="font-mono">Account {profile.account_number}</span>
					{/if}
					<span aria-hidden="true">·</span>
					<span>{data.beneficiaryCount} saved beneficiaries</span>
					{#if profile}
						<span aria-hidden="true">·</span>
						<span>Joined {formatJoined(profile.created_at)}</span>
					{/if}
				</p>
			</div>
		</div>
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

	<div
		class="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]"
	>
		<div class="space-y-4">
			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Balances</h2>
					<span class="text-[0.62rem] font-semibold tracking-[0.1em] text-muted uppercase">
						Live ledger
					</span>
				</div>
				<div class="mt-4">
					{#if data.summary}
						<AdminMemberSnapshot summary={data.summary} />
					{/if}
				</div>
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-start justify-between gap-3">
					<div>
						<h2 class="text-lg text-navy-900">Ledger actions</h2>
						<p class="mt-0.5 text-xs leading-5 text-muted">
							Post a manual transaction or set the available balance. Every change is completed
							immediately and records your admin account.
						</p>
					</div>
					<Icon name="receipt" size={18} class="text-gold-600" />
				</div>

				<div class="mt-4 grid gap-3 sm:grid-cols-2">
					<button
						type="button"
						class="group flex cursor-pointer flex-col items-start rounded-xl border border-line bg-cream-100/40 p-4 text-left transition hover:border-gold-500/50 hover:bg-cream-100"
						onclick={() => (ledgerAction = 'transaction')}
					>
						<span
							class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
						>
							<Icon name="receipt" size={17} />
						</span>
						<span class="mt-3 text-sm font-semibold text-navy-900">Post a transaction</span>
						<span class="mt-1 text-xs leading-5 text-muted">
							Add or remove funds as a deposit, adjustment, interest, payment, or fee.
						</span>
						<span
							class="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-gold-700 transition group-hover:text-navy-900"
						>
							Open guided form
							<Icon name="arrow-right" size={12} />
						</span>
					</button>

					<button
						type="button"
						class="group flex cursor-pointer flex-col items-start rounded-xl border border-line bg-cream-100/40 p-4 text-left transition hover:border-gold-500/50 hover:bg-cream-100"
						onclick={() => (ledgerAction = 'balance')}
					>
						<span
							class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
						>
							<Icon name="wallet" size={17} />
						</span>
						<span class="mt-3 text-sm font-semibold text-navy-900">Set available balance</span>
						<span class="mt-1 text-xs leading-5 text-muted">
							Set an exact balance. The difference posts as an audited adjustment.
						</span>
						<span
							class="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-gold-700 transition group-hover:text-navy-900"
						>
							Current: {formatCents(currentAvailable)}
							<Icon name="arrow-right" size={12} />
						</span>
					</button>
				</div>

				<p class="mt-4 text-[0.68rem] leading-5 text-muted">
					Existing transactions stay immutable. Manual entries and balance overrides keep the
					previous balance, target balance, and reviewer in their audit metadata.
				</p>
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-center justify-between gap-3">
					<div>
						<h2 class="text-lg text-navy-900">Contact details</h2>
						<p class="mt-0.5 text-xs text-muted">
							Editable by admins. Legal name, date of birth, and account number stay locked.
						</p>
					</div>
					<Icon name="mail" size={18} class="text-gold-600" />
				</div>

				<form method="POST" action="?/updateProfile" class="mt-4">
					<div class="grid gap-4 sm:grid-cols-2">
						<FormField label="Phone" for="member-phone">
							<input
								id="member-phone"
								name="phone"
								type="tel"
								value={profile?.phone ?? ''}
								class={controlClass}
								autocomplete="off"
							/>
						</FormField>
						<FormField label="Account type" for="member-account-type">
							<select
								id="member-account-type"
								name="accountType"
								class={controlClass}
								value={profile?.account_type ?? 'Checking Account'}
							>
								<option value="Checking Account">Checking Account</option>
								<option value="Savings Account">Savings Account</option>
							</select>
						</FormField>
						<div class="sm:col-span-2">
							<FormField label="Address line 1" for="member-address-1">
								<input
									id="member-address-1"
									name="addressLine1"
									type="text"
									value={profile?.address_line1 ?? ''}
									class={controlClass}
									autocomplete="off"
								/>
							</FormField>
						</div>
						<div class="sm:col-span-2">
							<FormField label="Address line 2" for="member-address-2">
								<input
									id="member-address-2"
									name="addressLine2"
									type="text"
									value={profile?.address_line2 ?? ''}
									class={controlClass}
									autocomplete="off"
								/>
							</FormField>
						</div>
						<FormField label="City" for="member-city">
							<input
								id="member-city"
								name="city"
								type="text"
								value={profile?.city ?? ''}
								class={controlClass}
								autocomplete="off"
							/>
						</FormField>
						<FormField label="State" for="member-state">
							<input
								id="member-state"
								name="state"
								type="text"
								value={profile?.state ?? ''}
								class={controlClass}
								autocomplete="off"
							/>
						</FormField>
						<FormField label="Zip code" for="member-zip">
							<input
								id="member-zip"
								name="zip"
								type="text"
								value={profile?.zip ?? ''}
								class={controlClass}
								autocomplete="off"
							/>
						</FormField>
						<FormField label="Country" for="member-country">
							<input
								id="member-country"
								name="country"
								type="text"
								value={profile?.country ?? ''}
								class={controlClass}
								autocomplete="off"
							/>
						</FormField>
					</div>

					<Button type="submit" variant="primary" size="md" class="mt-4">
						Save Contact Details
					</Button>
				</form>
			</section>

			<section class="overflow-hidden rounded-card border border-line bg-cream-50 shadow-card">
				<div class="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
					<div>
						<h2 class="text-lg text-navy-900">Recent activity</h2>
						<p class="mt-0.5 text-xs text-muted">The latest 8 ledger entries.</p>
					</div>
					<span class="text-[0.62rem] font-semibold tracking-[0.1em] text-muted uppercase">
						{data.transactions.length} shown
					</span>
				</div>

				{#if data.transactions.length === 0}
					<div class="px-5 py-10 text-center">
						<Icon name="receipt" size={22} class="mx-auto text-muted" />
						<p class="mt-2 text-sm font-semibold text-navy-900">No transactions yet</p>
						<p class="mt-1 text-xs text-muted">
							Activity will appear here after the first deposit.
						</p>
					</div>
				{:else}
					<ul class="divide-y divide-line">
						{#each data.transactions as transaction (transaction.id)}
							<li class="flex items-center gap-3 px-4 py-3.5 sm:px-5">
								<span
									class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cream-100 text-navy-800"
								>
									<Icon name={transactionIcon(transaction)} size={15} />
								</span>
								<div class="min-w-0 flex-1">
									<p class="truncate text-sm font-medium text-navy-900">
										{transaction.description}
									</p>
									<p class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[0.68rem] text-muted">
										<span>{transactionTypeLabel(transaction)}</span>
										<span aria-hidden="true">·</span>
										<span>{formatDateTime(transaction.created_at)}</span>
										<span aria-hidden="true">·</span>
										<span class="font-mono">{transaction.reference}</span>
										{#if transaction.metadata.admin_posted}
											<span
												class="rounded-full bg-gold-100 px-1.5 py-0.5 text-[0.55rem] font-semibold tracking-[0.06em] text-gold-700 uppercase"
											>
												Admin posted
											</span>
										{/if}
									</p>
									{#if transaction.review_note}
										<p class="mt-1 text-[0.68rem] leading-5 text-muted">
											Internal note: {transaction.review_note}
										</p>
									{/if}
								</div>
								<div class="shrink-0 text-right">
									<p
										class="text-sm font-semibold {transaction.amount_cents > 0
											? 'text-sage-700'
											: 'text-navy-900'}"
									>
										{transaction.amount_cents > 0 ? '+' : ''}{formatCents(transaction.amount_cents)}
									</p>
									<div class="mt-1 flex justify-end">
										<StatusBadge status={transaction.status} />
									</div>
								</div>
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		</div>

		<aside class="space-y-4">
			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Identity</h2>
					<Icon name="shield-check" size={18} class="text-gold-600" />
				</div>
				<dl class="mt-4 space-y-2.5 text-xs">
					<div class="flex items-start justify-between gap-3">
						<dt class="text-muted">Legal name</dt>
						<dd class="text-right font-semibold text-navy-900">
							{profile?.full_name ?? 'Not provided'}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-3">
						<dt class="text-muted">Email</dt>
						<dd class="max-w-[13rem] text-right font-medium break-all text-navy-900">
							{data.email ?? 'Not available'}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-3">
						<dt class="text-muted">Date of birth</dt>
						<dd class="text-right font-semibold text-navy-900">
							{profile?.date_of_birth ? formatLongDate(profile.date_of_birth) : 'Not provided'}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-3">
						<dt class="text-muted">Account number</dt>
						<dd class="text-right font-mono font-semibold text-navy-900">
							{profile?.account_number ?? 'Not available'}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-3">
						<dt class="text-muted">Username</dt>
						<dd class="text-right font-semibold text-navy-900">
							{profile?.username ?? 'Not set'}
						</dd>
					</div>
				</dl>

				{#if data.kyc}
					<div class="mt-4 border-t border-line pt-4">
						<div class="flex items-center justify-between gap-3">
							<p class="text-xs font-semibold text-navy-900">Identity verification</p>
							<span
								class="rounded-full px-2 py-0.5 text-[0.56rem] font-semibold tracking-[0.06em] uppercase {kycStatusTone(
									data.kyc.status
								)}"
							>
								{kycStatusLabel(data.kyc.status)}
							</span>
						</div>
						<p class="mt-1.5 text-[0.68rem] leading-5 text-muted">
							{data.kyc.status === 'approved'
								? 'Approved. Transfers are unlocked.'
								: data.kyc.status === 'pending'
									? 'Waiting for a banker decision.'
									: data.kyc.status === 'rejected'
										? 'The member needs to correct and resubmit.'
										: 'The member is still completing the application.'}
						</p>
						{#if data.kyc.status !== 'draft'}
							<a
								href={resolve(`admin/kyc/${profile?.id}`)}
								class="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 transition hover:text-navy-900"
							>
								Open KYC review
								<Icon name="arrow-right" size={12} />
							</a>
						{/if}
					</div>
				{/if}
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Account controls</h2>
					<Icon name="lock" size={17} class="text-gold-600" />
				</div>

				<div class="mt-4 space-y-4">
					<div class="rounded-xl border border-line bg-cream-100/60 p-3.5">
						<div class="flex items-start justify-between gap-3">
							<div>
								<p class="text-xs font-semibold text-navy-900">Admin access</p>
								<p class="mt-0.5 text-[0.68rem] leading-5 text-muted">
									{profile?.role === 'admin'
										? 'This account can sign in to the admin console.'
										: 'This account cannot access the admin console.'}
								</p>
							</div>
							<span
								class="shrink-0 rounded-full px-2 py-0.5 text-[0.56rem] font-semibold tracking-[0.06em] uppercase {profile?.role ===
								'admin'
									? 'bg-gold-100 text-gold-700'
									: 'bg-cream-200 text-muted'}"
							>
								{profile?.role === 'admin' ? 'Admin' : 'Member'}
							</span>
						</div>

						{#if data.isSelf}
							<p class="mt-3 rounded-lg bg-cream-50 px-3 py-2 text-[0.68rem] leading-5 text-muted">
								You cannot change your own admin access.
							</p>
						{:else}
							<form
								method="POST"
								action="?/setRole"
								class="mt-3"
								onsubmit={confirmAction(
									profile?.role === 'admin'
										? 'Remove admin access from this account?'
										: 'Grant this account admin console access?'
								)}
							>
								<input
									type="hidden"
									name="role"
									value={profile?.role === 'admin' ? 'member' : 'admin'}
								/>
								<button
									type="submit"
									class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition {profile?.role ===
									'admin'
										? 'border-red-300 text-red-700 hover:bg-red-50'
										: 'border-navy-900/20 text-navy-900 hover:border-navy-900/45 hover:bg-navy-900/5'}"
								>
									<Icon name="user" size={13} />
									{profile?.role === 'admin' ? 'Remove admin access' : 'Make administrator'}
								</button>
							</form>
						{/if}
					</div>

					<div class="rounded-xl border border-line bg-cream-100/60 p-3.5">
						<div class="flex items-start justify-between gap-3">
							<div>
								<p class="text-xs font-semibold text-navy-900">Transaction PIN</p>
								<p class="mt-0.5 text-[0.68rem] leading-5 text-muted">
									{data.pinSet
										? 'A PIN is set. Resetting clears it and asks the member to create a new one at sign-in.'
										: 'No PIN is set. The member will create one at their next sign-in.'}
								</p>
							</div>
							<span
								class="shrink-0 rounded-full px-2 py-0.5 text-[0.56rem] font-semibold tracking-[0.06em] uppercase {data.pinSet
									? 'bg-sage-100 text-sage-700'
									: 'bg-cream-200 text-muted'}"
							>
								{data.pinSet ? 'Set' : 'Not set'}
							</span>
						</div>

						{#if data.pinSet}
							<form
								method="POST"
								action="?/resetPin"
								class="mt-3"
								onsubmit={confirmAction(
									'Clear this transaction PIN? The member will create a new PIN at their next sign-in.'
								)}
							>
								<button
									type="submit"
									class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
								>
									<Icon name="refresh-cw" size={13} />
									Reset transaction PIN
								</button>
							</form>
						{/if}
					</div>

					<div class="rounded-xl border border-line bg-cream-100/60 p-3.5">
						<p class="text-xs font-semibold text-navy-900">Password</p>
						<p class="mt-0.5 text-[0.68rem] leading-5 text-muted">
							Send a secure reset email to {data.email ?? 'the member'}. BMU staff never see or set
							the password.
						</p>
						<form
							method="POST"
							action="?/sendPasswordReset"
							class="mt-3"
							onsubmit={confirmAction(
								`Send a password reset email to ${data.email ?? 'this member'}?`
							)}
						>
							<button
								type="submit"
								class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-navy-900/20 px-3 py-2 text-xs font-semibold text-navy-900 transition hover:border-navy-900/45 hover:bg-navy-900/5"
							>
								<Icon name="mail" size={13} />
								Send password reset email
							</button>
						</form>
					</div>
				</div>
			</section>
		</aside>
	</div>

	{#if ledgerAction}
		<AdminLedgerModal
			mode={ledgerAction}
			availableCents={currentAvailable}
			onclose={() => (ledgerAction = null)}
		/>
	{/if}
</div>
