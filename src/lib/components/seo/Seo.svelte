<script lang="ts">
	import { page } from '$app/state';

	interface Props {
		title: string;
		description: string;
		image?: string;
		type?: 'website' | 'article';
		noindex?: boolean;
	}

	let {
		title,
		description,
		image = '/images/hero-banking.jpg',
		type = 'website',
		noindex = false
	}: Props = $props();

	const siteUrl = 'https://bmubank.example';
	const fullTitle = $derived(title.includes('BMU') ? title : `${title} | BMU Bank`);
	const canonical = $derived(new URL(page.url.pathname, siteUrl).href);
	const imageUrl = $derived(new URL(image, siteUrl).href);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	{#if noindex}
		<meta name="robots" content="noindex, nofollow" />
	{/if}
	<meta property="og:site_name" content="BMU Bank" />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content={type} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={imageUrl} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
</svelte:head>
