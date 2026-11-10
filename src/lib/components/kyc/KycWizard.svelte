<script lang="ts">
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import KycAddressStep from './KycAddressStep.svelte';
	import KycDocumentsStep from './KycDocumentsStep.svelte';
	import KycEmploymentStep from './KycEmploymentStep.svelte';
	import KycNextOfKinStep from './KycNextOfKinStep.svelte';
	import KycPersonalStep from './KycPersonalStep.svelte';
	import KycReviewStep from './KycReviewStep.svelte';
	import KycStepper from './KycStepper.svelte';
	import KycTermsStep from './KycTermsStep.svelte';
	import type {
		KycApplication,
		KycFormData,
		KycProfileContext,
		KycStep,
		Profile
	} from '#lib/types';
	import {
		kycFormFromApplication,
		kycFormPayload,
		previousKycStep,
		type KycFormErrors
	} from '#lib/utils/kyc';

	interface Props {
		application: KycApplication | null;
		profile: Profile;
		email: string;
		userId: string;
	}

	let { application, profile, email, userId }: Props = $props();

	const context: KycProfileContext = $derived({
		fullName:
			profile.full_name ??
			[profile.first_name, profile.last_name].filter(Boolean).join(' ') ??
			email,
		email,
		dateOfBirth: profile.date_of_birth ?? '',
		accountType: profile.account_type ?? 'Checking Account'
	});

	const initialApplication = untrack(() => application);
	const initialProfile = untrack(() => profile);

	let form = $state<KycFormData>(kycFormFromApplication(initialApplication, initialProfile));
	let step = $state<KycStep>(initialApplication?.current_step ?? 'terms');
	let completedSteps = $state<KycStep[]>(initialApplication?.completed_steps ?? []);
	let errors = $state<KycFormErrors>({});
	let message = $state('');
	let saving = $state(false);
	let submitting = $state(false);

	function goToStep(target: KycStep) {
		step = target;
		errors = {};
		message = '';
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function handleBack() {
		goToStep(previousKycStep(step));
	}
</script>

<div class="mt-5 space-y-4">
	<KycStepper {step} {completedSteps} onstep={goToStep} />

	{#if step === 'review'}
		<div class="rounded-card border border-line bg-cream-50 p-5 shadow-card sm:p-7">
			<KycReviewStep {form} profile={context} onedit={goToStep} />
		</div>

		{#if message}
			<div
				class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
				role="alert"
			>
				{message}
			</div>
		{/if}

		<form
			method="POST"
			action="?/submitApplication"
			use:enhance={() => {
				submitting = true;
				errors = {};
				message = '';

				return async ({ result, update }) => {
					submitting = false;

					if (result.type === 'success') {
						await invalidateAll();
						window.scrollTo({ top: 0, behavior: 'smooth' });
					} else {
						if (result.type === 'failure') {
							message = (result.data?.message as string) ?? '';
							errors = (result.data?.errors as KycFormErrors) ?? {};
						}

						await update();
					}
				};
			}}
			class="flex flex-col gap-3 rounded-card border border-line bg-cream-50 p-4 sm:flex-row sm:items-center"
		>
			<input type="hidden" name="data" value={JSON.stringify(kycFormPayload(form))} />

			<Button type="button" variant="outline-dark" size="md" onclick={handleBack}>
				<Icon name="arrow-left" size={16} />
				Back
			</Button>
			<a
				href={resolve('dashboard')}
				class="text-center text-sm font-semibold text-muted transition hover:text-navy-900 sm:ml-4"
			>
				Save and exit
			</a>
			<Button type="submit" variant="primary" size="lg" class="sm:ml-auto" disabled={submitting}>
				{#if submitting}
					<span
						class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
					></span>
					Submitting...
				{:else}
					Submit Application
					<Icon name="arrow-right" size={17} />
				{/if}
			</Button>
		</form>
	{:else}
		<form
			method="POST"
			action="?/saveDraft"
			use:enhance={() => {
				saving = true;
				errors = {};
				message = '';

				return async ({ result, update }) => {
					saving = false;

					if (result.type === 'success') {
						const data = result.data as {
							nextStep: KycStep;
							completedSteps: KycStep[];
							exit: boolean;
						};

						completedSteps = data.completedSteps ?? completedSteps;

						if (data.exit) {
							await goto(resolve('dashboard'));
							return;
						}

						await invalidateAll();
						step = data.nextStep ?? step;
						window.scrollTo({ top: 0, behavior: 'smooth' });
					} else {
						if (result.type === 'failure') {
							message = (result.data?.message as string) ?? '';
							errors = (result.data?.errors as KycFormErrors) ?? {};
						}

						await update();
					}
				};
			}}
		>
			<input type="hidden" name="data" value={JSON.stringify(kycFormPayload(form))} />
			<input type="hidden" name="step" value={step} />
			<input type="hidden" name="completedSteps" value={JSON.stringify(completedSteps)} />

			<div class="rounded-card border border-line bg-cream-50 p-5 shadow-card sm:p-7">
				{#if step === 'terms'}
					<KycTermsStep {form} {errors} />
				{:else if step === 'personal'}
					<KycPersonalStep {form} {errors} profile={context} />
				{:else if step === 'employment'}
					<KycEmploymentStep {form} {errors} profile={context} />
				{:else if step === 'address'}
					<KycAddressStep {form} {errors} />
				{:else if step === 'next_of_kin'}
					<KycNextOfKinStep {form} {errors} />
				{:else if step === 'documents'}
					<KycDocumentsStep {form} {errors} {userId} />
				{/if}
			</div>

			{#if message}
				<div
					class="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
					role="alert"
				>
					{message}
				</div>
			{/if}

			<div
				class="mt-4 flex flex-col gap-3 rounded-card border border-line bg-cream-50 p-4 sm:flex-row sm:items-center"
			>
				{#if step !== 'terms'}
					<Button
						type="button"
						variant="outline-dark"
						size="md"
						class="order-1"
						onclick={handleBack}
					>
						<Icon name="arrow-left" size={16} />
						Back
					</Button>
				{/if}

				<Button
					type="submit"
					variant="primary"
					size="lg"
					class="order-3 sm:ml-auto"
					disabled={saving}
				>
					{#if saving}
						<span
							class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
						></span>
						Saving...
					{:else}
						{step === 'terms' ? 'Accept and Continue' : 'Continue'}
						<Icon name="arrow-right" size={17} />
					{/if}
				</Button>

				{#if step !== 'terms'}
					<button
						type="submit"
						name="exit"
						value="1"
						class="order-2 cursor-pointer text-center text-sm font-semibold text-muted transition hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-50 sm:ml-4"
						disabled={saving}
					>
						Save and exit
					</button>
				{/if}
			</div>
		</form>
	{/if}
</div>
