<script lang="ts">
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { countries } from '#lib/data/countries';
	import { usStates } from '#lib/data/us-states';
	import type { KycFormData } from '#lib/types';
	import type { KycFormErrors } from '#lib/utils/kyc';

	interface Props {
		form: KycFormData;
		errors: KycFormErrors;
	}

	let { form, errors }: Props = $props();

	const countryOptions = countries.map((country) => ({ value: country, label: country }));
	const stateOptions = usStates.map((state) => ({ value: state, label: state }));
</script>

<div>
	<div class="flex items-start gap-3">
		<span
			class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
		>
			<Icon name="map-pin" size={18} />
		</span>
		<div>
			<h2 class="text-xl text-navy-900">Your Address</h2>
			<p class="mt-1 text-sm leading-6 text-muted">
				Your current residential address and nationality.
			</p>
		</div>
	</div>

	<div class="mt-5 grid gap-5 sm:grid-cols-2">
		<div class="sm:col-span-2">
			<FormField
				label="Street address"
				for="kyc-address-line1"
				required
				error={errors.addressLine1}
			>
				<input
					id="kyc-address-line1"
					name="addressLine1"
					type="text"
					bind:value={form.addressLine1}
					class={controlClass}
					autocomplete="address-line1"
					placeholder="1800 Riverfront Drive"
				/>
			</FormField>
		</div>

		<div class="sm:col-span-2">
			<FormField label="Apartment, suite, etc." for="kyc-address-line2" hint="Optional">
				<input
					id="kyc-address-line2"
					name="addressLine2"
					type="text"
					bind:value={form.addressLine2}
					class={controlClass}
					autocomplete="address-line2"
					placeholder="Suite 500"
				/>
			</FormField>
		</div>

		<FormField label="City" for="kyc-city" required error={errors.city}>
			<input
				id="kyc-city"
				name="city"
				type="text"
				bind:value={form.city}
				class={controlClass}
				autocomplete="address-level2"
				placeholder="Sacramento"
			/>
		</FormField>

		<FormField
			label={form.nationality === 'United States' ? 'State' : 'State or province'}
			for="kyc-state"
			required
			error={errors.state}
		>
			{#if form.nationality === 'United States'}
				<Select
					id="kyc-state"
					bind:value={form.state}
					options={stateOptions}
					placeholder="Select state"
					ariaLabel="State"
					invalid={Boolean(errors.state)}
				/>
			{:else}
				<input
					id="kyc-state"
					name="state"
					type="text"
					bind:value={form.state}
					class={controlClass}
					autocomplete="address-level1"
					placeholder="State or province"
				/>
			{/if}
		</FormField>

		<FormField label="Nationality" for="kyc-nationality" required error={errors.nationality}>
			<Select
				id="kyc-nationality"
				bind:value={form.nationality}
				options={countryOptions}
				placeholder="Select nationality"
				ariaLabel="Nationality"
				invalid={Boolean(errors.nationality)}
			/>
		</FormField>
	</div>
</div>
