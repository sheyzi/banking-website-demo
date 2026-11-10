<script lang="ts">
	import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';
	import { resolve } from '$app/paths';
	import type { SupabaseClient } from '@supabase/supabase-js';
	import { createClient } from '@supabase/supabase-js';
	import { onMount } from 'svelte';
	import AuthShell from '#lib/components/auth/AuthShell.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import { controlClass } from '#lib/components/ui/control';

	let phase = $state<'checking' | 'ready' | 'invalid' | 'success'>('checking');
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let errorMessage = $state('');
	let submitting = $state(false);
	let client: SupabaseClient | null = null;

	const features = [
		{
			title: 'Secure reset',
			description: 'Your reset link is single-use and expires automatically.',
			icon: 'shield-check' as const
		},
		{
			title: 'Private',
			description: 'BMU staff never see or set your password.',
			icon: 'lock' as const
		},
		{
			title: 'Local support',
			description: 'A banker can send a fresh link if this one expires.',
			icon: 'phone' as const
		},
		{
			title: 'One app',
			description: 'Your new password works everywhere you bank with BMU.',
			icon: 'smartphone' as const
		}
	];

	onMount(async () => {
		client = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
			auth: {
				flowType: 'implicit',
				autoRefreshToken: false,
				persistSession: false,
				detectSessionInUrl: true
			}
		});

		const { data, error } = await client.auth.getSession();

		if (error || !data.session) {
			phase = 'invalid';
			return;
		}

		email = data.session.user.email ?? '';
		phase = 'ready';
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';

		if (!client) {
			errorMessage = 'The reset link is still loading. Try again in a moment.';
			return;
		}

		if (password.length < 8) {
			errorMessage = 'Use at least 8 characters for your new password.';
			return;
		}

		if (password !== confirmPassword) {
			errorMessage = 'The passwords do not match.';
			return;
		}

		submitting = true;

		const { error } = await client.auth.updateUser({ password });

		if (error) {
			submitting = false;
			errorMessage =
				error.message === 'New password should be different from the old password.'
					? 'Choose a password you have not used before.'
					: 'We could not update your password. Request a new reset link.';
			return;
		}

		await client.auth.signOut();
		password = '';
		confirmPassword = '';
		submitting = false;
		phase = 'success';
	}
</script>

<Seo
	title="Reset Password | BMU Bank"
	description="Choose a new password for your BMU online banking account."
	noindex
/>

<AuthShell
	mode="login"
	title={phase === 'success' ? 'Password updated' : 'Choose a new password'}
	subtitle={phase === 'success'
		? 'Your new password is ready. Sign in to continue to your account.'
		: phase === 'invalid'
			? 'This reset link is invalid or has expired.'
			: 'Use the reset link from your email to set a new password.'}
	{features}
>
	{#if phase === 'checking'}
		<div class="flex items-center gap-3 rounded-lg border border-line bg-cream-100 px-4 py-4">
			<span class="h-5 w-5 animate-spin rounded-full border-2 border-gold-500 border-t-transparent"
			></span>
			<p class="text-sm text-muted">Checking your reset link...</p>
		</div>
	{:else if phase === 'invalid'}
		<div
			class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
			role="alert"
		>
			Reset links expire after a short time and can only be used once. Ask a BMU banker to send a
			new password reset email.
		</div>
		<Button href={resolve('login')} variant="primary" size="lg" class="mt-5 w-full">
			Back to Sign In
		</Button>
	{:else if phase === 'success'}
		<div
			class="rounded-lg border border-sage-500/30 bg-sage-100 px-4 py-3 text-sm leading-6 text-sage-700"
			role="status"
		>
			Your password has been changed. Sign in with your email and new password.
		</div>
		<Button href={resolve('login')} variant="primary" size="lg" class="mt-5 w-full">Sign In</Button>
	{:else}
		<div class="rounded-lg border border-line bg-cream-100 px-4 py-3 text-sm text-muted">
			Resetting the password for
			<span class="font-medium break-all text-navy-900">{email || 'your account'}</span>.
		</div>

		<form class="mt-5 space-y-5" onsubmit={submit}>
			{#if errorMessage}
				<div
					class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
					role="alert"
				>
					{errorMessage}
				</div>
			{/if}

			<FormField
				label="New password"
				for="reset-password"
				required
				hint="Use at least 8 characters."
			>
				<input
					id="reset-password"
					name="password"
					type="password"
					bind:value={password}
					class={controlClass}
					autocomplete="new-password"
					placeholder="Enter your new password"
					minlength="8"
					required
				/>
			</FormField>

			<FormField label="Confirm new password" for="reset-password-confirm" required>
				<input
					id="reset-password-confirm"
					name="confirmPassword"
					type="password"
					bind:value={confirmPassword}
					class={controlClass}
					autocomplete="new-password"
					placeholder="Enter it again"
					minlength="8"
					required
				/>
			</FormField>

			<Button type="submit" variant="primary" size="lg" class="w-full" disabled={submitting}>
				{submitting ? 'Saving Password...' : 'Save New Password'}
			</Button>
		</form>
	{/if}
</AuthShell>
