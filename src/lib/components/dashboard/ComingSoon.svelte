<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';

	interface Props {
		title: string;
		description: string;
		icon: IconName;
		backHref?: 'dashboard' | 'dashboard/transfers';
		backLabel?: string;
	}

	let {
		title,
		description,
		icon,
		backHref = 'dashboard',
		backLabel = 'Back to dashboard'
	}: Props = $props();
</script>

<div class="mx-auto max-w-3xl">
	<div class="rounded-card border border-line bg-cream-50 p-8 text-center shadow-card sm:p-12">
		<span
			class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-gold-500"
		>
			<Icon name={icon} size={25} />
		</span>
		<p
			class="mt-6 inline-flex rounded-full bg-gold-100 px-3 py-1 text-[0.62rem] font-semibold tracking-[0.14em] text-gold-700 uppercase"
		>
			Coming next
		</p>
		<h1 class="mt-4 text-3xl leading-tight text-navy-900">{title}</h1>
		<p class="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">{description}</p>
		<div class="mt-7">
			<Button href={`/${backHref}`} variant="outline-dark" size="md">
				<Icon name="arrow-left" size={16} />
				{backLabel}
			</Button>
		</div>
	</div>
</div>
