<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { toast } from 'svelte-sonner';
	import Seo from '#lib/components/seo/Seo.svelte';
	import KycBanner from '#lib/components/dashboard/KycBanner.svelte';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import { quickActions } from '#lib/data/dashboard';
	import { depositLimits } from '#lib/data/deposit';
	import { site } from '#lib/data/site';
	import { transferLimits } from '#lib/data/transfers';
	import { formatCents, formatShortDate, getInitials } from '#lib/utils/format';
	import { maskIdentifier } from '#lib/utils/transfers';
	import { transactionIcon } from '#lib/utils/transactions';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const displayName = $derived(
		data.profile?.full_name ??
			data.user?.user_metadata?.full_name ??
			data.user?.email ??
			'BMU member'
	);
	const firstName = $derived(displayName.split(' ').filter(Boolean)[0] ?? 'there');
	const accountNumber = $derived(data.profile?.account_number ?? 'Not assigned');
	const accountType = $derived(data.profile?.account_type ?? 'Checking Account');
	const kycPillLabel = $derived(
		data.kyc.status === 'not_started'
			? 'Verify identity'
			: data.kyc.status === 'draft'
				? 'Continue verification'
				: data.kyc.status === 'pending'
					? 'Verification pending'
					: 'Fix verification'
	);
	const kycApproved = $derived(data.kyc.status === 'approved');
	const depositDailyLimitCents = $derived(
		kycApproved ? depositLimits.verified.dailyCents : depositLimits.unverified.dailyCents
	);

	const netCents = $derived(data.summary.money_in_cents - data.summary.money_out_cents);

	onMount(() => {
		const welcome = page.url.searchParams.get('welcome');

		if (welcome) {
			const isNewAccount = welcome === 'register';
			const isPinSetup = welcome === 'setup';

			toast.custom(BmuToast, {
				componentProps: {
					title: isNewAccount
						? 'Your account is ready.'
						: isPinSetup
							? 'Your PIN is ready.'
							: 'Signed in successfully.',
					description: isNewAccount
						? `Welcome to BMU, ${firstName}.`
						: isPinSetup
							? `Your account is now protected by a PIN, ${firstName}.`
							: `Welcome back, ${firstName}.`
				},
				duration: 4500
			});

			void goto(resolve('dashboard'), { replace: true, reset: false });
		}
	});

	async function copyAccountNumber() {
		try {
			await navigator.clipboard.writeText(accountNumber);
			toast.custom(BmuToast, {
				componentProps: {
					title: 'Account number copied.',
					description: accountNumber
				},
				duration: 3000
			});
		} catch {
			toast.custom(BmuToast, {
				componentProps: {
					title: 'Could not copy the account number.',
					description: 'Select the number and copy it manually.'
				},
				duration: 3500
			});
		}
	}
</script>

<Seo title="Dashboard | BMU Bank" description="Your BMU dashboard." noindex />

{#snippet accountCard(isMobile: boolean)}
	<section
		class="relative overflow-hidden rounded-2xl bg-navy-900 p-6 text-cream-50 shadow-soft sm:p-8"
	>
		<div
			class="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-gold-500/15 blur-3xl"
		></div>
		<div
			class="pointer-events-none absolute -right-10 -bottom-16 h-48 w-48 rounded-full border border-gold-500/15"
		></div>

		<div class="relative flex items-start justify-between gap-4">
			<div>
				<div class="flex items-center gap-2.5">
					<span
						class="flex h-9 w-9 items-center justify-center rounded-lg bg-cream-50/10 text-gold-500"
					>
						<Icon name="landmark" size={18} />
					</span>
					<div>
						<p class="text-sm font-semibold text-cream-50">BMU Bank</p>
						<p class="text-xs text-cream-100/50">{accountType}</p>
					</div>
				</div>
			</div>
			<div class="text-right">
				<p class="text-[0.6rem] tracking-[0.14em] text-cream-100/45 uppercase">Account number</p>
				<div class="mt-1 flex items-center justify-end gap-2">
					<span class="font-mono text-sm tracking-[0.08em] text-cream-50">{accountNumber}</span>
					<button
						type="button"
						class="flex h-7 w-7 items-center justify-center rounded-md text-cream-100/50 transition hover:bg-cream-50/10 hover:text-gold-500"
						aria-label="Copy account number"
						onclick={copyAccountNumber}
					>
						<Icon name="copy" size={14} />
					</button>
				</div>
			</div>
		</div>

		<div class="relative mt-10 grid gap-8 sm:grid-cols-2">
			<div>
				<p class="text-xs text-cream-100/50">Account holder</p>
				<p class="mt-1.5 text-lg font-semibold text-cream-50">{displayName}</p>
				<div class="mt-3 flex flex-wrap items-center gap-3 text-xs">
					<span class="flex items-center gap-1.5 text-cream-100/65">
						<span class="h-1.5 w-1.5 rounded-full bg-sage-500"></span>
						Account active
					</span>
					<span class="flex items-center gap-1.5 text-cream-100/65">
						<Icon name="shield-check" size={13} class="text-gold-500" />
						PIN protected
					</span>
					{#if data.kyc.status === 'approved'}
						<span class="flex items-center gap-1.5 text-cream-100/65">
							<Icon name="shield-check" size={13} class="text-sage-500" />
							Identity verified
						</span>
					{/if}
				</div>
				{#if isMobile && data.kyc.status !== 'approved'}
					<a
						href={resolve('dashboard/kyc')}
						class="mt-3 inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1.5 text-xs font-semibold text-gold-500 transition hover:bg-gold-500/20"
					>
						<Icon name="shield-check" size={13} />
						{kycPillLabel}
						<Icon name="arrow-right" size={13} />
					</a>
				{/if}
			</div>
			<div class="sm:text-right">
				<p class="text-xs text-cream-100/50">Available balance</p>
				<p class="mt-1 font-serif text-4xl text-cream-50">
					{formatCents(data.summary.available_cents)}
				</p>
				{#if data.summary.pending_count > 0}
					<p class="mt-1 text-xs font-medium text-gold-500">
						{formatCents(data.summary.pending_cents)} deposits pending
					</p>
				{/if}
				{#if data.summary.pending_out_count > 0}
					<p class="mt-1 text-xs font-medium text-gold-500">
						{formatCents(data.summary.pending_out_cents)} transfers on hold
					</p>
				{/if}
				<p class="mt-2 text-xs text-cream-100/50">Routing # {site.routingNumber}</p>
			</div>
		</div>

		<div class="relative mt-8 flex flex-wrap gap-3 border-t border-cream-50/10 pt-6">
			<Button href="/dashboard/transfers/local" variant="gold" size="sm">
				<Icon name="send" size={16} />
				Send Money
			</Button>
			<Button href="/dashboard/deposit" variant="outline-light" size="sm">
				<Icon name="plus" size={16} />
				Add Money
			</Button>
		</div>
	</section>
{/snippet}

<div class="mx-auto w-full max-w-7xl">
	<h1 class="sr-only">Dashboard</h1>
	<p class="mb-5 text-sm text-muted lg:hidden">Welcome back, {firstName}</p>

	<div class="lg:hidden">
		{@render accountCard(true)}
	</div>

	<div class="hidden lg:block">
		<KycBanner kyc={data.kyc} />
	</div>

	<div class="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-0 xl:grid-cols-4">
		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<span
					class="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
				>
					<Icon name="wallet" size={19} />
				</span>
				<span class="text-[0.65rem] font-semibold tracking-[0.12em] text-muted uppercase">
					Available
				</span>
			</div>
			<p class="mt-4 font-serif text-2xl text-navy-900 sm:mt-5 sm:text-3xl">
				{formatCents(data.summary.available_cents)}
			</p>
			<p class="mt-1 text-xs text-muted">Primary account balance</p>
		</div>

		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<span
					class="flex h-10 w-10 items-center justify-center rounded-lg bg-sage-100 text-sage-500"
				>
					<Icon name="arrow-down-left" size={19} />
				</span>
				<span class="text-[0.65rem] font-semibold tracking-[0.12em] text-muted uppercase">
					This month
				</span>
			</div>
			<p class="mt-4 font-serif text-2xl text-navy-900 sm:mt-5 sm:text-3xl">
				{formatCents(data.summary.money_in_cents)}
			</p>
			<p class="mt-1 text-xs text-muted">Money in</p>
		</div>

		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<span
					class="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-100 text-gold-700"
				>
					<Icon name="arrow-up-right" size={19} />
				</span>
				<span class="text-[0.65rem] font-semibold tracking-[0.12em] text-muted uppercase">
					This month
				</span>
			</div>
			<p class="mt-4 font-serif text-2xl text-navy-900 sm:mt-5 sm:text-3xl">
				{formatCents(data.summary.money_out_cents)}
			</p>
			<p class="mt-1 text-xs text-muted">Money out</p>
		</div>

		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<span
					class="flex h-10 w-10 items-center justify-center rounded-lg {netCents >= 0
						? 'bg-sage-100 text-sage-500'
						: 'bg-red-50 text-red-700'}"
				>
					<Icon name={netCents >= 0 ? 'trending-up' : 'trending-down'} size={19} />
				</span>
				<span class="text-[0.65rem] font-semibold tracking-[0.12em] text-muted uppercase">
					Net
				</span>
			</div>
			<p
				class="mt-4 font-serif text-2xl sm:mt-5 sm:text-3xl {netCents > 0
					? 'text-sage-700'
					: netCents < 0
						? 'text-red-700'
						: 'text-navy-900'}"
			>
				{formatCents(netCents)}
			</p>
			<p class="mt-1 text-[0.68rem] leading-4 text-muted">
				In {formatCents(data.summary.money_in_cents)} · Out {formatCents(
					data.summary.money_out_cents
				)}
			</p>
			<p class="mt-0.5 text-[0.68rem] leading-4 text-muted">
				{netCents >= 0 ? 'Positive cash flow' : 'Negative cash flow'} this month
			</p>
		</div>
	</div>

	<div class="mt-6 grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
		<div class="space-y-6">
			<div class="hidden lg:block">
				{@render accountCard(false)}
			</div>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5 sm:p-6">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Quick Actions</h2>
				</div>
				<div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
					{#each quickActions as action (action.label)}
						<a
							href={resolve(action.href)}
							class="group rounded-xl border border-line bg-cream-50 p-4 text-center transition hover:-translate-y-0.5 hover:border-gold-500/50 hover:shadow-card"
						>
							<span
								class="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-500 transition group-hover:bg-navy-800"
							>
								<Icon name={action.icon} size={18} />
							</span>
							<span class="mt-3 block text-sm font-semibold text-navy-900">{action.label}</span>
							<span class="mt-1 block text-[0.7rem] leading-4 text-muted">{action.description}</span
							>
						</a>
					{/each}
				</div>
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5 sm:p-6">
				<div class="flex items-center justify-between gap-3">
					<div>
						<h2 class="text-lg text-navy-900">Quick Transfer</h2>
						<p class="mt-1 text-xs text-muted">Send money to a saved beneficiary.</p>
					</div>
					<a
						href={resolve('dashboard/transfers')}
						class="text-xs font-semibold text-gold-700 hover:text-navy-900"
					>
						View all
					</a>
				</div>

				{#if data.beneficiaries.length === 0}
					<div
						class="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-cream-100/60 px-6 py-8 text-center"
					>
						<span
							class="flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted"
						>
							<Icon name="users" size={20} />
						</span>
						<p class="mt-3 text-sm font-medium text-navy-900">No saved beneficiaries</p>
						<p class="mt-1 text-xs text-muted">Add one to send money faster next time.</p>
						<Button href="/dashboard/transfers/local" variant="primary" size="sm" class="mt-4">
							Add a beneficiary
						</Button>
					</div>
				{:else}
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<ul class="mt-4 divide-y divide-line">
						{#each data.beneficiaries as beneficiary (beneficiary.id)}
							<li class="py-3 first:pt-4 last:pb-0">
								<a
									href={`${resolve(
										beneficiary.scope === 'local'
											? 'dashboard/transfers/local'
											: 'dashboard/transfers/international'
									)}?beneficiary=${beneficiary.id}`}
									class="flex items-center gap-3 transition hover:text-gold-700"
								>
									<span
										class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-gold-500"
									>
										{getInitials(beneficiary.name)}
									</span>
									<div class="min-w-0 flex-1">
										<p class="truncate text-sm font-medium text-navy-900">
											{beneficiary.name}
										</p>
										<p class="mt-0.5 truncate text-xs text-muted">
											{beneficiary.bank_name} · {maskIdentifier(beneficiary.account_identifier)}
										</p>
									</div>
									<span
										class="rounded-full bg-cream-100 px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.08em] text-muted uppercase"
									>
										{beneficiary.scope === 'local' ? 'Local' : 'International'}
									</span>
									<Icon name="chevron-right" size={15} class="shrink-0 text-muted" />
								</a>
							</li>
						{/each}
					</ul>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/if}
			</section>
		</div>

		<div class="space-y-6">
			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5 sm:p-6">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Recent Transactions</h2>
					<a
						href={resolve('dashboard/transactions')}
						class="text-xs font-semibold text-gold-700 hover:text-navy-900"
					>
						View all
					</a>
				</div>
				{#if data.transactions.length === 0}
					<div
						class="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-cream-100/60 px-6 py-8 text-center"
					>
						<span
							class="flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted"
						>
							<Icon name="download" size={20} />
						</span>
						<p class="mt-3 text-sm font-medium text-navy-900">No activity yet</p>
						<p class="mt-1 text-xs text-muted">Make your first deposit to get started.</p>
						<Button href="/dashboard/deposit" variant="primary" size="sm" class="mt-4">
							Add Money
						</Button>
					</div>
				{:else}
					<ul class="mt-4 divide-y divide-line">
						{#each data.transactions as transaction (transaction.id)}
							<li class="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0">
								<span
									class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream-100 text-navy-800"
								>
									<Icon name={transactionIcon(transaction)} size={16} />
								</span>
								<div class="min-w-0 flex-1">
									<div class="flex items-center gap-2">
										<p class="truncate text-sm font-medium text-navy-900">
											{transaction.description}
										</p>
										{#if transaction.status === 'pending'}
											<StatusBadge status="pending" />
										{:else if transaction.status === 'failed'}
											<StatusBadge status="failed" />
										{/if}
									</div>
									<p class="mt-0.5 text-xs text-muted">
										{transaction.category} · {formatShortDate(transaction.created_at.slice(0, 10))}
									</p>
									{#if transaction.status === 'failed' && transaction.review_note}
										<p class="mt-1 text-[0.68rem] leading-4 text-red-700">
											<span class="font-semibold">Banker note:</span>
											{transaction.review_note}
										</p>
									{/if}
								</div>
								<p
									class="shrink-0 text-sm font-semibold {transaction.amount_cents > 0
										? 'text-sage-700'
										: 'text-navy-900'}"
								>
									{transaction.amount_cents > 0 ? '+' : ''}{formatCents(transaction.amount_cents)}
								</p>
							</li>
						{/each}
					</ul>
				{/if}
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5 sm:p-6">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Account Statistics</h2>
					<span class="flex items-center gap-1.5 text-[0.65rem] text-muted">
						<span class="h-1.5 w-1.5 rounded-full bg-sage-500"></span>
						Active
					</span>
				</div>
				<div class="mt-4 space-y-3">
					<div
						class="flex items-center justify-between rounded-xl border border-line bg-cream-100/60 px-4 py-3"
					>
						<div>
							<p class="text-xs font-semibold text-navy-900">Daily deposit limit</p>
							<p class="mt-0.5 text-[0.7rem] text-muted">Available today</p>
						</div>
						<p class="text-sm font-semibold text-navy-900">
							{formatCents(depositDailyLimitCents)}
						</p>
					</div>
					<div
						class="flex items-center justify-between rounded-xl border border-line bg-cream-100/60 px-4 py-3"
					>
						<div>
							<p class="text-xs font-semibold text-navy-900">Daily transfer limit</p>
							<p class="mt-0.5 text-[0.7rem] text-muted">Available today</p>
						</div>
						<p class="text-sm font-semibold text-navy-900">
							{#if kycApproved}
								{formatCents(transferLimits.dailyCents)}
							{:else}
								Verify to unlock
							{/if}
						</p>
					</div>
					<div
						class="flex items-center justify-between rounded-xl border border-line bg-cream-100/60 px-4 py-3"
					>
						<div>
							<p class="text-xs font-semibold text-navy-900">Pending deposits</p>
							<p class="mt-0.5 text-[0.7rem] text-muted">
								{data.summary.pending_count > 0
									? `${formatCents(data.summary.pending_cents)} awaiting review`
									: 'Nothing awaiting review'}
							</p>
						</div>
						<p class="text-sm font-semibold text-navy-900">{data.summary.pending_count}</p>
					</div>
					<div
						class="flex items-center justify-between rounded-xl border border-line bg-cream-100/60 px-4 py-3"
					>
						<div>
							<p class="text-xs font-semibold text-navy-900">Transfers on hold</p>
							<p class="mt-0.5 text-[0.7rem] text-muted">
								{data.summary.pending_out_count > 0
									? `${formatCents(data.summary.pending_out_cents)} held`
									: 'Nothing on hold'}
							</p>
						</div>
						<p class="text-sm font-semibold text-navy-900">{data.summary.pending_out_count}</p>
					</div>
					<div
						class="flex items-center justify-between rounded-xl border border-line bg-cream-100/60 px-4 py-3"
					>
						<div>
							<p class="text-xs font-semibold text-navy-900">Security</p>
							<p class="mt-0.5 text-[0.7rem] text-muted">PIN and password active</p>
						</div>
						<a
							href={resolve('dashboard/settings')}
							class="text-xs font-semibold text-gold-700 hover:text-navy-900"
						>
							Manage
						</a>
					</div>
				</div>
			</section>

			<section class="rounded-card border border-line bg-cream-100 p-5 sm:p-6">
				<div class="flex items-start gap-3">
					<span
						class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
					>
						<Icon name="help-circle" size={19} />
					</span>
					<div>
						<h2 class="text-lg text-navy-900">Need assistance?</h2>
						<p class="mt-1 text-sm leading-6 text-muted">
							A BMU banker can help with your account, transfers, or security.
						</p>
						<a
							href={resolve('dashboard/support')}
							class="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-700"
						>
							Contact support
							<Icon name="arrow-right" size={15} />
						</a>
					</div>
				</div>
			</section>
		</div>
	</div>
</div>
