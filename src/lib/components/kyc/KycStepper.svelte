<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { kycSteps } from '#lib/data/kyc';
	import type { KycStep } from '#lib/types';
	import { kycProgress, kycStepIndex } from '#lib/utils/kyc';

	interface Props {
		step: KycStep;
		completedSteps: KycStep[];
		onstep: (step: KycStep) => void;
	}

	let { step, completedSteps, onstep }: Props = $props();

	const currentIndex = $derived(kycStepIndex(step));
	const progress = $derived(kycProgress(completedSteps));
	const current = $derived(kycSteps[currentIndex] ?? kycSteps[0]);

	function canVisit(target: KycStep) {
		const index = kycStepIndex(target);
		return index <= currentIndex || completedSteps.includes(target);
	}
</script>

<div class="rounded-xl border border-line bg-cream-100/60 px-4 py-4 sm:px-5">
	<div class="flex items-center justify-between gap-3 text-xs">
		<p class="text-muted">Step {currentIndex + 1} of {kycSteps.length}</p>
		<p class="font-semibold text-navy-900">{progress}% complete</p>
	</div>
	<div class="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
		<div class="h-full rounded-full bg-gold-500 transition-all" style={`width: ${progress}%`}></div>
	</div>

	<ol class="mt-4 hidden grid-cols-7 gap-1 sm:grid">
		{#each kycSteps as item, index (item.id)}
			{@const visited = canVisit(item.id)}
			{@const completed = completedSteps.includes(item.id)}
			{@const active = item.id === step}
			<li>
				<button
					type="button"
					class="flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-lg px-1 py-2 text-center transition disabled:cursor-not-allowed disabled:opacity-40 {active
						? 'bg-cream-50'
						: 'hover:bg-cream-50/70'}"
					disabled={!visited}
					aria-current={active ? 'step' : undefined}
					onclick={() => onstep(item.id)}
				>
					<span
						class="flex h-7 w-7 items-center justify-center rounded-full text-[0.68rem] font-semibold {completed
							? 'bg-sage-100 text-sage-700'
							: active
								? 'bg-navy-900 text-gold-500'
								: 'bg-cream-200 text-muted'}"
					>
						{#if completed}
							<Icon name="check" size={13} />
						{:else}
							{index + 1}
						{/if}
					</span>
					<span class="text-[0.62rem] font-medium {active ? 'text-navy-900' : 'text-muted'}">
						{item.short}
					</span>
				</button>
			</li>
		{/each}
	</ol>

	<p class="mt-3 text-sm font-semibold text-navy-900 sm:hidden">{current.label}</p>
</div>
