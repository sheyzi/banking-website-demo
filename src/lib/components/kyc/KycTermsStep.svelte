<script lang="ts">
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { KycFormData } from '#lib/types';
	import type { KycFormErrors } from '#lib/utils/kyc';

	interface Props {
		form: KycFormData;
		errors: KycFormErrors;
	}

	let { form, errors }: Props = $props();
</script>

<div>
	<div class="flex items-start gap-3">
		<span
			class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-500"
		>
			<Icon name="shield-check" size={22} />
		</span>
		<div>
			<h2 class="text-xl text-navy-900">Verify your identity</h2>
			<p class="mt-1 text-sm leading-6 text-muted">
				Complete your identity verification to unlock local and international transfers. It takes
				about three minutes.
			</p>
		</div>
	</div>

	<div class="mt-5 grid gap-3 sm:grid-cols-3">
		<div class="rounded-xl border border-line bg-cream-100/60 p-4">
			<Icon name="credit-card" size={18} class="text-gold-600" />
			<p class="mt-2 text-xs font-semibold text-navy-900">Government-issued ID</p>
			<p class="mt-1 text-[0.68rem] leading-5 text-muted">
				Passport, national ID, or driver's license.
			</p>
		</div>
		<div class="rounded-xl border border-line bg-cream-100/60 p-4">
			<Icon name="map-pin" size={18} class="text-gold-600" />
			<p class="mt-2 text-xs font-semibold text-navy-900">Current address</p>
			<p class="mt-1 text-[0.68rem] leading-5 text-muted">
				Your residential address and contact details.
			</p>
		</div>
		<div class="rounded-xl border border-line bg-cream-100/60 p-4">
			<Icon name="users" size={18} class="text-gold-600" />
			<p class="mt-2 text-xs font-semibold text-navy-900">Next of kin</p>
			<p class="mt-1 text-[0.68rem] leading-5 text-muted">
				A trusted contact and their relationship to you.
			</p>
		</div>
	</div>

	<div class="mt-6 rounded-xl border border-line bg-cream-100/60 p-4 sm:p-5">
		<h3 class="text-sm font-semibold text-navy-900">Identity verification agreement</h3>
		<p class="mt-2 text-xs leading-6 text-muted">
			I confirm that the information and documents I provide are accurate and belong to me. I
			authorize BMU to verify my identity, check my documents, and keep a record of this
			application. I understand that transfers stay locked until the application is approved.
		</p>
		<p class="mt-2 text-xs leading-6 text-muted">
			I agree to the
			<a
				href={resolve('terms')}
				class="font-semibold text-navy-900 underline decoration-gold-500/60 underline-offset-2 hover:text-gold-700"
				>Terms of Service</a
			>
			and
			<a
				href={resolve('privacy')}
				class="font-semibold text-navy-900 underline decoration-gold-500/60 underline-offset-2 hover:text-gold-700"
				>Privacy Policy</a
			>.
		</p>

		<label class="mt-4 flex items-start gap-2.5 text-xs leading-5 text-navy-800">
			<input
				type="checkbox"
				bind:checked={form.termsAccepted}
				class="mt-0.5 h-4 w-4 shrink-0 rounded border-line text-gold-600 focus:ring-gold-500/30"
			/>
			<span
				>I accept the identity verification agreement and confirm that the information I provide is
				accurate.</span
			>
		</label>
		{#if errors.terms}
			<p class="mt-2 text-xs text-red-700" role="alert">{errors.terms}</p>
		{/if}
	</div>

	<div class="mt-4 flex justify-end">
		<a
			href={resolve('dashboard')}
			class="text-xs font-semibold text-muted transition hover:text-navy-900"
		>
			Decline and return to dashboard
		</a>
	</div>
</div>
