<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { ServiceFaq } from '#lib/data/services';

	interface Props {
		faqs: ServiceFaq[];
	}

	let { faqs }: Props = $props();
</script>

<div class="divide-y divide-line border-y border-line">
	{#each faqs as faq (faq.question)}
		<details class="group py-5">
			<summary
				class="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-medium text-navy-900"
			>
				<span>{faq.question}</span>
				<span
					class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-navy-800 transition group-open:rotate-180 group-open:border-gold-500 group-open:text-gold-700"
				>
					<Icon name="chevron-down" size={16} />
				</span>
			</summary>
			<p class="mt-3 max-w-2xl pr-10 text-sm leading-6 text-muted">{faq.answer}</p>
		</details>
	{/each}
</div>
