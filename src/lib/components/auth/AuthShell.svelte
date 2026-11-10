<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';
	import Logo from '#lib/components/brand/Logo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';
	import { site } from '#lib/data/site';

	interface Feature {
		title: string;
		description: string;
		icon: IconName;
	}

	interface Props {
		mode: 'login' | 'register';
		title: string;
		subtitle: string;
		features: Feature[];
		children: Snippet;
	}

	let { mode, title, subtitle, features, children }: Props = $props();

	const brandCopy = $derived(
		mode === 'login'
			? {
					title: 'Your bank, on your time.',
					description:
						'Sign in to manage your accounts, move money, and keep an eye on your card. Your local team is still a phone call away.'
				}
			: {
					title: 'A better banking relationship starts here.',
					description:
						'Open an account in minutes and get a local team who knows your name, plus tools that make everyday banking easier.'
				}
	);
</script>

<div class="min-h-screen bg-cream-50 lg:grid lg:grid-cols-[0.92fr_1.08fr]">
	<aside
		class="relative hidden overflow-hidden bg-navy-950 text-cream-50 lg:flex lg:min-h-screen lg:flex-col lg:justify-between lg:p-10 xl:p-14"
	>
		<img
			src="/images/auth-panel.jpg"
			alt=""
			class="absolute inset-0 h-full w-full object-cover"
			loading="eager"
		/>
		<div
			class="absolute inset-0 bg-gradient-to-b from-navy-950/85 via-navy-950/70 to-navy-950/95"
		></div>
		<div
			class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(198,161,91,0.18),transparent_40%)]"
		></div>

		<div class="relative">
			<a href={resolve('')} aria-label="BMU Bank home">
				<Logo tone="light" size="md" />
			</a>
		</div>

		<div class="relative mt-16 max-w-md">
			<h2 class="text-4xl leading-[1.08] xl:text-5xl">{brandCopy.title}</h2>
			<p class="mt-5 text-base leading-7 text-cream-100/70">{brandCopy.description}</p>

			<div class="mt-10 grid gap-3 sm:grid-cols-2">
				{#each features as feature (feature.title)}
					<div class="rounded-xl border border-cream-50/10 bg-cream-50/5 p-4 backdrop-blur-sm">
						<Icon name={feature.icon} size={18} class="text-gold-500" />
						<p class="mt-3 text-sm font-semibold text-cream-50">{feature.title}</p>
						<p class="mt-1 text-xs leading-5 text-cream-100/55">{feature.description}</p>
					</div>
				{/each}
			</div>
		</div>

		<div
			class="relative mt-16 flex items-center justify-between border-t border-cream-50/10 pt-5 text-xs text-cream-100/45"
		>
			<span>{site.memberFdic} · {site.equalHousing}</span>
			<a href={resolve('')} class="hover:text-gold-500">Back to bmubank.com</a>
		</div>
	</aside>

	<div class="flex min-h-screen flex-col">
		<div class="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
			<a href={resolve('')} class="lg:hidden" aria-label="BMU Bank home">
				<Logo tone="dark" size="sm" />
			</a>
			<div class="hidden lg:block"></div>
			<a href={resolve('')} class="text-sm font-medium text-muted transition hover:text-navy-900">
				Back to home
			</a>
		</div>

		<main class="flex flex-1 items-center justify-center px-5 pb-10 sm:px-8">
			<div class="w-full max-w-lg">
				<div class="rounded-2xl border border-line bg-cream-50 p-6 shadow-card sm:p-8">
					<h1 class="text-3xl text-navy-900">{title}</h1>
					<p class="mt-2 text-sm leading-6 text-muted">{subtitle}</p>

					<div class="mt-7">
						{@render children()}
					</div>
				</div>

				<div class="mt-6 text-center text-xs leading-5 text-muted">
					<p>
						By continuing, you agree to our
						<a
							href={resolve('terms')}
							class="font-medium text-navy-900 underline decoration-gold-500 underline-offset-3"
							>Terms</a
						>
						and
						<a
							href={resolve('privacy')}
							class="font-medium text-navy-900 underline decoration-gold-500 underline-offset-3"
							>Privacy Policy</a
						>.
					</p>
					<p class="mt-2">© 2026 BMU Bank. {site.memberFdic}.</p>
				</div>
			</div>
		</main>
	</div>
</div>
