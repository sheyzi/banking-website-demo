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
	let pinConfirm = $state('');
	let submitting = $state(false);
	let pinInput = $state<HTMLInputElement>();

	onMount(() => {
		pinInput?.focus();
	});

	const features = [
		{
			title: 'One-time setup',
			description: 'Add a PIN to your existing account.',
			icon: 'shield-check' as const
		},
		{
			title: '6-digit PIN',
			description: 'You will use it after your password.',
			icon: 'lock' as const
		},
		{
			title: 'Locked after 5 tries',
			description: 'Too many incorrect attempts trigger a 15-minute lock.',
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
	title="Create your PIN | BMU Bank"
	description="Add a 6-digit PIN to your BMU account to finish signing in."
	noindex
/>

<AuthShell
	mode="login"
	title="Create your PIN"
	subtitle="Your account does not have a PIN yet. Create a 6-digit PIN to finish signing in."
	{features}
>
	<div class="rounded-lg border border-line bg-cream-100 px-4 py-3 text-sm text-muted">
		Signed in as <span class="font-medium break-all text-navy-900">{data.user?.email}</span>
	</div>

	<p class="mt-4 text-xs leading-5 text-muted">
		This is a one-time setup for existing accounts. After this, you will enter your PIN after your
		password each time you sign in.
	</p>

	<form
		method="POST"
		action="?/setup"
		class="mt-5"
		use:enhance={() => {
			submitting = true;

			return async ({ update }) => {
				submitting = false;
				pin = '';
				pinConfirm = '';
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

		<div class="space-y-5">
			<FormField label="6-digit PIN" for="setup-pin" required hint="Use six digits.">
				<input
					id="setup-pin"
					name="pin"
					type="password"
					inputmode="numeric"
					pattern={'[0-9]{6}'}
					maxlength="6"
					bind:this={pinInput}
					bind:value={pin}
					class="{controlClass} text-center text-lg tracking-[0.5em]"
					autocomplete="off"
					placeholder="••••••"
					required
				/>
			</FormField>

			<FormField label="Confirm PIN" for="setup-pin-confirm" required>
				<input
					id="setup-pin-confirm"
					name="pinConfirm"
					type="password"
					inputmode="numeric"
					pattern={'[0-9]{6}'}
					maxlength="6"
					bind:value={pinConfirm}
					class="{controlClass} text-center text-lg tracking-[0.5em]"
					autocomplete="off"
					placeholder="••••••"
					required
				/>
			</FormField>
		</div>

		<Button type="submit" variant="primary" size="lg" class="mt-5 w-full" disabled={submitting}>
			{submitting ? 'Saving PIN...' : 'Create PIN'}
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
