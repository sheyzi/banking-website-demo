<script lang="ts">
	import { onMount } from 'svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { kycStatusLabels } from '#lib/data/kyc';
	import type { KycSummary } from '#lib/types';
	import { kycProgress } from '#lib/utils/kyc';

	interface Props {
		kyc: KycSummary;
		onclose: () => void;
	}

	let { kyc, onclose }: Props = $props();

	let dialog: HTMLDivElement | undefined = $state();
	const progress = $derived(kycProgress(kyc.completed_steps));

	const title = $derived(
		kyc.status === 'not_started'
			? 'Verify your identity to send money'
			: kyc.status === 'draft'
				? 'Finish verifying your identity'
				: kyc.status === 'pending'
					? 'Verification is under review'
					: 'Verification needs your attention'
	);
	const description = $derived(
		kyc.status === 'not_started'
			? 'Local and international transfers unlock after your identity verification is approved.'
			: kyc.status === 'draft'
				? `Continue your application to unlock transfers. You are ${progress}% complete.`
				: kyc.status === 'pending'
					? 'A BMU banker is reviewing your identity documents. Transfers unlock after approval.'
					: kyc.rejection_reason
						? `Your verification was not approved: ${kyc.rejection_reason}`
						: 'Review your verification details and resubmit to unlock transfers.'
	);
	const ctaLabel = $derived(
		kyc.status === 'not_started'
			? 'Verify My Identity'
			: kyc.status === 'draft'
				? 'Continue Verification'
				: kyc.status === 'pending'
					? 'View Verification Status'
					: 'Review and Resubmit'
	);

	onMount(() => {
		dialog?.focus();
	});

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			onclose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div
	class="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
	role="presentation"
	onclick={onclose}
>
	<div
		bind:this={dialog}
		tabindex="-1"
		role="dialog"
		aria-modal="true"
		aria-labelledby="kyc-required-title"
		aria-describedby="kyc-required-description"
		class="w-full max-w-md rounded-2xl border border-line bg-cream-50 p-6 shadow-soft focus:outline-none sm:p-7"
		onclick={(event) => event.stopPropagation()}
		onkeydown={(event) => event.stopPropagation()}
	>
		<div class="flex items-start justify-between gap-3">
			<span class="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-gold-500">
				<Icon name="shield-check" size={22} />
			</span>
			<button
				type="button"
				class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-cream-200 hover:text-navy-900"
				aria-label="Close verification notice"
				onclick={onclose}
			>
				<Icon name="x" size={17} />
			</button>
		</div>

		<p
			class="mt-5 inline-flex rounded-full bg-gold-100 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.08em] text-gold-700 uppercase"
		>
			{kycStatusLabels[kyc.status]}
		</p>
		<h2 id="kyc-required-title" class="mt-3 text-2xl text-navy-900">{title}</h2>
		<p id="kyc-required-description" class="mt-2 text-sm leading-6 text-muted">
			{description}
		</p>

		{#if kyc.status === 'draft'}
			<div class="mt-4">
				<div class="flex items-center justify-between text-xs text-muted">
					<span>Verification progress</span>
					<span>{progress}%</span>
				</div>
				<div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream-200">
					<div class="h-full rounded-full bg-gold-500" style={`width: ${progress}%`}></div>
				</div>
			</div>
		{/if}

		<div class="mt-6 flex flex-col gap-3 sm:flex-row">
			<Button href="/dashboard/kyc" variant="gold" size="md" class="sm:flex-1">
				{ctaLabel}
				<Icon name="arrow-right" size={16} />
			</Button>
			<Button type="button" variant="outline-dark" size="md" onclick={onclose}>Not now</Button>
		</div>

		<p class="mt-4 text-center text-[0.68rem] leading-5 text-muted">
			The form will stay locked until your identity is verified.
		</p>
	</div>
</div>
