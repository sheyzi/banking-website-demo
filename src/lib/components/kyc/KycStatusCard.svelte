<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { kycStatusLabels } from '#lib/data/kyc';
	import type { KycApplication } from '#lib/types';
	import { formatLongDate } from '#lib/utils/format';
	import { formatKycDate, kycDocumentTypeLabel, maskTaxId } from '#lib/utils/kyc';

	interface Props {
		application: KycApplication;
		onedit?: () => void;
	}

	let { application, onedit }: Props = $props();

	const isPending = $derived(application.status === 'pending');
	const isApproved = $derived(application.status === 'approved');
	const isRejected = $derived(application.status === 'rejected');

	const title = $derived(
		isPending
			? 'Application submitted'
			: isApproved
				? 'Identity verified'
				: 'Verification needs attention'
	);
	const description = $derived(
		isPending
			? 'Your details and documents are in the review queue. Transfers unlock after a BMU banker approves the application.'
			: isApproved
				? 'Your identity is verified. Local and international transfers are now unlocked.'
				: 'A BMU banker could not approve your application. Review the reason, update the details, and resubmit.'
	);
</script>

<div class="mt-5 space-y-5">
	<section class="rounded-2xl border border-line bg-cream-50 p-5 shadow-card sm:p-7">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
			<div class="flex items-start gap-3">
				<span
					class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl {isApproved
						? 'bg-sage-100 text-sage-700'
						: isRejected
							? 'bg-red-50 text-red-700'
							: 'bg-gold-100 text-gold-700'}"
				>
					<Icon
						name={isApproved ? 'check-circle' : isRejected ? 'alert-triangle' : 'clock'}
						size={22}
					/>
				</span>
				<div>
					<div class="flex flex-wrap items-center gap-2">
						<h2 class="text-xl text-navy-900">{title}</h2>
						<span
							class="rounded-full px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.08em] uppercase {isApproved
								? 'bg-sage-100 text-sage-700'
								: isRejected
									? 'bg-red-100 text-red-700'
									: 'bg-gold-100 text-gold-700'}"
						>
							{kycStatusLabels[application.status]}
						</span>
					</div>
					<p class="mt-2 max-w-2xl text-sm leading-6 text-muted">{description}</p>
					<div class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
						{#if application.submitted_at}
							<span>Submitted {formatKycDate(application.submitted_at)}</span>
						{/if}
						{#if application.reviewed_at}
							<span>Reviewed {formatKycDate(application.reviewed_at)}</span>
						{/if}
					</div>
				</div>
			</div>

			<div class="flex shrink-0 flex-wrap gap-2">
				{#if isRejected && onedit}
					<Button type="button" variant="primary" size="md" onclick={onedit}>
						Fix and Resubmit
					</Button>
				{/if}
				<Button href="/dashboard" variant={isRejected ? 'outline-dark' : 'primary'} size="md">
					Back to Dashboard
				</Button>
			</div>
		</div>

		{#if isRejected && application.rejection_reason}
			<div
				class="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
			>
				<p class="font-semibold">Reason for rejection</p>
				<p class="mt-1">{application.rejection_reason}</p>
			</div>
		{/if}

		<div class="mt-6">
			<h3 class="text-sm font-semibold text-navy-900">Status timeline</h3>
			<ol class="mt-3 space-y-3 text-xs">
				<li class="flex items-start gap-2.5">
					<span
						class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sage-700"
					>
						<Icon name="check" size={11} />
					</span>
					<div>
						<p class="font-semibold text-navy-900">Application submitted</p>
						<p class="mt-0.5 text-muted">{formatKycDate(application.submitted_at)}</p>
					</div>
				</li>
				<li class="flex items-start gap-2.5">
					<span
						class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full {isPending
							? 'bg-gold-500 text-navy-950'
							: 'bg-sage-100 text-sage-700'}"
					>
						<Icon name={isPending ? 'clock' : 'check'} size={11} />
					</span>
					<div>
						<p class="font-semibold text-navy-900">Under review</p>
						<p class="mt-0.5 text-muted">
							A BMU banker reviews the identity details and documents.
						</p>
					</div>
				</li>
				<li class="flex items-start gap-2.5">
					<span
						class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full {isApproved
							? 'bg-sage-100 text-sage-700'
							: isRejected
								? 'bg-red-100 text-red-700'
								: 'border border-line bg-cream-100 text-muted'}"
					>
						<Icon name={isRejected ? 'x' : 'check'} size={11} />
					</span>
					<div>
						<p class="font-semibold text-navy-900">{isRejected ? 'Not approved' : 'Verified'}</p>
						<p class="mt-0.5 text-muted">
							{isPending
								? 'Transfers unlock after approval.'
								: isApproved
									? formatKycDate(application.reviewed_at)
									: 'Fix the details and resubmit to continue.'}
						</p>
					</div>
				</li>
			</ol>
		</div>
	</section>

	<section class="rounded-2xl border border-line bg-cream-50 p-5 shadow-card sm:p-7">
		<h2 class="text-lg text-navy-900">Submitted details</h2>
		<div class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
			<div>
				<p class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">Full name</p>
				<p class="mt-0.5 font-medium text-navy-900">{application.full_name ?? 'Not provided'}</p>
			</div>
			<div>
				<p class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">Email</p>
				<p class="mt-0.5 font-medium break-all text-navy-900">
					{application.email ?? 'Not provided'}
				</p>
			</div>
			<div>
				<p class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">Phone</p>
				<p class="mt-0.5 font-medium text-navy-900">{application.phone ?? 'Not provided'}</p>
			</div>
			<div>
				<p class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">Date of birth</p>
				<p class="mt-0.5 font-medium text-navy-900">{formatLongDate(application.date_of_birth)}</p>
			</div>
			<div>
				<p class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">State Security Number</p>
				<p class="mt-0.5 font-mono font-medium text-navy-900">{maskTaxId(application.tax_id)}</p>
			</div>
			<div>
				<p class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">Employment</p>
				<p class="mt-0.5 font-medium text-navy-900">
					{application.employment_type ?? 'Not provided'}
					{#if application.annual_income_range}
						· {application.annual_income_range}
					{/if}
				</p>
			</div>
			<div class="sm:col-span-2">
				<p class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">Address</p>
				<p class="mt-0.5 font-medium text-navy-900">
					{[
						application.address_line1,
						application.address_line2,
						application.city,
						application.state,
						application.nationality
					]
						.filter(Boolean)
						.join(', ') || 'Not provided'}
				</p>
			</div>
			<div class="sm:col-span-2">
				<p class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">Next of kin</p>
				<p class="mt-0.5 font-medium text-navy-900">
					{application.kin_name ?? 'Not provided'}
					{#if application.kin_relationship}
						· {application.kin_relationship}
					{/if}
					{#if application.kin_age !== null}
						· Age {application.kin_age}
					{/if}
				</p>
				<p class="mt-2 text-xs text-muted">{application.kin_address ?? 'Address not provided'}</p>
			</div>
			<div class="sm:col-span-2">
				<p class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">Documents</p>
				<p class="mt-0.5 font-medium text-navy-900">
					{kycDocumentTypeLabel(application.document_type)}
				</p>
				<ul class="mt-2 space-y-1 text-xs text-muted">
					{#if application.document_front_name}
						<li>Front: {application.document_front_name}</li>
					{/if}
					{#if application.document_back_name}
						<li>Back: {application.document_back_name}</li>
					{/if}
					{#if application.selfie_name}
						<li>Passport photograph: {application.selfie_name}</li>
					{/if}
				</ul>
			</div>
		</div>

		<div class="mt-5 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row">
			{#if isRejected && onedit}
				<Button type="button" variant="primary" size="md" onclick={onedit}>Fix and Resubmit</Button>
			{/if}
			<Button href={resolve('dashboard/kyc')} variant="outline-dark" size="md">
				Refresh Status
			</Button>
		</div>
	</section>
</div>
