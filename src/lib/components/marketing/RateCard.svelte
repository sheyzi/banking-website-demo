<script lang="ts">
	import { resolve } from '$app/paths';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { HomeRate } from '#lib/data/rates';

	interface Props {
		rate: HomeRate;
		featured?: boolean;
	}

	let { rate, featured = false }: Props = $props();
</script>

<a
	href={resolve(rate.href)}
	class="group flex h-full flex-col rounded-card border p-6 transition duration-300 hover:-translate-y-1 {featured
		? 'border-gold-500 bg-gold-500 text-navy-950 hover:bg-gold-500/95'
		: 'border-cream-50/10 bg-navy-900/55 text-cream-50 hover:border-gold-500/50'}"
>
	<div class="flex items-center justify-between gap-3">
		<Badge tone={featured ? 'navy' : 'gold'}>{rate.badge}</Badge>
		<Icon
			name="arrow-up-right"
			size={18}
			class="{featured
				? 'text-navy-900'
				: 'text-cream-100/45'} transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
		/>
	</div>

	<p class="mt-6 text-sm font-medium {featured ? 'text-navy-900/70' : 'text-cream-100/60'}">
		{rate.label}
	</p>
	<div class="mt-2 flex items-end gap-2">
		<span class="font-serif text-5xl leading-none tracking-[-0.04em]">{rate.rate}</span>
		<span class="pb-1 text-sm font-medium {featured ? 'text-navy-900/70' : 'text-cream-100/55'}">
			{rate.unit}
		</span>
	</div>
	<p class="mt-4 flex-1 text-sm {featured ? 'text-navy-900/75' : 'text-cream-100/65'}">
		{rate.note}
	</p>
</a>
