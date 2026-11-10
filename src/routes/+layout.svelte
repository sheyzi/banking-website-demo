<script lang="ts">
	import './layout.css';
	import '@fontsource/inter/latin-400.css';
	import '@fontsource/inter/latin-500.css';
	import '@fontsource/inter/latin-600.css';
	import '@fontsource/inter/latin-700.css';
	import '@fontsource/source-serif-4/latin-400.css';
	import '@fontsource/source-serif-4/latin-400-italic.css';
	import '@fontsource/source-serif-4/latin-600.css';
	import '@fontsource/source-serif-4/latin-700.css';
	import { onMount, setContext } from 'svelte';
	import { Toaster } from 'svelte-sonner';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	setContext('site-contact', () => data.siteContact);

	onMount(() => {
		if (
			window.location.hash.includes('type=recovery') &&
			window.location.pathname !== '/account/reset-password'
		) {
			window.location.replace(`/account/reset-password${window.location.hash}`);
		}
	});
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<meta name="theme-color" content="#0a2540" />
</svelte:head>

{@render children()}

<Toaster
	position="bottom-right"
	theme="light"
	offset={{ bottom: '24px', right: '24px' }}
	mobileOffset={{ bottom: '16px', right: '16px' }}
	visibleToasts={2}
	gap={12}
	duration={4500}
	closeButton={false}
	containerAriaLabel="Notifications"
/>
