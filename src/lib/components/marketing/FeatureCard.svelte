<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';

	interface Props {
		icon: IconName;
		title: string;
		description: string;
		tone?: 'light' | 'cream' | 'navy';
	}

	let { icon, title, description, tone = 'light' }: Props = $props();

	const tones = {
		light: 'border-line bg-cream-50',
		cream: 'border-line/70 bg-cream-100',
		navy: 'border-cream-50/10 bg-navy-900'
	};

	const iconTones = {
		light: 'bg-navy-900 text-gold-500',
		cream: 'bg-navy-900 text-gold-500',
		navy: 'bg-gold-500 text-navy-950'
	};
</script>

<div class="rounded-card border p-6 {tones[tone]}">
	<span class="flex h-10 w-10 items-center justify-center rounded-lg {iconTones[tone]}">
		<Icon name={icon} size={19} />
	</span>
	<h3 class="mt-4 text-lg {tone === 'navy' ? 'text-cream-50' : 'text-navy-900'}">{title}</h3>
	<p class="mt-2 text-sm leading-6 {tone === 'navy' ? 'text-cream-100/65' : 'text-muted'}">
		{description}
	</p>
</div>
