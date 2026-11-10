<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Container from '#lib/components/ui/Container.svelte';

	interface Props {
		title: string;
		description: string;
		primaryLabel?: string;
		primaryHref?: string;
		secondaryLabel?: string;
		secondaryHref?: string;
	}

	let {
		title,
		description,
		primaryLabel = 'Open an Account',
		primaryHref = '/register',
		secondaryLabel = 'Talk to a Banker',
		secondaryHref = '/contact'
	}: Props = $props();
</script>

<section class="bg-cream-100 py-16 sm:py-20">
	<Container>
		<div
			class="relative overflow-hidden rounded-3xl bg-navy-900 px-7 py-10 text-cream-50 shadow-soft sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-14 lg:py-14"
		>
			<div
				class="pointer-events-none absolute -top-20 right-0 h-64 w-64 rounded-full bg-gold-500/15 blur-3xl"
			></div>
			<div
				class="pointer-events-none absolute right-8 bottom-0 h-24 w-24 rounded-full border border-gold-500/15"
			></div>

			<div class="relative max-w-2xl">
				<h2 class="text-3xl leading-tight sm:text-4xl">{title}</h2>
				<p class="mt-4 text-sm leading-6 text-cream-100/70 sm:text-base sm:leading-7">
					{description}
				</p>
			</div>

			<div class="relative mt-8 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
				<Button href={primaryHref} variant="gold" size="md">{primaryLabel}</Button>
				<Button href={secondaryHref} variant="outline-light" size="md">{secondaryLabel}</Button>
			</div>
		</div>
	</Container>
</section>
