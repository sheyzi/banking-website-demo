<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { User } from '@supabase/supabase-js';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import { clickOutside } from '#lib/actions/clickOutside';
	import Logo from '#lib/components/brand/Logo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { primaryNav, type NavPath } from '#lib/data/navigation';
	import { services } from '#lib/data/services';
	import { getSiteContact } from '#lib/site-contact';

	interface Props {
		user?: User | null;
	}

	let { user = null }: Props = $props();

	const contact = getSiteContact();

	let scrolled = $state(false);
	let servicesOpen = $state(false);
	let mobileOpen = $state(false);

	const solid = $derived(scrolled || servicesOpen || mobileOpen);
	const servicesActive = $derived(
		services.some((service) => page.url.pathname === `/${service.slug}`)
	);

	onMount(() => {
		const updateScroll = () => {
			scrolled = window.scrollY > 24;
		};

		updateScroll();
		window.addEventListener('scroll', updateScroll, { passive: true });

		return () => window.removeEventListener('scroll', updateScroll);
	});

	$effect(() => {
		if (typeof document === 'undefined') return;
		document.body.style.overflow = mobileOpen ? 'hidden' : '';

		return () => {
			document.body.style.overflow = '';
		};
	});

	function isActive(href: NavPath) {
		const target = `/${href.split('#')[0]}`;
		return target === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(target);
	}

	function closeMenus() {
		servicesOpen = false;
		mobileOpen = false;
	}
</script>

<header
	class="fixed inset-x-0 top-0 z-50 transition-colors duration-300 {solid
		? 'border-b border-line bg-cream-50/95 text-navy-900 shadow-[0_8px_30px_-24px_rgba(6,23,44,0.45)] backdrop-blur-md'
		: 'bg-transparent text-cream-50'}"
>
	<div
		class="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"
	>
		<a href={resolve('')} aria-label="BMU Bank home" onclick={closeMenus}>
			<Logo tone={solid ? 'dark' : 'light'} size="md" />
		</a>

		<nav class="hidden items-center gap-8 lg:flex" aria-label="Primary">
			{#each primaryNav as item (item.label)}
				{#if item.children}
					<div class="relative" use:clickOutside={() => (servicesOpen = false)}>
						<button
							type="button"
							class="flex items-center gap-1.5 text-sm font-medium transition hover:text-gold-500 {servicesActive
								? 'text-gold-500'
								: ''}"
							aria-expanded={servicesOpen}
							aria-haspopup="true"
							onclick={() => (servicesOpen = !servicesOpen)}
						>
							{item.label}
							<Icon
								name="chevron-down"
								size={15}
								class="transition-transform duration-200 {servicesOpen ? 'rotate-180' : ''}"
							/>
						</button>

						{#if servicesOpen}
							<div
								transition:fly={{ y: -6, duration: 160 }}
								class="absolute top-full left-1/2 mt-5 w-[25rem] -translate-x-1/2 rounded-2xl border border-line bg-cream-50 p-2 text-navy-900 shadow-soft"
							>
								{#each item.children as child (child.href)}
									<a
										href={resolve(child.href)}
										class="group flex items-start gap-3 rounded-xl px-3 py-3 transition hover:bg-cream-100"
										onclick={closeMenus}
									>
										<span
											class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
										>
											<Icon name={child.icon} size={18} />
										</span>
										<span class="min-w-0">
											<span class="block text-sm font-semibold text-navy-900">{child.label}</span>
											<span class="mt-0.5 block text-xs leading-5 text-muted"
												>{child.description}</span
											>
										</span>
										<Icon
											name="arrow-up-right"
											size={16}
											class="mt-1 ml-auto shrink-0 text-muted transition group-hover:text-navy-900"
										/>
									</a>
								{/each}
							</div>
						{/if}
					</div>
				{:else}
					<a
						href={resolve(item.href)}
						aria-current={isActive(item.href) ? 'page' : undefined}
						class="relative text-sm font-medium transition hover:text-gold-500 {isActive(item.href)
							? 'text-gold-500'
							: ''}"
					>
						{item.label}
					</a>
				{/if}
			{/each}
		</nav>

		<div class="hidden items-center gap-5 lg:flex">
			{#if user}
				<Button href="/dashboard" variant={solid ? 'primary' : 'gold'} size="sm">Dashboard</Button>
			{:else}
				<a href={resolve('login')} class="text-sm font-semibold transition hover:text-gold-500"
					>Login</a
				>
				<Button href="/register" variant={solid ? 'primary' : 'gold'} size="sm">Open Account</Button
				>
			{/if}
		</div>

		<button
			type="button"
			class="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg transition hover:bg-cream-50/10 lg:hidden"
			aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
			aria-expanded={mobileOpen}
			onclick={() => (mobileOpen = !mobileOpen)}
		>
			<Icon name={mobileOpen ? 'x' : 'menu'} size={26} />
		</button>
	</div>

	{#if mobileOpen}
		<div
			transition:fly={{ y: -8, duration: 180 }}
			class="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-line bg-cream-50 px-5 pt-5 pb-10 text-navy-900 lg:hidden"
		>
			<nav class="space-y-1" aria-label="Mobile primary">
				{#each primaryNav as item (item.label)}
					{#if item.children}
						<div class="pt-5 pb-2">
							<p class="text-sm font-semibold text-navy-900">Services</p>
							<div class="mt-3 space-y-1">
								{#each item.children as child (child.href)}
									<a
										href={resolve(child.href)}
										class="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium hover:bg-cream-100"
										onclick={closeMenus}
									>
										<span>{child.label}</span>
										<Icon name="arrow-up-right" size={16} class="text-muted" />
									</a>
								{/each}
							</div>
						</div>
					{:else}
						<a
							href={resolve(item.href)}
							class="block rounded-lg px-3 py-3 text-base font-medium hover:bg-cream-100"
							aria-current={isActive(item.href) ? 'page' : undefined}
							onclick={closeMenus}
						>
							{item.label}
						</a>
					{/if}
				{/each}
			</nav>

			<div class="mt-6 grid gap-3">
				{#if user}
					<Button href="/dashboard" variant="primary" size="md">Dashboard</Button>
				{:else}
					<Button href="/login" variant="outline-dark" size="md">Login</Button>
					<Button href="/register" variant="primary" size="md">Open Account</Button>
				{/if}
			</div>

			<div class="mt-8 border-t border-line pt-5 text-sm text-muted">
				<p>
					<a
						rel="external"
						href={contact.phone.href}
						class="font-semibold text-navy-900 hover:text-gold-700"
					>
						{contact.phone.display}
					</a>
				</p>
				<p class="mt-1">Monday to Friday, 9:00 AM to 5:00 PM</p>
			</div>
		</div>
	{/if}
</header>
