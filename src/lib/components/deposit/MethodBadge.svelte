<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { DepositMethod } from '#lib/types';

	interface Props {
		method: DepositMethod;
		size?: 'sm' | 'md' | 'lg';
	}

	let { method, size = 'md' }: Props = $props();

	const sizes = {
		sm: 'h-8 w-8 text-sm',
		md: 'h-10 w-10 text-lg',
		lg: 'h-12 w-12 text-xl'
	};

	const iconSizes = {
		sm: 15,
		md: 18,
		lg: 21
	};
</script>

{#if method === 'usdt'}
	<span
		class="flex shrink-0 items-center justify-center rounded-full bg-[#26a17b]/10 font-serif font-semibold text-[#1b7f5f] {sizes[
			size
		]}"
		aria-hidden="true"
	>
		₮
	</span>
{:else if method === 'bitcoin'}
	<span
		class="flex shrink-0 items-center justify-center rounded-full bg-[#f7931a]/10 font-serif font-semibold text-[#b45309] {sizes[
			size
		]}"
		aria-hidden="true"
	>
		₿
	</span>
{:else}
	<span
		class="flex shrink-0 items-center justify-center rounded-full bg-navy-900 text-gold-500 {sizes[
			size
		]}"
		aria-hidden="true"
	>
		<Icon name="landmark" size={iconSizes[size]} />
	</span>
{/if}
