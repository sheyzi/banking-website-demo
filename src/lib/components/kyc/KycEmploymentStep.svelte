<script lang="ts">
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import LockedInput from './LockedInput.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { kycEmploymentTypes, kycIncomeRanges } from '#lib/data/kyc';
	import type { KycFormData, KycProfileContext } from '#lib/types';
	import type { KycFormErrors } from '#lib/utils/kyc';

	interface Props {
		form: KycFormData;
		errors: KycFormErrors;
		profile: KycProfileContext;
	}

	let { form, errors, profile }: Props = $props();

	const employmentOptions = kycEmploymentTypes.map((type) => ({ value: type, label: type }));
	const incomeOptions = kycIncomeRanges.map((range) => ({ value: range, label: range }));
</script>

<div>
	<div class="flex items-start gap-3">
		<span
			class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
		>
			<Icon name="briefcase" size={18} />
		</span>
		<div>
			<h2 class="text-xl text-navy-900">Employment Information</h2>
			<p class="mt-1 text-sm leading-6 text-muted">
				Tell us about your employment and income so we can complete the review.
			</p>
		</div>
	</div>

	<div class="mt-5 grid gap-5 sm:grid-cols-2">
		<FormField
			label="State Security Number (SSN, NI, SIN, etc.)"
			for="kyc-tax-id"
			required
			error={errors.taxId}
			hint="Stored with your identity verification record."
		>
			<input
				id="kyc-tax-id"
				name="taxId"
				type="text"
				bind:value={form.taxId}
				class="{controlClass} font-mono"
				autocomplete="off"
				placeholder="Enter your state security number"
			/>
		</FormField>

		<FormField label="Account type" for="kyc-account-type" hint="Locked to your account type.">
			<LockedInput id="kyc-account-type" value={profile.accountType} />
		</FormField>

		<FormField
			label="Type of employment"
			for="kyc-employment-type"
			required
			error={errors.employmentType}
		>
			<Select
				id="kyc-employment-type"
				bind:value={form.employmentType}
				options={employmentOptions}
				placeholder="Select employment type"
				ariaLabel="Type of employment"
				invalid={Boolean(errors.employmentType)}
			/>
		</FormField>

		<FormField
			label="Annual income range"
			for="kyc-income-range"
			required
			error={errors.annualIncomeRange}
		>
			<Select
				id="kyc-income-range"
				bind:value={form.annualIncomeRange}
				options={incomeOptions}
				placeholder="Select income range"
				ariaLabel="Annual income range"
				invalid={Boolean(errors.annualIncomeRange)}
			/>
		</FormField>
	</div>
</div>
