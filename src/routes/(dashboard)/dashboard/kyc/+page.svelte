<script lang="ts">
	import { resolve } from '$app/paths';
	import KycStatusCard from '#lib/components/kyc/KycStatusCard.svelte';
	import KycWizard from '#lib/components/kyc/KycWizard.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { kycStatusLabels } from '#lib/data/kyc';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let editing = $state(false);

	const application = $derived(data.application);
	const status = $derived(application?.status ?? 'not_started');
	const showWizard = $derived(
		!application || application.status === 'draft' || (application.status === 'rejected' && editing)
	);
</script>

<Seo
	title="Identity Verification | BMU Bank"
	description="Verify your identity to unlock transfers."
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

	<div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
		<div class="flex items-start gap-3">
			<span
				class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-500"
			>
				<Icon name="shield-check" size={20} />
			</span>
			<div>
				<div class="flex flex-wrap items-center gap-2">
					<h1 class="text-3xl text-navy-900 sm:text-4xl">Identity Verification</h1>
					<span
						class="rounded-full px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.08em] uppercase {status ===
						'approved'
							? 'bg-sage-100 text-sage-700'
							: status === 'rejected'
								? 'bg-red-100 text-red-700'
								: status === 'pending'
									? 'bg-gold-100 text-gold-700'
									: 'bg-cream-100 text-muted'}"
					>
						{kycStatusLabels[status]}
					</span>
				</div>
				<p class="mt-2 max-w-2xl text-sm leading-6 text-muted">
					Complete this verification to unlock local and international transfers. A BMU banker
					reviews every application manually.
				</p>
			</div>
		</div>
	</div>

	{#if !data.profile || !data.user}
		<div class="mt-6 rounded-card border border-line bg-cream-50 p-6 text-center shadow-card">
			<p class="text-sm font-semibold text-navy-900">Complete your profile first.</p>
			<p class="mt-1 text-sm text-muted">
				We need your profile details before you can verify your identity.
			</p>
			<a
				href={resolve('dashboard/settings')}
				class="mt-4 inline-flex text-sm font-semibold text-gold-700 hover:text-navy-900"
			>
				Go to profile settings
			</a>
		</div>
	{:else if showWizard}
		{#if application?.status === 'rejected' && application.rejection_reason}
			<div
				class="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
			>
				<p class="font-semibold">Previous application was not approved</p>
				<p class="mt-1">{application.rejection_reason}</p>
			</div>
		{/if}

		<KycWizard
			{application}
			profile={data.profile}
			email={data.user.email ?? ''}
			userId={data.user.id}
		/>
	{:else if application}
		<KycStatusCard {application} onedit={() => (editing = true)} />
	{/if}
</div>
