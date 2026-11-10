<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import type { AdminQueueTab } from '#lib/types';

	interface Props {
		action: string;
		tab: AdminQueueTab;
		q: string;
		placeholder: string;
		resetHref: string;
	}

	let { action, tab, q, placeholder, resetHref }: Props = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<form method="GET" {action} class="flex flex-col gap-2 sm:flex-row sm:items-center">
	{#if tab === 'reviewed'}
		<input type="hidden" name="tab" value="reviewed" />
	{/if}
	<label class="relative block w-full sm:max-w-sm">
		<span class="sr-only">Search queue</span>
		<span class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">
			<Icon name="search" size={15} />
		</span>
		<input
			type="search"
			name="q"
			value={q}
			{placeholder}
			class="{controlClass} py-2.5 pl-10 text-sm"
		/>
	</label>
	<button
		type="submit"
		class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-navy-800"
	>
		Search
	</button>
	{#if q}
		<a
			href={resetHref}
			class="text-center text-sm font-semibold text-gold-700 transition hover:text-navy-900"
		>
			Reset
		</a>
	{/if}
</form>
<!-- eslint-enable svelte/no-navigation-without-resolve -->
