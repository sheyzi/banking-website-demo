<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		tone?: 'gold' | 'neutral' | 'navy';
		class?: string;
		children: Snippet;
	}

	let { tone = 'gold', class: className = '', children }: Props = $props();

	const tones = {
		gold: 'bg-gold-100 text-gold-700',
		neutral: 'bg-cream-100 text-navy-800',
		navy: 'bg-navy-900 text-cream-50'
	};
</script>

<span
	class="inline-flex items-center rounded-full px-3 py-1 text-[0.65rem] font-semibold tracking-[0.14em] uppercase {tones[
		tone
	]} {className}"
>
	{@render children()}
</span>
