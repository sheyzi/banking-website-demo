<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import AuthShell from '#lib/components/auth/AuthShell.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let pin = $state('');
	let submitting = $state(false);
	let pinInput = $state<HTMLInputElement>();

	onMount(() => {
		pinInput?.focus();
	});

	const features = [
		{
			title: 'Second check',
			description: 'Your PIN is required after your password.',
			icon: 'shield-check' as const
		},
		{
			title: 'Locked after 5 tries',
			description: 'Too many incorrect attempts trigger a 15-minute lock.',
			icon: 'lock' as const
		},
		{
			title: 'Session only',
			description: 'You will enter your PIN again in a new browser session.',
			icon: 'clock' as const
		},
		{
			title: 'Local support',
			description: 'A banker can help if you get stuck.',
			icon: 'phone' as const
		}
	];
</script>

<Seo
	title="Verify your PIN | BMU Bank"
	description="Enter your 6-digit PIN to finish signing in to BMU online banking."
	noindex
/>

<AuthShell
	mode="login"
	title="Enter your PIN"
	subtitle="Use the 6-digit PIN you created when you opened your account."
	{features}
>
	<div class="rounded-lg border border-line bg-cream-100 px-4 py-3 text-sm text-muted">
		Signed in as <span class="font-medium break-all text-navy-900">{data.user?.email}</span>
	</div>

	<form
		method="POST"
		action="?/verify"
		class="mt-5"
		use:enhance={() => {
			submitting = true;

			return async ({ update }) => {
				submitting = false;
				pin = '';
				await update();
			};
		}}
	>
		{#if page.form?.message}
			<div
				class="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
				role="alert"
			>
				{page.form.message}
			</div>
		{/if}

		<FormField label="6-digit PIN" for="pin" required>
			<input
				id="pin"
				name="pin"
				bind:this={pinInput}
				type="password"
				inputmode="numeric"
				pattern={'[0-9]{6}'}
				maxlength="6"
				bind:value={pin}
				class="{controlClass} text-center text-lg tracking-[0.5em]"
				autocomplete="off"
				placeholder="••••••"
				required
			/>
		</FormField>

		<Button type="submit" variant="primary" size="lg" class="mt-5 w-full" disabled={submitting}>
			{submitting ? 'Verifying...' : 'Verify PIN'}
		</Button>
	</form>

	<form method="POST" action="?/signout" class="mt-5 text-center">
		<button
			type="submit"
			class="text-sm font-medium text-navy-900 underline decoration-gold-500 underline-offset-3 hover:text-gold-700"
		>
			Sign in as a different member
		</button>
	</form>
</AuthShell>
