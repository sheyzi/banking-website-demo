<script lang="ts">
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Service } from '#lib/data/services';

	interface Props {
		service: Service;
	}

	let { service }: Props = $props();
</script>

<a
	href={resolve(service.slug)}
	class="group flex h-full flex-col rounded-card border border-line bg-cream-50 p-6 transition duration-300 hover:-translate-y-1 hover:border-gold-500/60 hover:shadow-card"
>
	<span
		class="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-gold-500 transition group-hover:bg-navy-800"
	>
		<Icon name={service.icon} size={21} />
	</span>
	<h3 class="mt-5 text-xl text-navy-900">{service.navLabel}</h3>
	<p class="mt-2 flex-1 text-sm leading-6 text-muted">{service.description}</p>
	<span class="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900">
		Learn more
		<Icon
			name="arrow-right"
			size={16}
			class="text-gold-600 transition group-hover:translate-x-0.5"
		/>
	</span>
</a>
