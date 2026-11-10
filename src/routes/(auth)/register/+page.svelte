<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AuthShell from '#lib/components/auth/AuthShell.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { controlClass, controlErrorClass } from '#lib/components/ui/control';
	import { countries } from '#lib/data/countries';
	import { usStates } from '#lib/data/us-states';
	import { getMaxBirthDateString, isAdult } from '#lib/utils/date';

	type Field =
		| 'firstName'
		| 'lastName'
		| 'dateOfBirth'
		| 'username'
		| 'email'
		| 'phone'
		| 'addressLine1'
		| 'addressLine2'
		| 'city'
		| 'state'
		| 'zip'
		| 'country'
		| 'accountType'
		| 'password'
		| 'confirmPassword'
		| 'pin'
		| 'pinConfirm'
		| 'terms';

	type Errors = Partial<Record<Field, string>>;

	const steps = ['Personal', 'Contact', 'Account', 'Security'];
	let step = $state(page.form?.message ? 3 : 0);
	let errors = $state<Errors>({});
	let submitting = $state(false);

	let form = $state({
		firstName: '',
		lastName: '',
		dateOfBirth: '',
		username: '',
		email: '',
		phoneCode: '+1',
		phone: '',
		addressLine1: '',
		addressLine2: '',
		city: '',
		state: '',
		zip: '',
		country: 'United States',
		accountType: '',
		password: '',
		confirmPassword: '',
		pin: '',
		pinConfirm: '',
		terms: false
	});

	const accountTypes = [
		'Checking Account',
		'Savings Account',
		'Fixed Deposit Account',
		'Current Account',
		'Business Account',
		'Investment Account'
	];

	const countryCodes = [
		{ value: '+1', label: '+1 US' },
		{ value: '+44', label: '+44 UK' },
		{ value: '+61', label: '+61 AU' },
		{ value: '+33', label: '+33 FR' },
		{ value: '+49', label: '+49 DE' },
		{ value: '+91', label: '+91 IN' },
		{ value: '+234', label: '+234 NG' },
		{ value: '+27', label: '+27 ZA' },
		{ value: '+55', label: '+55 BR' },
		{ value: '+52', label: '+52 MX' }
	];

	const accountTypeOptions = accountTypes.map((type) => ({ value: type, label: type }));
	const countryOptions = countries.map((country) => ({ value: country, label: country }));
	const stateOptions = usStates.map((state) => ({ value: state, label: state }));

	const maxBirthDateString = getMaxBirthDateString();

	function validateStep(index: number): Errors {
		const next: Errors = {};

		if (index === 0) {
			if (!form.firstName.trim()) next.firstName = 'Enter your first name.';
			if (!form.lastName.trim()) next.lastName = 'Enter your last name.';

			if (!form.dateOfBirth) {
				next.dateOfBirth = 'Enter your date of birth.';
			} else if (!isAdult(form.dateOfBirth)) {
				next.dateOfBirth = 'You must be at least 18 years old.';
			}

			if (!form.username.trim()) {
				next.username = 'Choose a username.';
			} else if (!/^[a-zA-Z0-9._-]{4,20}$/.test(form.username)) {
				next.username = 'Use 4 to 20 letters, numbers, periods, or underscores.';
			}
		}

		if (index === 1) {
			if (!form.email.trim()) {
				next.email = 'Enter your email address.';
			} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
				next.email = 'Enter a valid email address.';
			}

			if (!form.phone.trim()) {
				next.phone = 'Enter your phone number.';
			} else if (!/^[0-9+().\s-]{7,}$/.test(form.phone)) {
				next.phone = 'Enter a valid phone number.';
			}

			if (!form.addressLine1.trim()) next.addressLine1 = 'Enter your street address.';

			if (!form.city.trim()) next.city = 'Enter your city.';

			if (!form.country) {
				next.country = 'Choose your country.';
			}

			if (!form.state.trim()) {
				next.state =
					form.country === 'United States' ? 'Choose your state.' : 'Enter your state or province.';
			} else if (
				form.country === 'United States' &&
				!usStates.includes(form.state as (typeof usStates)[number])
			) {
				next.state = 'Choose a valid U.S. state.';
			}

			if (!form.zip.trim()) {
				next.zip = 'Enter your postal code.';
			} else if (form.country === 'United States' && !/^\d{5}$/.test(form.zip)) {
				next.zip = 'Enter a 5-digit ZIP code.';
			}
		}

		if (index === 2 && !form.accountType) {
			next.accountType = 'Choose an account type.';
		}

		if (index === 3) {
			if (!form.password) {
				next.password = 'Create a password.';
			} else if (form.password.length < 8) {
				next.password = 'Use at least 8 characters.';
			}

			if (!form.confirmPassword) {
				next.confirmPassword = 'Confirm your password.';
			} else if (form.password !== form.confirmPassword) {
				next.confirmPassword = 'Passwords do not match.';
			}

			if (!/^\d{6}$/.test(form.pin)) {
				next.pin = 'Create a 6-digit PIN.';
			}

			if (!form.pinConfirm) {
				next.pinConfirm = 'Confirm your PIN.';
			} else if (form.pin !== form.pinConfirm) {
				next.pinConfirm = 'The PINs do not match.';
			}

			if (!form.terms) {
				next.terms = 'Please agree to the Terms and Privacy Policy.';
			}
		}

		return next;
	}

	function goNext() {
		const next = validateStep(step);
		errors = next;

		if (Object.keys(next).length === 0 && step < steps.length - 1) {
			step += 1;
		}
	}

	function goBack() {
		if (step > 0) {
			step -= 1;
			errors = {};
		}
	}

	function validateAll() {
		for (let index = 0; index < steps.length; index += 1) {
			const next = validateStep(index);

			if (Object.keys(next).length > 0) {
				errors = next;
				step = index;
				return false;
			}
		}

		errors = {};
		return true;
	}

	function handleFinalSubmit(event: MouseEvent) {
		if (!validateAll()) {
			event.preventDefault();
		}
	}

	const features = [
		{
			title: 'Open in minutes',
			description: 'A simple application with no branch visit required.',
			icon: 'clock' as const
		},
		{
			title: 'No monthly fee checking',
			description: 'Everyday banking without a minimum balance.',
			icon: 'check-circle' as const
		},
		{
			title: 'Local support',
			description: 'Bankers in Sacramento who know the community.',
			icon: 'users' as const
		},
		{
			title: 'Modern tools',
			description: 'Mobile deposit, alerts, and card controls.',
			icon: 'smartphone' as const
		}
	];
</script>

<Seo
	title="Open an Account | BMU Bank"
	description="Open a BMU checking, savings, fixed deposit, current, business, or investment account online in minutes."
	noindex
/>

<AuthShell
	mode="register"
	title="Create your account"
	subtitle="Four short steps. No branch visit required."
	{features}
>
	<form
		method="POST"
		novalidate
		use:enhance={() => {
			submitting = true;

			return async ({ update }) => {
				submitting = false;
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

		<div class="mb-6">
			<div class="flex items-center justify-between gap-4 text-xs">
				<span class="font-semibold text-navy-900">Step {step + 1} of 4</span>
				<span class="text-muted">{steps[step]}</span>
			</div>
			<div class="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
				<div
					class="h-full rounded-full bg-gold-500 transition-all duration-300"
					style={`width: ${((step + 1) / steps.length) * 100}%`}
				></div>
			</div>
			<div class="mt-3 hidden justify-between sm:flex">
				{#each steps as label, index (label)}
					<span
						class="text-[0.62rem] font-semibold tracking-[0.12em] uppercase {index === step
							? 'text-navy-900'
							: index < step
								? 'text-gold-700'
								: 'text-muted/45'}"
						aria-current={index === step ? 'step' : undefined}
					>
						{label}
					</span>
				{/each}
			</div>
		</div>

		{#if step === 0}
			<div class="grid gap-5 sm:grid-cols-2">
				<FormField label="First name" for="first-name" required error={errors.firstName}>
					<input
						id="first-name"
						name="firstName"
						type="text"
						bind:value={form.firstName}
						class="{controlClass} {errors.firstName ? controlErrorClass : ''}"
						autocomplete="given-name"
						placeholder="Jordan"
						aria-invalid={errors.firstName ? 'true' : undefined}
						aria-describedby={errors.firstName ? 'first-name-error' : undefined}
					/>
				</FormField>

				<FormField label="Last name" for="last-name" required error={errors.lastName}>
					<input
						id="last-name"
						name="lastName"
						type="text"
						bind:value={form.lastName}
						class="{controlClass} {errors.lastName ? controlErrorClass : ''}"
						autocomplete="family-name"
						placeholder="Ellis"
						aria-invalid={errors.lastName ? 'true' : undefined}
						aria-describedby={errors.lastName ? 'last-name-error' : undefined}
					/>
				</FormField>

				<div class="sm:col-span-2">
					<FormField label="Date of birth" for="date-of-birth" required error={errors.dateOfBirth}>
						<input
							id="date-of-birth"
							name="dateOfBirth"
							type="date"
							bind:value={form.dateOfBirth}
							max={maxBirthDateString}
							class="{controlClass} {errors.dateOfBirth ? controlErrorClass : ''}"
							autocomplete="bday"
							aria-invalid={errors.dateOfBirth ? 'true' : undefined}
							aria-describedby={errors.dateOfBirth ? 'date-of-birth-error' : undefined}
						/>
					</FormField>
				</div>

				<div class="sm:col-span-2">
					<FormField
						label="Username"
						for="username"
						required
						hint="4 to 20 characters. Letters, numbers, periods, or underscores."
						error={errors.username}
					>
						<input
							id="username"
							name="username"
							type="text"
							bind:value={form.username}
							class="{controlClass} {errors.username ? controlErrorClass : ''}"
							autocomplete="username"
							placeholder="jordan.ellis"
							maxlength="20"
							aria-invalid={errors.username ? 'true' : undefined}
							aria-describedby={errors.username ? 'username-error' : 'username-hint'}
						/>
					</FormField>
				</div>
			</div>
		{:else if step === 1}
			<div class="grid gap-5 sm:grid-cols-2">
				<div class="sm:col-span-2">
					<FormField label="Email address" for="register-email" required error={errors.email}>
						<input
							id="register-email"
							name="email"
							type="email"
							bind:value={form.email}
							class="{controlClass} {errors.email ? controlErrorClass : ''}"
							autocomplete="email"
							placeholder="jordan@example.com"
							aria-invalid={errors.email ? 'true' : undefined}
							aria-describedby={errors.email ? 'register-email-error' : undefined}
						/>
					</FormField>
				</div>

				<div class="sm:col-span-2">
					<FormField label="Phone number" for="register-phone" required error={errors.phone}>
						<div class="flex gap-2">
							<div class="w-32 shrink-0">
								<Select
									id="phone-code"
									name="phoneCode"
									bind:value={form.phoneCode}
									options={countryCodes}
									ariaLabel="Country code"
								/>
							</div>
							<div class="min-w-0 flex-1">
								<input
									id="register-phone"
									name="phone"
									type="tel"
									bind:value={form.phone}
									class="{controlClass} {errors.phone ? controlErrorClass : ''}"
									autocomplete="tel-national"
									placeholder="(916) 555-0123"
									aria-invalid={errors.phone ? 'true' : undefined}
									aria-describedby={errors.phone ? 'register-phone-error' : undefined}
								/>
							</div>
						</div>
					</FormField>
				</div>

				<div class="sm:col-span-2">
					<FormField
						label="Street address"
						for="address-line1"
						required
						error={errors.addressLine1}
					>
						<input
							id="address-line1"
							name="addressLine1"
							type="text"
							bind:value={form.addressLine1}
							class="{controlClass} {errors.addressLine1 ? controlErrorClass : ''}"
							autocomplete="address-line1"
							placeholder="1800 Riverfront Drive"
							aria-invalid={errors.addressLine1 ? 'true' : undefined}
							aria-describedby={errors.addressLine1 ? 'address-line1-error' : undefined}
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

				<div class="sm:col-span-2">
					<FormField label="City" for="city" required error={errors.city}>
						<input
							id="city"
							name="city"
							type="text"
							bind:value={form.city}
							class="{controlClass} {errors.city ? controlErrorClass : ''}"
							autocomplete="address-level2"
							placeholder="Sacramento"
							aria-invalid={errors.city ? 'true' : undefined}
							aria-describedby={errors.city ? 'city-error' : undefined}
						/>
					</FormField>
				</div>

				<div class="sm:col-span-2">
					<FormField label="Country" for="country" required error={errors.country}>
						<Select
							id="country"
							name="country"
							bind:value={form.country}
							options={countryOptions}
							placeholder="Select country"
							ariaLabel="Country"
							ariaDescribedby={errors.country ? 'country-error' : undefined}
							invalid={Boolean(errors.country)}
						/>
					</FormField>
				</div>

				<FormField
					label={form.country === 'United States' ? 'State' : 'State or province'}
					for="state"
					required
					error={errors.state}
				>
					{#if form.country === 'United States'}
						<Select
							id="state"
							name="state"
							bind:value={form.state}
							options={stateOptions}
							placeholder="Select state"
							ariaLabel="State"
							ariaDescribedby={errors.state ? 'state-error' : undefined}
							invalid={Boolean(errors.state)}
						/>
					{:else}
						<input
							id="state"
							name="state"
							type="text"
							bind:value={form.state}
							class="{controlClass} {errors.state ? controlErrorClass : ''}"
							autocomplete="address-level1"
							placeholder="State or province"
							aria-invalid={errors.state ? 'true' : undefined}
							aria-describedby={errors.state ? 'state-error' : undefined}
						/>
					{/if}
				</FormField>

				<FormField label="Postal code" for="register-zip" required error={errors.zip}>
					<input
						id="register-zip"
						name="zip"
						type="text"
						inputmode={form.country === 'United States' ? 'numeric' : 'text'}
						bind:value={form.zip}
						class="{controlClass} {errors.zip ? controlErrorClass : ''}"
						autocomplete="postal-code"
						placeholder={form.country === 'United States' ? '95811' : 'Postal code'}
						maxlength={form.country === 'United States' ? 5 : 12}
						aria-invalid={errors.zip ? 'true' : undefined}
						aria-describedby={errors.zip ? 'register-zip-error' : undefined}
					/>
				</FormField>
			</div>
		{:else if step === 2}
			<FormField
				label="Account type"
				for="account-type"
				required
				error={errors.accountType}
				hint="Choose the account that fits how you plan to use it. A banker can help you change it later."
			>
				<Select
					id="account-type"
					name="accountType"
					bind:value={form.accountType}
					options={accountTypeOptions}
					placeholder="Select account type"
					ariaLabel="Account type"
					ariaDescribedby={errors.accountType ? 'account-type-error' : 'account-type-hint'}
					invalid={Boolean(errors.accountType)}
				/>
			</FormField>
		{:else}
			<div class="space-y-5">
				<input type="hidden" name="firstName" value={form.firstName} />
				<input type="hidden" name="dateOfBirth" value={form.dateOfBirth} />
				<input type="hidden" name="lastName" value={form.lastName} />
				<input type="hidden" name="username" value={form.username} />
				<input type="hidden" name="email" value={form.email} />
				<input type="hidden" name="phoneCode" value={form.phoneCode} />
				<input type="hidden" name="phone" value={form.phone} />
				<input type="hidden" name="addressLine1" value={form.addressLine1} />
				<input type="hidden" name="addressLine2" value={form.addressLine2} />
				<input type="hidden" name="city" value={form.city} />
				<input type="hidden" name="state" value={form.state} />
				<input type="hidden" name="country" value={form.country} />
				<input type="hidden" name="zip" value={form.zip} />
				<input type="hidden" name="accountType" value={form.accountType} />

				<FormField
					label="Password"
					for="register-password"
					required
					hint="At least 8 characters. Use a mix of letters, numbers, and symbols."
					error={errors.password}
				>
					<input
						id="register-password"
						name="password"
						type="password"
						bind:value={form.password}
						class="{controlClass} {errors.password ? controlErrorClass : ''}"
						autocomplete="new-password"
						placeholder="Create a strong password"
						aria-invalid={errors.password ? 'true' : undefined}
						aria-describedby={errors.password
							? 'register-password-error'
							: 'register-password-hint'}
					/>
				</FormField>

				<FormField
					label="Confirm password"
					for="confirm-password"
					required
					error={errors.confirmPassword}
				>
					<input
						id="confirm-password"
						name="confirmPassword"
						type="password"
						bind:value={form.confirmPassword}
						class="{controlClass} {errors.confirmPassword ? controlErrorClass : ''}"
						autocomplete="new-password"
						placeholder="Confirm your password"
						aria-invalid={errors.confirmPassword ? 'true' : undefined}
						aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
					/>
				</FormField>

				<div class="rounded-xl border border-line bg-cream-100 p-4">
					<p class="text-sm font-semibold text-navy-900">Account PIN</p>
					<p class="mt-1 text-xs leading-5 text-muted">
						You will enter this 6-digit PIN after your password each time you sign in.
					</p>
				</div>

				<FormField
					label="6-digit PIN"
					for="register-pin"
					required
					hint="Use six digits. Avoid obvious numbers."
					error={errors.pin}
				>
					<input
						id="register-pin"
						name="pin"
						type="password"
						inputmode="numeric"
						pattern={'[0-9]{6}'}
						maxlength="6"
						bind:value={form.pin}
						class="{controlClass} text-center tracking-[0.45em] {errors.pin
							? controlErrorClass
							: ''}"
						autocomplete="new-password"
						placeholder="••••••"
						aria-invalid={errors.pin ? 'true' : undefined}
						aria-describedby={errors.pin ? 'register-pin-error' : 'register-pin-hint'}
					/>
				</FormField>

				<FormField
					label="Confirm PIN"
					for="register-pin-confirm"
					required
					error={errors.pinConfirm}
				>
					<input
						id="register-pin-confirm"
						name="pinConfirm"
						type="password"
						inputmode="numeric"
						pattern={'[0-9]{6}'}
						maxlength="6"
						bind:value={form.pinConfirm}
						class="{controlClass} text-center tracking-[0.45em] {errors.pinConfirm
							? controlErrorClass
							: ''}"
						autocomplete="new-password"
						placeholder="••••••"
						aria-invalid={errors.pinConfirm ? 'true' : undefined}
						aria-describedby={errors.pinConfirm ? 'register-pin-confirm-error' : undefined}
					/>
				</FormField>

				<div>
					<label class="flex items-start gap-3 text-sm leading-6 text-muted">
						<input
							type="checkbox"
							name="terms"
							bind:checked={form.terms}
							class="mt-1 h-4 w-4 rounded border-line text-navy-900 focus:ring-navy-700/20"
						/>
						<span>
							I agree to the
							<a
								href={resolve('terms')}
								class="font-medium text-navy-900 underline decoration-gold-500 underline-offset-3"
								>Terms of Service</a
							>
							and
							<a
								href={resolve('privacy')}
								class="font-medium text-navy-900 underline decoration-gold-500 underline-offset-3"
								>Privacy Policy</a
							>.
						</span>
					</label>
					{#if errors.terms}
						<p class="mt-2 text-sm text-red-700">{errors.terms}</p>
					{/if}
				</div>
			</div>
		{/if}

		<div class="mt-7 flex items-center justify-between gap-3">
			{#if step > 0}
				<Button type="button" variant="outline-dark" size="md" onclick={goBack}>Back</Button>
			{:else}
				<span></span>
			{/if}

			{#if step < steps.length - 1}
				<Button type="button" variant="primary" size="md" onclick={goNext}>Continue</Button>
			{:else}
				<Button
					type="submit"
					variant="primary"
					size="md"
					disabled={submitting}
					onclick={handleFinalSubmit}
				>
					{submitting ? 'Creating Account...' : 'Create Account'}
				</Button>
			{/if}
		</div>
	</form>

	<div class="mt-6 flex items-center gap-3">
		<span class="h-px flex-1 bg-line"></span>
		<span class="text-xs text-muted">Already a member?</span>
		<span class="h-px flex-1 bg-line"></span>
	</div>

	<Button href="/login" variant="outline-dark" size="md" class="mt-4 w-full">Sign In</Button>
</AuthShell>
