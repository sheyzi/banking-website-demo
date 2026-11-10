<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import { toast } from 'svelte-sonner';
	import Seo from '#lib/components/seo/Seo.svelte';
	import SettingsMobileProfile from '#lib/components/dashboard/SettingsMobileProfile.svelte';
	import SettingsShell from '#lib/components/dashboard/SettingsShell.svelte';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { countries } from '#lib/data/countries';
	import { usStates } from '#lib/data/us-states';
	import type { PageProps } from './$types';
	import { formatLongDate } from '#lib/utils/format';
	import { getMaxBirthDateString } from '#lib/utils/date';

	let { data }: PageProps = $props();
	let submitting = $state(false);

	const countryOptions = countries.map((country) => ({ value: country, label: country }));
	const stateOptions = usStates.map((state) => ({ value: state, label: state }));

	const maxBirthDateString = getMaxBirthDateString();

	const email = $derived(data.user?.email ?? '');
	const accountNumber = $derived(data.profile?.account_number ?? 'Not assigned');
	const accountType = $derived(data.profile?.account_type ?? 'Checking Account');
	const dateOfBirthMissing = $derived(!data.profile?.date_of_birth);
	const memberSince = $derived(
		data.user?.created_at ? formatLongDate(data.user.created_at.slice(0, 10)) : 'Today'
	);

	let form = $state(
		untrack(() => ({
			phone: data.profile?.phone ?? '',
			addressLine1: data.profile?.address_line1 ?? '',
			addressLine2: data.profile?.address_line2 ?? '',
			city: data.profile?.city ?? '',
			state: data.profile?.state ?? '',
			zip: data.profile?.zip ?? '',
			country: data.profile?.country ?? 'United States',
			dateOfBirth: data.profile?.date_of_birth ?? ''
		}))
	);

	async function copyAccountNumber() {
		try {
			await navigator.clipboard.writeText(accountNumber);
			toast.custom(BmuToast, {
				componentProps: {
					title: 'Account number copied.',
					description: accountNumber
				},
				duration: 3000
			});
		} catch {
			toast.custom(BmuToast, {
				componentProps: {
					title: 'Could not copy the account number.',
					description: 'Select the number and copy it manually.'
				},
				duration: 3500
			});
		}
	}
</script>

<Seo
	title="Profile Settings | BMU Bank"
	description="Manage your BMU profile and contact details."
	noindex
/>

{#if data.user}
	<SettingsShell user={data.user} profile={data.profile} active="profile">
		<div class="lg:hidden">
			<SettingsMobileProfile user={data.user} profile={data.profile} kyc={data.kyc} />
		</div>

		<div class="mt-5 lg:mt-0">
			<div class="mb-5">
				<h1 class="text-2xl text-navy-900 sm:text-3xl">Profile Information</h1>
				<p class="mt-1 text-sm leading-6 text-muted">
					Manage your personal information and contact details.
				</p>
			</div>

			<form
				method="POST"
				use:enhance={() => {
					submitting = true;

					return async ({ result, update }) => {
						submitting = false;

						if (result.type === 'success') {
							toast.custom(BmuToast, {
								componentProps: {
									title: 'Profile updated.',
									description: 'Your contact details are saved.'
								},
								duration: 4000
							});
							await invalidateAll();
						} else {
							await update();
						}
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
							<h2 class="text-xl text-navy-900">Personal information</h2>
							<p class="mt-1 text-sm leading-6 text-muted">
								Legal details are locked after verification.
							</p>
						</div>
						<span
							class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
						>
							<Icon name="user" size={17} />
						</span>
					</div>

					<div class="mt-6 grid gap-5 sm:grid-cols-2">
						<FormField label="First name" for="first-name">
							<input
								id="first-name"
								type="text"
								value={data.profile?.first_name ?? ''}
								class="{controlClass} bg-cream-100 text-muted"
								readonly
							/>
						</FormField>

						<FormField label="Last name" for="last-name">
							<input
								id="last-name"
								type="text"
								value={data.profile?.last_name ?? ''}
								class="{controlClass} bg-cream-100 text-muted"
								readonly
							/>
						</FormField>

						<div class="sm:col-span-2">
							<FormField label="Account number" for="account-number">
								<div class="relative">
									<input
										id="account-number"
										type="text"
										value={accountNumber}
										class="{controlClass} bg-cream-100 pr-12 font-mono text-muted"
										readonly
									/>
									<button
										type="button"
										class="absolute top-1/2 right-3 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted transition hover:bg-cream-200 hover:text-navy-900"
										aria-label="Copy account number"
										onclick={copyAccountNumber}
									>
										<Icon name="copy" size={14} />
									</button>
								</div>
							</FormField>
						</div>

						<div class="sm:col-span-2">
							<FormField label="Email address" for="email">
								<input
									id="email"
									type="email"
									value={email}
									class="{controlClass} bg-cream-100 text-muted"
									readonly
								/>
							</FormField>
						</div>

						{#if dateOfBirthMissing}
							<div class="sm:col-span-2">
								<FormField
									label="Date of birth"
									for="date-of-birth"
									required
									hint="Complete this once to finish your profile. It cannot be changed afterward."
								>
									<input
										id="date-of-birth"
										name="dateOfBirth"
										type="date"
										bind:value={form.dateOfBirth}
										max={maxBirthDateString}
										class={controlClass}
										autocomplete="bday"
										required
									/>
								</FormField>
							</div>
						{:else}
							<FormField label="Date of birth" for="date-of-birth">
								<input
									id="date-of-birth"
									type="text"
									value={formatLongDate(data.profile?.date_of_birth)}
									class="{controlClass} bg-cream-100 text-muted"
									readonly
								/>
							</FormField>
						{/if}

						<FormField label="Account type" for="account-type">
							<input
								id="account-type"
								type="text"
								value={accountType}
								class="{controlClass} bg-cream-100 text-muted"
								readonly
							/>
						</FormField>

						<FormField label="Member since" for="member-since">
							<input
								id="member-since"
								type="text"
								value={memberSince}
								class="{controlClass} bg-cream-100 text-muted"
								readonly
							/>
						</FormField>
					</div>
				</section>

				<section class="mt-6 rounded-card border border-line bg-cream-50 p-5 shadow-card sm:p-7">
					<div class="flex items-start justify-between gap-4">
						<div>
							<h2 class="text-xl text-navy-900">Contact details</h2>
							<p class="mt-1 text-sm leading-6 text-muted">
								Keep your phone number and address up to date.
							</p>
						</div>
						<span
							class="flex h-9 w-9 items-center justify-center rounded-lg bg-cream-100 text-navy-800"
						>
							<Icon name="map-pin" size={17} />
						</span>
					</div>

					<div class="mt-6 grid gap-5 sm:grid-cols-2">
						<div class="sm:col-span-2">
							<FormField
								label="Phone number"
								for="phone"
								required
								hint="Include your country code, for example +1 916 555 0123."
							>
								<input
									id="phone"
									name="phone"
									type="tel"
									bind:value={form.phone}
									class={controlClass}
									autocomplete="tel"
									placeholder="+1 (916) 555-0123"
									required
								/>
							</FormField>
						</div>

						<div class="sm:col-span-2">
							<FormField label="Street address" for="address-line1" required>
								<input
									id="address-line1"
									name="addressLine1"
									type="text"
									bind:value={form.addressLine1}
									class={controlClass}
									autocomplete="address-line1"
									placeholder="1800 Riverfront Drive"
									required
								/>
							</FormField>
						</div>

						<div class="sm:col-span-2">
							<FormField label="Apartment, suite, etc." for="address-line2" hint="Optional">
								<input
									id="address-line2"
									name="addressLine2"
									type="text"
									bind:value={form.addressLine2}
									class={controlClass}
									autocomplete="address-line2"
									placeholder="Suite 500"
								/>
							</FormField>
						</div>

						<FormField label="City" for="city" required>
							<input
								id="city"
								name="city"
								type="text"
								bind:value={form.city}
								class={controlClass}
								autocomplete="address-level2"
								placeholder="Sacramento"
								required
							/>
						</FormField>

						<FormField label="Postal code" for="postal-code" required>
							<input
								id="postal-code"
								name="zip"
								type="text"
								inputmode={form.country === 'United States' ? 'numeric' : 'text'}
								bind:value={form.zip}
								class={controlClass}
								autocomplete="postal-code"
								placeholder={form.country === 'United States' ? '95811' : 'Postal code'}
								maxlength={form.country === 'United States' ? 5 : 12}
								required
							/>
						</FormField>

						<FormField
							label={form.country === 'United States' ? 'State' : 'State or province'}
							for="state"
							required
						>
							{#if form.country === 'United States'}
								<Select
									id="state"
									name="state"
									bind:value={form.state}
									options={stateOptions}
									placeholder="Select state"
									ariaLabel="State"
								/>
							{:else}
								<input
									id="state"
									name="state"
									type="text"
									bind:value={form.state}
									class={controlClass}
									autocomplete="address-level1"
									placeholder="State or province"
									required
								/>
							{/if}
						</FormField>

						<FormField label="Country" for="country" required>
							<Select
								id="country"
								name="country"
								bind:value={form.country}
								options={countryOptions}
								placeholder="Select country"
								ariaLabel="Country"
							/>
						</FormField>
					</div>

					<div
						class="mt-6 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"
					>
						<p class="max-w-md text-xs leading-5 text-muted">
							Legal name, verified date of birth, account number, and email are locked. Contact
							support if any of these need to change.
						</p>
						<Button type="submit" variant="primary" size="md" disabled={submitting}>
							{submitting ? 'Saving...' : 'Save Changes'}
						</Button>
					</div>
				</section>
			</form>

			<div class="mt-4 text-center text-xs text-muted lg:text-left">
				Need to change a locked detail?
				<a
					href={resolve('dashboard/support')}
					class="font-semibold text-navy-900 hover:text-gold-700"
				>
					Contact support
				</a>
			</div>
		</div>
	</SettingsShell>
{/if}
