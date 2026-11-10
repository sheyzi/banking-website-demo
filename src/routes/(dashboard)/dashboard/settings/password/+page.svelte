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
	let currentPassword = $state('');
	let newPassword = $state('');
	let confirmPassword = $state('');

	function resetFields() {
		currentPassword = '';
		newPassword = '';
		confirmPassword = '';
	}
</script>

<Seo title="Password Settings | BMU Bank" description="Update your BMU sign-in password." noindex />

{#if data.user}
	<SettingsShell user={data.user} profile={data.profile} active="password">
		<a
			href={resolve('dashboard/settings')}
			class="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 lg:hidden"
		>
			<Icon name="arrow-left" size={16} />
			Back to settings
		</a>

		<div class="mb-5">
			<h1 class="text-2xl text-navy-900 sm:text-3xl">Password Settings</h1>
			<p class="mt-1 text-sm leading-6 text-muted">
				Update the password you use to sign in to BMU.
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
								title: 'Password updated.',
								description:
									(result.data as { warning?: string } | null)?.warning ??
									'Other sessions have been signed out.'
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
						<h2 class="text-xl text-navy-900">Change password</h2>
						<p class="mt-1 text-sm leading-6 text-muted">
							Confirm your current password, then choose a new one.
						</p>
					</div>
					<span
						class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
					>
						<Icon name="lock" size={17} />
					</span>
				</div>

				<div class="mt-6 space-y-5">
					<FormField label="Current password" for="current-password" required>
						<input
							id="current-password"
							name="currentPassword"
							type="password"
							bind:value={currentPassword}
							class={controlClass}
							autocomplete="current-password"
							required
						/>
					</FormField>

					<FormField
						label="New password"
						for="new-password"
						required
						hint="Use at least 8 characters."
					>
						<input
							id="new-password"
							name="newPassword"
							type="password"
							bind:value={newPassword}
							class={controlClass}
							autocomplete="new-password"
							minlength="8"
							required
						/>
					</FormField>

					<FormField label="Confirm new password" for="confirm-new-password" required>
						<input
							id="confirm-new-password"
							name="confirmPassword"
							type="password"
							bind:value={confirmPassword}
							class={controlClass}
							autocomplete="new-password"
							minlength="8"
							required
						/>
					</FormField>
				</div>

				<div
					class="mt-6 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"
				>
					<div class="flex items-start gap-2 text-xs leading-5 text-muted">
						<Icon name="shield-check" size={16} class="mt-0.5 shrink-0 text-gold-600" />
						<span
							>Changing your password signs out all other sessions. This session stays active.</span
						>
					</div>
					<Button type="submit" variant="primary" size="md" disabled={submitting}>
						{submitting ? 'Updating...' : 'Update Password'}
					</Button>
				</div>
			</section>
		</form>
	</SettingsShell>
{/if}
