<script lang="ts">
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { kycRelationships } from '#lib/data/kyc';
	import type { KycFormData } from '#lib/types';
	import type { KycFormErrors } from '#lib/utils/kyc';

	interface Props {
		form: KycFormData;
		errors: KycFormErrors;
	}

	let { form, errors }: Props = $props();

	const relationshipOptions = kycRelationships.map((relationship) => ({
		value: relationship,
		label: relationship
	}));
</script>

<div>
	<div class="flex items-start gap-3">
		<span
			class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
		>
			<Icon name="users" size={18} />
		</span>
		<div>
			<h2 class="text-xl text-navy-900">Registered Next of Kin</h2>
			<p class="mt-1 text-sm leading-6 text-muted">
				Add a trusted contact we can reach if needed. This information is kept private.
			</p>
		</div>
	</div>

	<div class="mt-5 grid gap-5 sm:grid-cols-2">
		<FormField label="Beneficiary legal name" for="kyc-kin-name" required error={errors.kinName}>
			<input
				id="kyc-kin-name"
				name="kinName"
				type="text"
				bind:value={form.kinName}
				class={controlClass}
				autocomplete="name"
				placeholder="Full legal name"
			/>
		</FormField>

		<FormField
			label="Relationship"
			for="kyc-kin-relationship"
			required
			error={errors.kinRelationship}
		>
			<Select
				id="kyc-kin-relationship"
				bind:value={form.kinRelationship}
				options={relationshipOptions}
				placeholder="Select relationship"
				ariaLabel="Relationship"
				invalid={Boolean(errors.kinRelationship)}
			/>
		</FormField>

		<div class="sm:col-span-2">
			<FormField
				label="Next of kin address"
				for="kyc-kin-address"
				required
				error={errors.kinAddress}
			>
				<input
					id="kyc-kin-address"
					name="kinAddress"
					type="text"
					bind:value={form.kinAddress}
					class={controlClass}
					autocomplete="street-address"
					placeholder="Street, city, state, and postal code"
				/>
			</FormField>
		</div>

		<FormField label="Age" for="kyc-kin-age" required error={errors.kinAge}>
			<input
				id="kyc-kin-age"
				name="kinAge"
				type="text"
				inputmode="numeric"
				maxlength="3"
				bind:value={form.kinAge}
				class={controlClass}
				placeholder="Age"
			/>
		</FormField>
	</div>
</div>
