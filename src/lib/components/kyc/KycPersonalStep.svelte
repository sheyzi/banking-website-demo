<script lang="ts">
	import FormField from '#lib/components/ui/FormField.svelte';
	import LockedInput from './LockedInput.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import { kycGenders, kycTitles } from '#lib/data/kyc';
	import type { KycFormData, KycProfileContext } from '#lib/types';
	import { getMaxBirthDateString } from '#lib/utils/date';
	import { formatLongDate } from '#lib/utils/format';
	import type { KycFormErrors } from '#lib/utils/kyc';

	interface Props {
		form: KycFormData;
		errors: KycFormErrors;
		profile: KycProfileContext;
	}

	let { form, errors, profile }: Props = $props();

	const titleOptions = kycTitles.map((title) => ({ value: title, label: title }));
	const genderOptions = kycGenders.map((gender) => ({ value: gender, label: gender }));
	const maxBirthDate = getMaxBirthDateString();
</script>

<div>
	<div class="flex items-start gap-3">
		<span
			class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
		>
			<Icon name="user" size={18} />
		</span>
		<div>
			<h2 class="text-xl text-navy-900">Personal Details</h2>
			<p class="mt-1 text-sm leading-6 text-muted">
				Your legal identity details. Name, email, and date of birth are locked after registration.
			</p>
		</div>
	</div>

	<div class="mt-5 grid gap-5 sm:grid-cols-2">
		<FormField label="Full name" for="kyc-full-name" hint="Locked from your profile.">
			<LockedInput id="kyc-full-name" value={profile.fullName} />
		</FormField>

		<FormField label="Email" for="kyc-email" hint="Locked from your profile.">
			<LockedInput id="kyc-email" type="email" value={profile.email} />
		</FormField>

		<FormField label="Title" for="kyc-title" required error={errors.title}>
			<Select
				id="kyc-title"
				bind:value={form.title}
				options={titleOptions}
				placeholder="Select title"
				ariaLabel="Title"
				invalid={Boolean(errors.title)}
			/>
		</FormField>

		<FormField label="Gender" for="kyc-gender" required error={errors.gender}>
			<Select
				id="kyc-gender"
				bind:value={form.gender}
				options={genderOptions}
				placeholder="Select gender"
				ariaLabel="Gender"
				invalid={Boolean(errors.gender)}
			/>
		</FormField>

		<FormField
			label="Phone number"
			for="kyc-phone"
			required
			error={errors.phone}
			hint="Include your country code."
		>
			<input
				id="kyc-phone"
				name="phone"
				type="tel"
				bind:value={form.phone}
				class={controlClass}
				autocomplete="tel"
				placeholder="+1 (916) 555-0123"
			/>
		</FormField>

		<FormField label="ZIP or postal code" for="kyc-zip" required error={errors.zip}>
			<input
				id="kyc-zip"
				name="zip"
				type="text"
				bind:value={form.zip}
				class={controlClass}
				autocomplete="postal-code"
				placeholder="95811"
			/>
		</FormField>

		{#if profile.dateOfBirth}
			<FormField label="Date of birth" for="kyc-date-of-birth" hint="Locked from your profile.">
				<LockedInput id="kyc-date-of-birth" value={formatLongDate(profile.dateOfBirth)} />
			</FormField>
		{:else}
			<FormField
				label="Date of birth"
				for="kyc-date-of-birth"
				required
				error={errors.dateOfBirth}
				hint="Complete this once. It cannot be changed afterward."
			>
				<input
					id="kyc-date-of-birth"
					name="dateOfBirth"
					type="date"
					bind:value={form.dateOfBirth}
					max={maxBirthDate}
					class={controlClass}
					autocomplete="bday"
				/>
			</FormField>
		{/if}
	</div>
</div>
