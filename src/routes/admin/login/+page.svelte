<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '#lib/components/brand/Logo.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let showPassword = $state(false);
	let submitting = $state(false);

	const queues = [
		{
			title: 'Identity verification',
			description: 'Review applications and uploaded documents.',
			icon: 'shield-check' as const
		},
		{
			title: 'Deposits',
			description: 'Confirm incoming funds and payment proofs.',
			icon: 'download' as const
		},
		{
			title: 'Transfers',
			description: 'Release or return outgoing transfer holds.',
			icon: 'send' as const
		}
	];
</script>

<Seo
	title="Admin Console | BMU Bank"
	description="Sign in to the BMU Bank admin console."
	noindex
/>

<div class="relative min-h-screen overflow-hidden bg-navy-950 text-cream-50">
	<div
		class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_18%,rgba(198,161,91,0.2),transparent_38%)]"
	></div>
	<div
		class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_80%,rgba(26,71,105,0.55),transparent_45%)]"
	></div>

	<div
		class="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8 lg:px-10"
	>
		<header class="flex items-center justify-between gap-4">
			<a href={resolve('')} aria-label="BMU Bank home">
				<Logo tone="light" size="md" />
			</a>
			<span
				class="inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-gold-500/10 px-3 py-1.5 text-[0.62rem] font-semibold tracking-[0.14em] text-gold-500 uppercase"
			>
				<Icon name="lock" size={12} />
				Admin console
			</span>
		</header>

		<main
			class="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_28rem] lg:gap-16"
		>
			<section class="hidden lg:block">
				<p class="text-[0.66rem] font-semibold tracking-[0.2em] text-gold-500 uppercase">
					Bank operations
				</p>
				<h1 class="mt-4 max-w-lg text-4xl leading-[1.08] text-cream-50 xl:text-5xl">
					Clear decisions, with a full audit trail.
				</h1>
				<p class="mt-5 max-w-lg text-base leading-7 text-cream-100/65">
					Review identity verification, incoming deposits, and outgoing transfers from one
					operations console. Every action is recorded against your admin account.
				</p>

				<ul class="mt-9 max-w-lg space-y-3">
					{#each queues as queue (queue.title)}
						<li
							class="flex items-start gap-3 rounded-xl border border-cream-50/10 bg-cream-50/5 p-4"
						>
							<span
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-500/15 text-gold-500"
							>
								<Icon name={queue.icon} size={17} />
							</span>
							<div>
								<p class="text-sm font-semibold text-cream-50">{queue.title}</p>
								<p class="mt-0.5 text-xs leading-5 text-cream-100/55">{queue.description}</p>
							</div>
						</li>
					{/each}
				</ul>

				<div
					class="mt-9 flex items-center gap-3 border-t border-cream-50/10 pt-5 text-xs text-cream-100/45"
				>
					<Icon name="shield-check" size={15} class="text-gold-500" />
					Authorized BMU staff only. Sessions end when the browser closes.
				</div>
			</section>

			<section
				class="rounded-2xl border border-cream-50/10 bg-cream-50 p-6 text-ink shadow-soft sm:p-8"
			>
				<div class="flex items-center justify-between gap-3">
					<span
						class="inline-flex items-center rounded-full bg-navy-900 px-3 py-1 text-[0.58rem] font-semibold tracking-[0.14em] text-gold-500 uppercase"
					>
						Staff access
					</span>
					<span class="text-[0.62rem] font-semibold tracking-[0.1em] text-muted uppercase">
						BMU Bank
					</span>
				</div>

				<h1 class="mt-5 text-3xl text-navy-900">Sign in to the console</h1>
				<p class="mt-2 text-sm leading-6 text-muted">
					Use your BMU admin email and password. Admin accounts do not use a member transaction PIN.
				</p>

				{#if data.error && !page.form?.message}
					<div
						class="mt-5 rounded-lg border border-gold-500/40 bg-gold-100/60 px-4 py-3 text-sm leading-5 text-gold-700"
						role="alert"
					>
						{data.error}
					</div>
				{/if}

				{#if data.signedInAs}
					<div
						class="mt-5 rounded-lg border border-line bg-cream-100 px-4 py-3 text-xs leading-5 text-muted"
					>
						Currently signed in as <span class="font-semibold text-navy-900">{data.signedInAs}</span
						>. Signing in with an admin account will end this member session.
						<a
							href={resolve('dashboard')}
							class="mt-1 block font-semibold text-gold-700 hover:text-navy-900"
						>
							Return to the member dashboard
						</a>
					</div>
				{/if}

				<form
					method="POST"
					class="mt-6 space-y-5"
					use:enhance={() => {
						submitting = true;

						return async ({ update }) => {
							submitting = false;
							await update();
						};
					}}
				>
					{#if page.form?.message}
						<div
							class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
							role="alert"
						>
							{page.form.message}
						</div>
					{/if}

					<FormField label="Admin email" for="admin-email" required>
						<input
							id="admin-email"
							name="email"
							type="email"
							value={page.form?.email ?? ''}
							class={controlClass}
							autocomplete="username"
							placeholder="admin@bmubank.com"
							required
						/>
					</FormField>

					<FormField label="Password" for="admin-password" required>
						<div class="relative">
							<input
								id="admin-password"
								name="password"
								type={showPassword ? 'text' : 'password'}
								class="{controlClass} pr-16"
								autocomplete="current-password"
								placeholder="Enter your password"
								minlength="8"
								required
							/>
							<button
								type="button"
								class="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-navy-800 hover:text-gold-700"
								onclick={() => (showPassword = !showPassword)}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
							>
								{showPassword ? 'Hide' : 'Show'}
							</button>
						</div>
					</FormField>

					<Button type="submit" variant="primary" size="lg" class="w-full" disabled={submitting}>
						{submitting ? 'Signing In...' : 'Sign In to Console'}
					</Button>
				</form>

				<div class="mt-6 flex items-center justify-between gap-4 border-t border-line pt-4 text-xs">
					<a href={resolve('')} class="font-medium text-muted transition hover:text-navy-900">
						Back to bmubank.com
					</a>
					<a
						href={resolve('login')}
						class="font-semibold text-gold-700 transition hover:text-navy-900"
					>
						Member sign in
					</a>
				</div>
			</section>
		</main>

		<footer
			class="flex flex-col gap-2 border-t border-cream-50/10 pt-5 text-[0.68rem] text-cream-100/40 sm:flex-row sm:items-center sm:justify-between"
		>
			<p>© 2026 BMU Bank. Authorized personnel only.</p>
			<p>Admin activity is logged for compliance and audit.</p>
		</footer>
	</div>
</div>
