<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { formatDateTime } from '#lib/utils/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const contact = $derived(data.contact);
</script>

<Seo
	title="Contact Details | BMU Admin"
	description="Manage the contact email, phone number, and mailing address used across the site."
	noindex
/>

<div class="mx-auto w-full max-w-5xl">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-2xl text-navy-900 sm:text-3xl">Contact details</h1>
			<p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
				Change the support email, privacy email, phone number, and mailing address used across the
				public site, the member dashboard, and legal pages.
			</p>
		</div>
		<span
			class="inline-flex w-fit items-center gap-1.5 rounded-full bg-cream-100 px-3 py-1.5 text-[0.65rem] font-semibold text-muted"
		>
			<Icon name="clock" size={13} class="text-gold-600" />
			{contact.updatedAt ? `Saved ${formatDateTime(contact.updatedAt)}` : 'Using defaults'}
		</span>
	</div>

	{#if page.form?.message}
		<div
			class="mt-4 flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm {page.form.success
				? 'border-sage-500/30 bg-sage-100/70 text-sage-700'
				: 'border-red-200 bg-red-50 text-red-800'}"
			role="status"
		>
			<Icon
				name={page.form.success ? 'check-circle' : 'alert-triangle'}
				size={17}
				class="mt-0.5 shrink-0"
			/>
			<p>{page.form.message}</p>
		</div>
	{/if}

	<div class="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
		<form method="POST" class="rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
			<div class="flex items-center justify-between gap-3">
				<div>
					<h2 class="text-lg text-navy-900">Contact information</h2>
					<p class="mt-0.5 text-xs text-muted">
						These values replace the hardcoded contact details throughout the app.
					</p>
				</div>
				<Icon name="mail" size={18} class="text-gold-600" />
			</div>

			<div class="mt-4 grid gap-4 sm:grid-cols-2">
				<FormField label="Support email" for="site-support-email" required>
					<input
						id="site-support-email"
						name="supportEmail"
						type="email"
						value={contact.email.display}
						class={controlClass}
						maxlength="200"
						required
					/>
				</FormField>
				<FormField label="Privacy email" for="site-privacy-email" required>
					<input
						id="site-privacy-email"
						name="privacyEmail"
						type="email"
						value={contact.privacyEmail.display}
						class={controlClass}
						maxlength="200"
						required
					/>
				</FormField>
				<div class="sm:col-span-2">
					<FormField
						label="Phone number"
						for="site-phone"
						required
						hint="Vanity numbers are supported. Letters map to the matching dial pad digits."
					>
						<input
							id="site-phone"
							name="phone"
							type="text"
							value={contact.phone.display}
							class={controlClass}
							maxlength="40"
							required
						/>
					</FormField>
				</div>
				<div class="sm:col-span-2">
					<FormField label="Street address" for="site-address-1" required>
						<input
							id="site-address-1"
							name="addressLine1"
							type="text"
							value={contact.address.line1}
							class={controlClass}
							maxlength="200"
							required
						/>
					</FormField>
				</div>
				<div class="sm:col-span-2">
					<FormField label="Address line 2" for="site-address-2">
						<input
							id="site-address-2"
							name="addressLine2"
							type="text"
							value={contact.address.line2}
							class={controlClass}
							maxlength="200"
						/>
					</FormField>
				</div>
				<FormField label="City" for="site-city" required>
					<input
						id="site-city"
						name="city"
						type="text"
						value={contact.address.city}
						class={controlClass}
						maxlength="100"
						required
					/>
				</FormField>
				<FormField label="State" for="site-state" required>
					<input
						id="site-state"
						name="state"
						type="text"
						value={contact.address.state}
						class={controlClass}
						maxlength="100"
						required
					/>
				</FormField>
				<FormField label="Zip code" for="site-zip" required>
					<input
						id="site-zip"
						name="zip"
						type="text"
						value={contact.address.zip}
						class={controlClass}
						maxlength="20"
						required
					/>
				</FormField>
			</div>

			<div
				class="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between"
			>
				<p class="max-w-md text-xs leading-5 text-muted">
					Branch hours are not changed by this form.
				</p>
				<Button type="submit" variant="primary" size="md">Save Contact Details</Button>
			</div>
		</form>

		<aside class="space-y-4">
			<section class="rounded-card border border-line bg-cream-100 p-4">
				<div class="flex items-center gap-2 text-gold-700">
					<Icon name="eye" size={15} />
					<p class="text-[0.62rem] font-semibold tracking-[0.12em] uppercase">Site preview</p>
				</div>
				<div class="mt-4 space-y-3 text-sm">
					<a
						rel="external"
						href={contact.phone.href}
						class="flex items-center gap-2.5 text-navy-900 hover:text-gold-700"
					>
						<Icon name="phone" size={15} class="text-gold-600" />
						{contact.phone.display}
					</a>
					<a
						rel="external"
						href={contact.email.href}
						class="flex items-center gap-2.5 break-all text-navy-900 hover:text-gold-700"
					>
						<Icon name="mail" size={15} class="shrink-0 text-gold-600" />
						{contact.email.display}
					</a>
					<p class="flex items-start gap-2.5 text-muted">
						<Icon name="map-pin" size={15} class="mt-0.5 shrink-0 text-gold-600" />
						<span>
							{contact.address.line1}{contact.address.line2 ? `, ${contact.address.line2}` : ''}
							<br />
							{contact.address.city}, {contact.address.state}
							{contact.address.zip}
						</span>
					</p>
				</div>
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-4 shadow-card">
				<h2 class="text-sm font-semibold text-navy-900">Where this appears</h2>
				<ul class="mt-2 space-y-1.5 text-xs leading-5 text-muted">
					<li>Public header and footer</li>
					<li>Contact and marketing pages</li>
					<li>Member support page</li>
					<li>Privacy, terms, cookies, and accessibility pages</li>
					<li>Error pages</li>
				</ul>
				<a
					href={resolve('admin/settings')}
					class="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 transition hover:text-navy-900"
				>
					Go to deposit settings
					<Icon name="arrow-right" size={12} />
				</a>
			</section>
		</aside>
	</div>
</div>
