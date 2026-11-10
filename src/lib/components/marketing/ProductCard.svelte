<script lang="ts">
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { ServiceProduct } from '#lib/data/services';

	interface Props {
		product: ServiceProduct;
		ctaLabel?: string;
		ctaHref?: 'register' | 'contact';
	}

	let { product, ctaLabel = 'Open an Account', ctaHref = 'register' }: Props = $props();
</script>

<article
	class="flex h-full flex-col rounded-card border border-line bg-cream-50 p-6 transition duration-300 hover:border-gold-500/50 hover:shadow-card sm:p-7"
>
	<div class="flex items-start justify-between gap-5">
		<h3 class="text-xl leading-snug text-navy-900">{product.name}</h3>
		<div class="shrink-0 text-right">
			<p class="font-serif text-2xl leading-none text-navy-900">{product.highlight}</p>
			<p class="mt-1.5 text-[0.6rem] font-semibold tracking-[0.15em] text-gold-700 uppercase">
				{product.highlightLabel}
			</p>
		</div>
	</div>

	<p class="mt-3 text-sm leading-6 text-muted">{product.description}</p>

	<ul class="mt-5 flex-1 space-y-2.5 border-t border-line pt-5">
		{#each product.features as feature (feature)}
			<li class="flex items-start gap-2.5 text-sm leading-5 text-navy-800">
				<Icon name="check" size={16} class="mt-0.5 shrink-0 text-gold-600" />
				<span>{feature}</span>
			</li>
		{/each}
	</ul>

	<a
		href={resolve(ctaHref)}
		class="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-700"
	>
		{ctaLabel}
		<Icon name="arrow-right" size={16} />
	</a>
</article>
