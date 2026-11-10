<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AuthShell from '#lib/components/auth/AuthShell.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import { controlClass } from '#lib/components/ui/control';

	let remember = $state(true);
	let showPassword = $state(false);
	let submitting = $state(false);

	const features = [
		{
			title: 'Secure access',
			description: 'Modern encryption and alerts on every sign-in.',
			icon: 'shield-check' as const
		},
		{
			title: 'Instant transfers',
			description: 'Move money between your accounts in seconds.',
			icon: 'trending-up' as const
		},
		{
			title: '24/7 support',
			description: 'A real person is available any time you need one.',
			icon: 'phone' as const
		},
		{
			title: 'One app',
			description: 'Accounts, cards, and payments in one place.',
			icon: 'smartphone' as const
		}
	];
</script>

<Seo
	title="Sign in | BMU Bank"
	description="Sign in to BMU online banking to manage your accounts, cards, and payments."
	noindex
/>

<AuthShell
	mode="login"
	title="Sign in"
	subtitle="Access your accounts and pick up where you left off."
	{features}
>
	<form
		method="POST"
		class="space-y-5"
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

		<FormField label="Email address" for="login-email" required>
			<input
				id="login-email"
				name="email"
				type="email"
				value={page.form?.email ?? ''}
				class={controlClass}
				autocomplete="email"
				placeholder="you@example.com"
				required
			/>
		</FormField>

		<FormField label="Password" for="login-password" required>
			<div class="relative">
				<input
					id="login-password"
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

		<div class="flex items-center justify-between gap-4">
			<label class="flex items-center gap-2 text-sm text-muted">
				<input
					type="checkbox"
					name="remember"
					bind:checked={remember}
					class="h-4 w-4 rounded border-line text-navy-900 focus:ring-navy-700/20"
				/>
				Keep me signed in
			</label>
			<a href={resolve('contact')} class="text-sm font-medium text-navy-900 hover:text-gold-700"
				>Need help?</a
			>
		</div>

		<Button type="submit" variant="primary" size="lg" class="w-full" disabled={submitting}>
			{submitting ? 'Signing In...' : 'Sign In'}
		</Button>
	</form>

	<div class="mt-6 flex items-center gap-3">
		<span class="h-px flex-1 bg-line"></span>
		<span class="text-xs text-muted">New to BMU?</span>
		<span class="h-px flex-1 bg-line"></span>
	</div>

	<Button href="/register" variant="outline-dark" size="md" class="mt-4 w-full">
		Open an Account
	</Button>
</AuthShell>
