<script lang="ts">
	import type { Snippet } from 'svelte';
	import Container from '#lib/components/ui/Container.svelte';

	interface Props {
		title: string;
		description: string;
		image?: string;
		imageAlt?: string;
		compact?: boolean;
		children?: Snippet;
	}

	let { title, description, image, imageAlt = '', compact = false, children }: Props = $props();
</script>

<section
	class="relative overflow-hidden bg-navy-950 text-cream-50 {compact
		? 'pt-32 pb-14 lg:pt-40 lg:pb-20'
		: 'pt-32 pb-20 lg:pt-40 lg:pb-28'}"
>
	<div
		class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(198,161,91,0.17),transparent_38%),radial-gradient(circle_at_82%_82%,rgba(26,71,105,0.55),transparent_44%)]"
	></div>
	<div
		class="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,#f7f5f0_1px,transparent_1px),linear-gradient(to_bottom,#f7f5f0_1px,transparent_1px)] [background-size:64px_64px] opacity-[0.045]"
	></div>
	<div
		class="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent"
	></div>

	<Container class="relative">
		<div class="grid items-center gap-12 {image ? 'lg:grid-cols-[1.05fr_0.95fr]' : ''}">
			<div class="max-w-2xl">
				<h1
					class="leading-[1.06] {compact
						? 'text-4xl sm:text-5xl'
						: 'text-4xl sm:text-5xl lg:text-6xl'}"
				>
					{title}
				</h1>
				<p class="mt-6 max-w-xl text-base leading-7 text-cream-100/75 sm:text-lg sm:leading-8">
					{description}
				</p>
				{#if children}
					<div class="mt-8 flex flex-wrap items-center gap-3">
						{@render children()}
					</div>
				{/if}
			</div>

			{#if image}
				<div class="relative lg:pl-6">
					<div class="absolute -inset-3 rounded-[1.75rem] border border-gold-500/20"></div>
					<img
						src={image}
						alt={imageAlt}
						class="relative aspect-[4/3] w-full rounded-2xl object-cover"
						loading="eager"
					/>
					<div
						class="absolute -bottom-5 left-4 flex items-center gap-2 rounded-lg border border-line bg-cream-50 px-4 py-3 text-xs font-semibold tracking-[0.08em] text-navy-900 shadow-soft sm:left-8"
					>
						<span class="h-1.5 w-1.5 rounded-full bg-gold-500"></span>
						SACRAMENTO, CA · SINCE 1998
					</div>
				</div>
			{/if}
		</div>
	</Container>
</section>
