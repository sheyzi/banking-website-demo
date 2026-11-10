<script lang="ts">
	interface Props {
		title: string;
		description?: string;
		align?: 'left' | 'center';
		tone?: 'dark' | 'light';
		class?: string;
	}

	let {
		title,
		description,
		align = 'left',
		tone = 'dark',
		class: className = ''
	}: Props = $props();
</script>

<div class="{align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} {className}">
	<h2
		class="text-3xl leading-[1.12] sm:text-4xl lg:text-[2.75rem] {tone === 'light'
			? 'text-cream-50'
			: 'text-navy-900'}"
	>
		{title}
	</h2>
	{#if description}
		<p class="mt-5 text-base leading-7 {tone === 'light' ? 'text-cream-100/75' : 'text-muted'}">
			{description}
		</p>
	{/if}
</div>
