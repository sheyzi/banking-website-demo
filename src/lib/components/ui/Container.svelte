<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		size?: 'default' | 'narrow' | 'wide';
		class?: string;
		children: Snippet;
	}

	let { size = 'default', class: className = '', children }: Props = $props();

	const widths = {
		default: 'max-w-7xl',
		narrow: 'max-w-3xl',
		wide: 'max-w-[90rem]'
	};
</script>

<div class="mx-auto w-full {widths[size]} px-5 sm:px-8 lg:px-10 {className}">
	{@render children()}
</div>
