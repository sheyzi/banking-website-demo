<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AdminDocumentCard from '#lib/components/admin/AdminDocumentCard.svelte';
	import AdminMemberSnapshot from '#lib/components/admin/AdminMemberSnapshot.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { reviewDecisionLabel, reviewDecisionTone } from '#lib/utils/admin';
	import { formatCents, formatCryptoAmount, formatDateTime } from '#lib/utils/format';
	import { depositMethodLabel, depositNetworkLabel } from '#lib/utils/transactions';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let submitting = $state<'approve' | 'reject' | null>(null);

	const transaction = $derived(data.transaction);
	const metadata = $derived(transaction.metadata);
	const isPending = $derived(transaction.status === 'pending');
	const isApproved = $derived(transaction.status === 'completed');
	const cryptoAmount = $derived(
		metadata.crypto_asset && typeof metadata.crypto_amount === 'number'
			? formatCryptoAmount(metadata.crypto_amount, metadata.crypto_asset)
			: null
	);
</script>

<Seo
	title={`Deposit Review: ${transaction.reference} | BMU Admin`}
	description="Review an incoming deposit and payment proof."
	noindex
/>

<div class="mx-auto w-full max-w-7xl">
	<a
		href={resolve('admin/deposits')}
		class="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition hover:text-gold-700"
	>
		<Icon name="arrow-left" size={16} />
		Back to deposit queue
	</a>

	<div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
		<div>
			<div class="flex flex-wrap items-center gap-2">
				<p class="text-[0.62rem] font-semibold tracking-[0.14em] text-gold-700 uppercase">
					Deposit review
				</p>
				{#if isPending}
					<StatusBadge status="pending" />
				{:else}
					<span
						class="rounded-full px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.06em] uppercase {reviewDecisionTone(
							transaction.status
						)}"
					>
						{reviewDecisionLabel(transaction.status)}
					</span>
				{/if}
			</div>
			<h1 class="mt-1 text-2xl text-navy-900 sm:text-3xl">
				{data.member?.full_name ?? 'BMU member'}
			</h1>
			<p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
				{#if data.member?.account_number}
					<span class="font-mono">Account {data.member.account_number}</span>
					<span aria-hidden="true">·</span>
				{/if}
				<span class="font-mono">{transaction.reference}</span>
				<span aria-hidden="true">·</span>
				<span>Submitted {formatDateTime(transaction.created_at)}</span>
			</p>
		</div>
		<p class="font-serif text-3xl text-navy-900 sm:text-4xl">
			{formatCents(transaction.amount_cents)}
		</p>
	</div>

	<div
		class="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem]"
	>
		<div class="space-y-4">
			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Payment details</h2>
					<span class="text-[0.62rem] font-semibold tracking-[0.1em] text-muted uppercase">
						{depositMethodLabel(transaction.method)}
					</span>
				</div>

				<div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">Amount</p>
						<p class="mt-0.5 text-sm font-semibold text-navy-900">
							{formatCents(transaction.amount_cents)}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">Method</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{depositMethodLabel(transaction.method)}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Network
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{depositNetworkLabel(transaction.network) || 'Not applicable'}
						</p>
					</div>
					<div class="sm:col-span-2">
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Description
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">{transaction.description}</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Category
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">{transaction.category}</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Submitted
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{formatDateTime(transaction.created_at)}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Reviewed
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{transaction.settled_at ? formatDateTime(transaction.settled_at) : 'Not reviewed'}
						</p>
					</div>
					<div>
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Reviewer
						</p>
						<p class="mt-0.5 text-sm font-medium text-navy-900">
							{data.reviewerName ?? 'Not reviewed'}
						</p>
					</div>
					<div class="sm:col-span-2">
						<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
							Reference
						</p>
						<p class="mt-0.5 font-mono text-sm font-medium break-all text-navy-900">
							{transaction.reference}
						</p>
					</div>
					{#if cryptoAmount || metadata.crypto_network}
						<div>
							<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
								Crypto amount
							</p>
							<p class="mt-0.5 text-sm font-medium text-navy-900">
								{cryptoAmount ?? 'Not recorded'}
							</p>
						</div>
					{/if}
					{#if typeof metadata.crypto_rate_cents === 'number'}
						<div>
							<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase">
								Conversion rate
							</p>
							<p class="mt-0.5 text-sm font-medium text-navy-900">
								{formatCents(metadata.crypto_rate_cents)} per {metadata.crypto_asset ?? 'unit'}
							</p>
						</div>
					{/if}
				</div>

				{#if transaction.review_note}
					<div
						class="mt-4 rounded-lg border px-3.5 py-3 text-xs leading-5 {isApproved
							? 'border-line bg-cream-100 text-muted'
							: 'border-red-200 bg-red-50 text-red-800'}"
					>
						<p class="font-semibold">Review note</p>
						<p class="mt-1">{transaction.review_note}</p>
						{#if !isApproved}
							<p class="mt-1 text-[0.65rem] text-red-700">
								This note is visible to the member on the failed deposit.
							</p>
						{/if}
					</div>
				{/if}
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-center justify-between gap-3">
					<div>
						<h2 class="text-lg text-navy-900">Payment proof</h2>
						<p class="mt-0.5 text-xs text-muted">
							Check the proof against the amount, method, and reference.
						</p>
					</div>
					<Icon name="file-text" size={18} class="text-gold-600" />
				</div>

				{#if data.proof}
					<div class="mt-4 max-w-md">
						<AdminDocumentCard document={data.proof} />
					</div>
				{:else}
					<div
						class="mt-4 rounded-xl border border-dashed border-line bg-cream-100/50 px-5 py-9 text-center"
					>
						<Icon name="file-text" size={24} class="mx-auto text-muted" />
						<p class="mt-2 text-sm font-semibold text-navy-900">No proof attached</p>
						<p class="mt-1 text-xs text-muted">
							Ask the member to upload payment proof before approving.
						</p>
					</div>
				{/if}
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Member balances</h2>
					<span class="text-[0.62rem] font-semibold tracking-[0.1em] text-muted uppercase">
						Live ledger
					</span>
				</div>
				<div class="mt-4">
					<AdminMemberSnapshot summary={data.summary} />
				</div>
			</section>
		</div>

		<aside class="space-y-4 lg:sticky lg:top-24">
			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
				<div class="flex items-start gap-3">
					<span
						class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg {isApproved
							? 'bg-sage-100 text-sage-700'
							: transaction.status === 'failed'
								? 'bg-red-50 text-red-700'
								: 'bg-gold-100 text-gold-700'}"
					>
						<Icon
							name={isApproved
								? 'check-circle'
								: transaction.status === 'failed'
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
									? 'Deposit approved'
									: 'Deposit rejected'}
						</h2>
						<p class="mt-1 text-xs leading-5 text-muted">
							{isPending
								? 'Verify the proof before approving. Approval credits the member immediately.'
								: isApproved
									? 'The amount has been added to the member available balance.'
									: 'The deposit is marked failed and was not credited.'}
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
					<form
						method="POST"
						class="mt-5 space-y-3"
						use:enhance={({ submitter }) => {
							submitting =
								(submitter as HTMLButtonElement | null)?.value === 'reject' ? 'reject' : 'approve';

							return async ({ update }) => {
								submitting = null;
								await update();
							};
						}}
					>
						<label for="deposit-review-note" class="block text-xs font-semibold text-navy-900">
							Review note
						</label>
						<textarea
							id="deposit-review-note"
							name="reason"
							rows="3"
							maxlength="1000"
							class="{controlClass} resize-y text-xs"
							placeholder="Optional when approving. Required to reject."></textarea>
						<p class="text-[0.65rem] leading-5 text-muted">
							A rejection note is shown to the member with the failed deposit. It is stored in the
							audit trail either way.
						</p>

						<button
							type="submit"
							name="decision"
							value="approve"
							disabled={submitting !== null}
							class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
						>
							<Icon name="check" size={15} />
							{submitting === 'approve' ? 'Approving...' : 'Approve deposit'}
						</button>
						<button
							type="submit"
							name="decision"
							value="reject"
							disabled={submitting !== null}
							class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
						>
							<Icon name="x" size={15} />
							{submitting === 'reject' ? 'Rejecting...' : 'Reject deposit'}
						</button>

						<div
							class="flex items-start gap-2 rounded-lg bg-cream-100 px-3 py-2.5 text-[0.65rem] leading-5 text-muted"
						>
							<Icon name="lock" size={12} class="mt-0.5 shrink-0 text-gold-600" />
							Your admin account and the review time are recorded with this decision.
						</div>
					</form>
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
								{transaction.settled_at ? formatDateTime(transaction.settled_at) : 'Not recorded'}
							</dd>
						</div>
						<div class="flex items-start justify-between gap-3">
							<dt class="text-muted">Decision</dt>
							<dd class="text-right font-semibold text-navy-900">
								{reviewDecisionLabel(transaction.status)}
							</dd>
						</div>
					</dl>

					<a
						href={resolve('admin/deposits')}
						class="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-navy-900/20 px-4 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-navy-900/45 hover:bg-navy-900/5"
					>
						Back to queue
					</a>
				{/if}
			</section>
		</aside>
	</div>
</div>
