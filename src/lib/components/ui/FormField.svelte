<script lang="ts">
	import type { Snippet } from 'svelte';
	import { labelClass } from './control';

	interface Props {
		label: string;
		for: string;
		required?: boolean;
		hint?: string;
		error?: string;
		class?: string;
		children: Snippet;
	}

	let {
		label,
		for: id,
		required = false,
		hint,
		error,
		class: className = '',
		children
	}: Props = $props();
</script>

<div class={className}>
	<label class={labelClass} for={id}>
		{label}
		{#if required}
			<span class="ml-1 text-gold-700" aria-hidden="true">*</span>
		{/if}
	</label>
	<div class="mt-2">
		{@render children()}
	</div>
	{#if error}
		<p id="{id}-error" class="mt-2 text-sm text-red-700">{error}</p>
	{:else if hint}
		<p id="{id}-hint" class="mt-2 text-xs leading-5 text-muted">{hint}</p>
	{/if}
</div>
