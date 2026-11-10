<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AdminDocumentCard from '#lib/components/admin/AdminDocumentCard.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { kycStatusTone } from '#lib/utils/admin';
	import { formatDateTime, formatLongDate } from '#lib/utils/format';
	import { kycDocumentTypeLabel } from '#lib/utils/kyc';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let submitting = $state<'approve' | 'reject' | null>(null);

	const application = $derived(data.application);
	const memberName = $derived(application.full_name ?? data.member?.full_name ?? 'BMU member');
	const isPending = $derived(application.status === 'pending');
	const isApproved = $derived(application.status === 'approved');

	function initials(name: string) {
		return name
			.split(' ')
			.filter(Boolean)
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	}
</script>

<Seo
	title={`KYC Review: ${memberName} | BMU Admin`}
	description="Review an identity verification application."
	noindex
/>

<div class="mx-auto w-full max-w-7xl">
	<a
		href={resolve('admin/kyc')}
		class="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition hover:text-gold-700"
	>
		<Icon name="arrow-left" size={16} />
		Back to KYC queue
	</a>

	<div class="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
		<div class="flex items-start gap-3">
			<span
				class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-sm font-semibold text-gold-500"
			>
				{initials(memberName)}
			</span>
			<div>
				<div class="flex flex-wrap items-center gap-2">
					<p class="text-[0.62rem] font-semibold tracking-[0.14em] text-gold-700 uppercase">
						KYC review
					</p>
					<span
						class="rounded-full px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.06em] uppercase {kycStatusTone(
							application.status
						)}"
					>
						{application.status === 'approved'
							? 'Approved'
							: application.status === 'rejected'
								? 'Rejected'
								: 'Pending'}
					</span>
				</div>
				<h1 class="mt-1 text-2xl text-navy-900 sm:text-3xl">{memberName}</h1>
				<p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
					<span>{application.email ?? 'Email not provided'}</span>
					{#if data.member?.account_number}
						<span aria-hidden="true">·</span>
						<span class="font-mono">Account {data.member.account_number}</span>
					{/if}
					{#if application.submitted_at}
						<span aria-hidden="true">·</span>
						<span>Submitted {formatDateTime(application.submitted_at)}</span>
					{/if}
				</p>
			</div>
		</div>

		{#if data.documents.length > 0}
			<Button
				href={resolve(`admin/kyc/${application.user_id}/documents`)}
				variant="outline-dark"
				size="md"
				class="w-fit shrink-0"
			>
				<Icon name="download" size={15} />
				Download all (.zip)
			</Button>
		{/if}
	</div>

	<div
		class="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem]"
	>
		<div class="space-y-4">
			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Applicant details</h2>
					<span class="text-[0.62rem] font-semibold tracking-[0.1em] text-muted uppercase">
						Submitted information
					</span>
				</div>

				<div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Full name
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{application.full_name ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">Email</p>
						<p class="mt-0.5 text-sm font-medium break-all text-navy-900">
							{application.email ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">Phone</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{application.phone ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Date of birth
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{application.date_of_birth
								? formatLongDate(application.date_of_birth)
								: 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							State Security Number
						</p>
						<p class="mt-0.5 font-mono text-sm font-medium text-navy-900">
							{application.tax_id ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Account type
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{application.account_type ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">Title</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{application.title ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">Gender</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{application.gender ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Zip code
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{application.zip ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Employment
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{application.employment_type ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Annual income
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{application.annual_income_range ?? 'Not provided'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Document type
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{kycDocumentTypeLabel(application.document_type)}
						</p>
					</div>
					<div class="sm:col-span-2 lg:col-span-3">
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Address
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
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
					<div class="sm:col-span-2 lg:col-span-3">
						<div class="rounded-xl border border-line bg-cream-100/60 p-3.5">
							<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
								Next of kin
							</p>
							<p class="mt-1 text-sm font-medium text-navy-900">
								{application.kin_name ?? 'Not provided'}
								{#if application.kin_relationship}
									<span class="font-normal text-muted"> · {application.kin_relationship}</span>
								{/if}
								{#if application.kin_age !== null}
									<span class="font-normal text-muted"> · Age {application.kin_age}</span>
								{/if}
							</p>
							<p class="mt-1 text-xs leading-5 text-muted">
								{application.kin_address ?? 'Address not provided'}
							</p>
						</div>
					</div>
					<div class="sm:col-span-2 lg:col-span-3">
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Consent
						</p>
						<p class="mt-0.5 text-sm text-navy-900">
							{application.terms_accepted_at
								? `Terms accepted ${formatDateTime(application.terms_accepted_at)}`
								: 'Terms not recorded'}
						</p>
					</div>
				</div>
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h2 class="text-lg text-navy-900">Uploaded documents</h2>
						<p class="mt-0.5 text-xs text-muted">
							{data.documents.length}
							{data.documents.length === 1 ? 'document' : 'documents'} on file. Links expire after five
							minutes.
						</p>
					</div>
					{#if data.documents.length > 0}
						<a
							href={resolve(`admin/kyc/${application.user_id}/documents`)}
							class="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-gold-700 transition hover:text-navy-900"
						>
							<Icon name="download" size={13} />
							Download all
						</a>
					{/if}
				</div>

				{#if data.documents.length === 0}
					<div
						class="mt-4 rounded-xl border border-dashed border-line bg-cream-100/50 px-5 py-10 text-center"
					>
						<Icon name="file-text" size={24} class="mx-auto text-muted" />
						<p class="mt-2 text-sm font-semibold text-navy-900">No documents on this application</p>
						<p class="mt-1 text-xs text-muted">
							Ask the member to upload the required documents again.
						</p>
					</div>
				{:else}
					<div class="mt-4 grid gap-3 sm:grid-cols-2">
						{#each data.documents as document (document.kind)}
							<AdminDocumentCard {document} />
						{/each}
					</div>
				{/if}
			</section>
		</div>

		<aside class="space-y-4 lg:sticky lg:top-24">
			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-start gap-3">
					<span
						class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg {isApproved
							? 'bg-sage-100 text-sage-700'
							: application.status === 'rejected'
								? 'bg-red-50 text-red-700'
								: 'bg-gold-100 text-gold-700'}"
					>
						<Icon
							name={isApproved
								? 'check-circle'
								: application.status === 'rejected'
									? 'alert-triangle'
									: 'clock'}
							size={19}
						/>
					</span>
					<div>
						<h2 class="text-lg text-navy-900">
							{isPending
								? 'Awaiting decision'
								: isApproved
									? 'Application approved'
									: 'Application rejected'}
						</h2>
						<p class="mt-1 text-xs leading-5 text-muted">
							{isPending
								? 'Check the details and documents before deciding. Approval unlocks transfers for this member.'
								: isApproved
									? 'Transfers are unlocked for this member.'
									: 'The member has been asked to correct the application.'}
						</p>
					</div>
				</div>

				{#if page.form?.message}
					<div
						class="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-red-800"
						role="alert"
					>
						{page.form.message}
					</div>
				{/if}

				{#if isPending}
					<div class="mt-5 space-y-4">
						<form
							method="POST"
							use:enhance={() => {
								submitting = 'approve';

								return async ({ update }) => {
									submitting = null;
									await update();
								};
							}}
						>
							<input type="hidden" name="decision" value="approve" />
							<Button
								type="submit"
								variant="primary"
								size="md"
								class="w-full"
								disabled={submitting !== null}
							>
								<Icon name="check" size={15} />
								{submitting === 'approve' ? 'Approving...' : 'Approve verification'}
							</Button>
						</form>

						<div class="border-t border-line pt-4">
							<form
								method="POST"
								class="space-y-2.5"
								use:enhance={() => {
									submitting = 'reject';

									return async ({ update }) => {
										submitting = null;
										await update();
									};
								}}
							>
								<input type="hidden" name="decision" value="reject" />
								<label for="kyc-reject-reason" class="block text-xs font-semibold text-navy-900">
									Rejection reason
								</label>
								<textarea
									id="kyc-reject-reason"
									name="reason"
									rows="3"
									maxlength="1000"
									required
									class="{controlClass} resize-y text-xs"
									placeholder="Tell the member what needs to be corrected."></textarea>
								<p class="text-[0.65rem] leading-5 text-muted">
									The member sees this reason and can update and resubmit.
								</p>
								<button
									type="submit"
									disabled={submitting !== null}
									class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
								>
									<Icon name="x" size={15} />
									{submitting === 'reject' ? 'Rejecting...' : 'Reject application'}
								</button>
							</form>
						</div>

						<div
							class="flex items-start gap-2 rounded-lg bg-cream-100 px-3 py-2.5 text-[0.65rem] leading-5 text-muted"
						>
							<Icon name="lock" size={12} class="mt-0.5 shrink-0 text-gold-600" />
							Your admin account and the review time are recorded with this decision.
						</div>
					</div>
				{:else}
					<dl class="mt-4 space-y-2.5 border-t border-line pt-4 text-xs">
						<div class="flex items-start justify-between gap-3">
							<dt class="text-muted">Reviewer</dt>
							<dd class="text-right font-semibold text-navy-900">
								{data.reviewerName ?? 'Not recorded'}
							</dd>
						</div>
						<div class="flex items-start justify-between gap-3">
							<dt class="text-muted">Reviewed</dt>
							<dd class="text-right font-semibold text-navy-900">
								{application.reviewed_at ? formatDateTime(application.reviewed_at) : 'Not recorded'}
							</dd>
						</div>
					</dl>

					{#if application.rejection_reason}
						<div
							class="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-5 text-red-800"
						>
							<p class="font-semibold">Rejection reason</p>
							<p class="mt-1">{application.rejection_reason}</p>
						</div>
					{/if}

					<Button href={resolve('admin/kyc')} variant="outline-dark" size="md" class="mt-4 w-full">
						Back to queue
					</Button>
				{/if}
			</section>
		</aside>
	</div>
</div>
