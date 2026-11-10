<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Testimonial } from '#lib/data/testimonials';

	interface Props {
		testimonial: Testimonial;
	}

	let { testimonial }: Props = $props();

	const initials = $derived(
		testimonial.name
			.split(' ')
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
	);
</script>

<figure class="flex h-full flex-col rounded-card border border-line bg-cream-50 p-6 sm:p-7">
	<div class="flex gap-1 text-gold-500" aria-label="5 out of 5 stars">
		{#each [1, 2, 3, 4, 5] as star (star)}
			<Icon name="star" size={15} />
		{/each}
	</div>
	<blockquote class="mt-5 flex-1 font-serif text-lg leading-7 text-navy-900">
		"{testimonial.quote}"
	</blockquote>
	<figcaption class="mt-6 flex items-center gap-3 border-t border-line pt-5">
		<span
			class="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold tracking-[0.08em] text-gold-500"
		>
			{initials}
		</span>
		<span>
			<span class="block text-sm font-semibold text-navy-900">{testimonial.name}</span>
			<span class="mt-0.5 block text-xs text-muted">{testimonial.detail}</span>
		</span>
	</figcaption>
</figure>
