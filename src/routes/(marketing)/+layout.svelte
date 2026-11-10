<script lang="ts">
	import CookieBanner from '#lib/components/layout/CookieBanner.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import Header from '#lib/components/layout/Header.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<a
	href="#main-content"
	class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream-50"
>
	Skip to content
</a>

<div id="top">
	<Header user={data.user} />
	<main id="main-content">
		{@render children()}
	</main>
	<Footer />
	<CookieBanner />
</div>
