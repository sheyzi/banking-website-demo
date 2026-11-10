<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import SettingsShell from '#lib/components/dashboard/SettingsShell.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let submitting = $state(false);
	let currentPin = $state('');
	let newPin = $state('');
	let confirmPin = $state('');

	function resetFields() {
		currentPin = '';
		newPin = '';
		confirmPin = '';
	}
</script>

<Seo title="Transaction PIN | BMU Bank" description="Change your BMU transaction PIN." noindex />

{#if data.user}
	<SettingsShell user={data.user} profile={data.profile} active="pin">
		<a
			href={resolve('dashboard/settings')}
			class="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 lg:hidden"
		>
			<Icon name="arrow-left" size={16} />
			Back to settings
		</a>

		<div class="mb-5">
			<h1 class="text-2xl text-navy-900 sm:text-3xl">Transaction PIN</h1>
			<p class="mt-1 text-sm leading-6 text-muted">
				Change the 6-digit PIN you enter after your password.
			</p>
		</div>

		<form
			method="POST"
			use:enhance={() => {
				submitting = true;

				return async ({ result, update }) => {
					submitting = false;

					if (result.type === 'success') {
						resetFields();
						toast.custom(BmuToast, {
							componentProps: {
								title: 'PIN updated.',
								description: 'Use your new PIN the next time you sign in.'
							},
							duration: 4500
						});
					}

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

			<section class="rounded-card border border-line bg-cream-50 p-5 shadow-card sm:p-7">
				<div class="flex items-start justify-between gap-4">
					<div>
						<h2 class="text-xl text-navy-900">Change PIN</h2>
						<p class="mt-1 text-sm leading-6 text-muted">
							Confirm your current PIN before choosing a new one.
						</p>
					</div>
					<span
						class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
					>
						<Icon name="shield-check" size={17} />
					</span>
				</div>

				<div class="mt-6 space-y-5">
					<FormField label="Current PIN" for="current-pin" required>
						<input
							id="current-pin"
							name="currentPin"
							type="password"
							inputmode="numeric"
							pattern={'[0-9]{6}'}
							maxlength="6"
							bind:value={currentPin}
							class="{controlClass} text-center tracking-[0.45em]"
							autocomplete="off"
							placeholder="••••••"
							required
						/>
					</FormField>

					<FormField label="New PIN" for="new-pin" required hint="Use six digits.">
						<input
							id="new-pin"
							name="newPin"
							type="password"
							inputmode="numeric"
							pattern={'[0-9]{6}'}
							maxlength="6"
							bind:value={newPin}
							class="{controlClass} text-center tracking-[0.45em]"
							autocomplete="off"
							placeholder="••••••"
							required
						/>
					</FormField>

					<FormField label="Confirm new PIN" for="confirm-new-pin" required>
						<input
							id="confirm-new-pin"
							name="confirmPin"
							type="password"
							inputmode="numeric"
							pattern={'[0-9]{6}'}
							maxlength="6"
							bind:value={confirmPin}
							class="{controlClass} text-center tracking-[0.45em]"
							autocomplete="off"
							placeholder="••••••"
							required
						/>
					</FormField>
				</div>

				<div
					class="mt-6 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"
				>
					<div class="flex items-start gap-2 text-xs leading-5 text-muted">
						<Icon name="shield-check" size={16} class="mt-0.5 shrink-0 text-gold-600" />
						<span>
							This session stays active. Other browsers that already passed the PIN check remain
							signed in.
						</span>
					</div>
					<Button type="submit" variant="primary" size="md" disabled={submitting}>
						{submitting ? 'Updating...' : 'Update PIN'}
					</Button>
				</div>
			</section>
		</form>
	</SettingsShell>
{/if}
