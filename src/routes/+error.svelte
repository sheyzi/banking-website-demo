<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '#lib/components/brand/Logo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { site } from '#lib/data/site';
	import { getSiteContact } from '#lib/site-contact';

	const contact = getSiteContact();
	const isNotFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{isNotFound ? 'Page not found' : 'Something went wrong'} | BMU Bank</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="flex min-h-screen flex-col bg-navy-950 text-cream-50">
	<div class="p-6 sm:p-10">
		<a href={resolve('')} aria-label="BMU Bank home">
			<Logo tone="light" size="md" />
		</a>
	</div>

	<main class="flex flex-1 items-center justify-center px-6 py-16">
		<div class="max-w-xl text-center">
			<p class="font-serif text-7xl leading-none text-gold-500">{page.status}</p>
			<h1 class="mt-5 text-4xl leading-tight sm:text-5xl">
				{isNotFound ? 'This page took a wrong turn.' : 'Something went wrong on our end.'}
			</h1>
			<p class="mt-5 text-base leading-7 text-cream-100/70">
				{isNotFound
					? 'The page you are looking for may have moved, or the address may be incorrect. Let us help you get back on track.'
					: 'We could not load this page. Please try again, or contact us if the problem continues.'}
			</p>

			<div class="mt-8 flex flex-wrap justify-center gap-3">
				<Button href={resolve('')} variant="gold" size="lg">Back to Home</Button>
				<Button href="/contact" variant="outline-light" size="lg">Contact Us</Button>
			</div>

			<p class="mt-8 flex items-center justify-center gap-2 text-xs text-cream-100/45">
				<Icon name="mail" size={14} />
				<span>
					If you followed a link from BMU, tell us at
					<a
						rel="external"
						href={contact.email.href}
						class="font-medium text-cream-100/70 hover:text-gold-500"
					>
						{contact.email.display}
					</a>.
				</span>
			</p>
		</div>
	</main>

	<div class="border-t border-cream-50/10 px-6 py-5 text-center text-xs text-cream-100/40">
		© 2026 BMU Bank. {site.memberFdic}. {site.equalHousing}.
	</div>
</div>
