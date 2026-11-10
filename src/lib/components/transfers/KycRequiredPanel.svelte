<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { kycStatusDescriptions, kycStatusLabels } from '#lib/data/kyc';
	import type { KycSummary } from '#lib/types';
	import { formatKycDate, kycProgress } from '#lib/utils/kyc';

	interface Props {
		kyc: KycSummary;
	}

	let { kyc }: Props = $props();

	const progress = $derived(kycProgress(kyc.completed_steps));
	const ctaLabel = $derived(
		kyc.status === 'not_started'
			? 'Verify My Identity'
			: kyc.status === 'draft'
				? 'Continue Verification'
				: kyc.status === 'pending'
					? 'View Verification Status'
					: 'Review and Resubmit'
	);
	const title = $derived(
		kyc.status === 'not_started'
			? 'Identity verification is required'
			: kyc.status === 'draft'
				? 'Finish your identity verification'
				: kyc.status === 'pending'
					? 'Your identity verification is under review'
					: 'Your identity verification needs attention'
	);
</script>

<section
	class="mt-5 rounded-2xl border p-5 shadow-card sm:p-7 {kyc.status === 'rejected'
		? 'border-red-200 bg-red-50/60'
		: 'border-gold-500/30 bg-gold-100/40'}"
>
	<div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
		<div class="flex items-start gap-3">
			<span
				class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-500"
			>
				<Icon name="shield-check" size={20} />
			</span>
			<div>
				<div class="flex flex-wrap items-center gap-2">
					<h2 class="text-lg text-navy-900">{title}</h2>
					<span
						class="rounded-full px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.08em] uppercase {kyc.status ===
						'rejected'
							? 'bg-red-100 text-red-700'
							: 'bg-gold-100 text-gold-700'}"
					>
						{kycStatusLabels[kyc.status]}
					</span>
				</div>
				<p class="mt-2 max-w-2xl text-sm leading-6 text-muted">
					{kycStatusDescriptions[kyc.status]}
				</p>

				{#if kyc.status === 'draft'}
					<div class="mt-4 max-w-md">
						<div class="flex items-center justify-between text-xs text-muted">
							<span>Verification progress</span>
							<span>{progress}%</span>
						</div>
						<div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream-200">
							<div class="h-full rounded-full bg-gold-500" style={`width: ${progress}%`}></div>
						</div>
					</div>
				{/if}

				{#if kyc.status === 'pending' && kyc.submitted_at}
					<p class="mt-3 text-xs text-muted">Submitted {formatKycDate(kyc.submitted_at)}</p>
				{/if}

				{#if kyc.status === 'rejected' && kyc.rejection_reason}
					<p
						class="mt-3 rounded-lg border border-red-200 bg-cream-50 px-3 py-2 text-xs leading-5 text-red-800"
					>
						{kyc.rejection_reason}
					</p>
				{/if}
			</div>
		</div>

		<div class="shrink-0">
			<Button
				href="/dashboard/kyc"
				variant={kyc.status === 'rejected' ? 'primary' : 'gold'}
				size="md"
			>
				{ctaLabel}
				<Icon name="arrow-right" size={16} />
			</Button>
		</div>
	</div>

	<p class="mt-4 border-t border-navy-900/10 pt-3 text-xs leading-5 text-muted">
		Transfers stay locked until a BMU banker approves your identity verification.
	</p>
</section>
