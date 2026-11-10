<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import KycDocumentUpload from './KycDocumentUpload.svelte';
	import { kycDocumentTypes } from '#lib/data/kyc';
	import type { KycDocumentType, KycFormData } from '#lib/types';
	import { requiredDocumentSlots, type KycFormErrors } from '#lib/utils/kyc';

	interface Props {
		form: KycFormData;
		errors: KycFormErrors;
		userId: string;
	}

	let { form, errors, userId }: Props = $props();

	const requirements = $derived(requiredDocumentSlots(form.documentType));

	function chooseType(type: KycDocumentType) {
		if (form.documentType === type) return;

		form.documentType = type;
		form.documentFrontPath = '';
		form.documentFrontName = '';
		form.documentBackPath = '';
		form.documentBackName = '';
		form.selfiePath = '';
		form.selfieName = '';
	}

	function clearFront() {
		form.documentFrontPath = '';
		form.documentFrontName = '';
	}

	function clearBack() {
		form.documentBackPath = '';
		form.documentBackName = '';
	}

	function clearSelfie() {
		form.selfiePath = '';
		form.selfieName = '';
	}
</script>

<div>
	<div class="flex items-start gap-3">
		<span
			class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
		>
			<Icon name="file-text" size={18} />
		</span>
		<div>
			<h2 class="text-xl text-navy-900">Document Upload</h2>
			<p class="mt-1 text-sm leading-6 text-muted">
				Provide a clear government-issued photo ID. Documents are stored privately.
			</p>
		</div>
	</div>

	<div class="mt-5 grid gap-3 sm:grid-cols-3">
		{#each kycDocumentTypes as type (type.id)}
			<button
				type="button"
				class="flex cursor-pointer flex-col items-center rounded-xl border px-4 py-4 text-center transition {form.documentType ===
				type.id
					? 'border-gold-500 bg-gold-100/30 ring-1 ring-gold-500'
					: 'border-line bg-cream-50 hover:border-gold-500/50'}"
				onclick={() => chooseType(type.id)}
				aria-pressed={form.documentType === type.id}
			>
				<Icon
					name={type.icon}
					size={20}
					class={form.documentType === type.id ? 'text-gold-700' : 'text-muted'}
				/>
				<span class="mt-2 text-xs font-semibold text-navy-900">{type.label}</span>
				<span class="mt-1 text-[0.65rem] leading-4 text-muted">{type.description}</span>
			</button>
		{/each}
	</div>
	{#if errors.documentType}
		<p class="mt-2 text-xs text-red-700" role="alert">{errors.documentType}</p>
	{/if}

	<div class="mt-5 rounded-xl border border-line bg-cream-100/60 p-4">
		<div class="flex items-start gap-2">
			<Icon name="help-circle" size={16} class="mt-0.5 shrink-0 text-gold-700" />
			<div class="text-xs leading-5 text-muted">
				<p class="font-semibold text-navy-900">To avoid delays when verifying your account</p>
				<ul class="mt-2 space-y-1">
					<li class="flex items-center gap-1.5">
						<Icon name="check" size={12} class="text-sage-700" /> The credential must not be expired.
					</li>
					<li class="flex items-center gap-1.5">
						<Icon name="check" size={12} class="text-sage-700" /> The document must be in good condition
						and clearly visible.
					</li>
					<li class="flex items-center gap-1.5">
						<Icon name="check" size={12} class="text-sage-700" /> All four corners must be inside the
						image.
					</li>
					<li class="flex items-center gap-1.5">
						<Icon name="check" size={12} class="text-sage-700" /> Avoid glare, shadows, and blur.
					</li>
				</ul>
			</div>
		</div>
	</div>

	{#if form.documentType}
		<div class="mt-5 space-y-5">
			<KycDocumentUpload
				label={form.documentType === 'passport' ? 'Passport photo page' : 'Upload front side'}
				hint="Make sure the document is clearly visible and all four corners are in frame."
				{userId}
				path={form.documentFrontPath}
				fileName={form.documentFrontName}
				error={errors.documentFront}
				onchange={(path, name) => {
					form.documentFrontPath = path;
					form.documentFrontName = name;
				}}
				onremove={clearFront}
			/>

			{#if requirements.includes('back')}
				<KycDocumentUpload
					label="Upload back side"
					hint="The back must be visible if your document has information on both sides."
					{userId}
					path={form.documentBackPath}
					fileName={form.documentBackName}
					error={errors.documentBack}
					onchange={(path, name) => {
						form.documentBackPath = path;
						form.documentBackName = name;
					}}
					onremove={clearBack}
				/>
			{/if}

			{#if requirements.includes('selfie')}
				<KycDocumentUpload
					label="Passport photograph"
					hint="A clear photograph of yourself. Your face must be visible and unobstructed."
					{userId}
					path={form.selfiePath}
					fileName={form.selfieName}
					error={errors.selfie}
					onchange={(path, name) => {
						form.selfiePath = path;
						form.selfieName = name;
					}}
					onremove={clearSelfie}
				/>
			{/if}
		</div>
	{:else}
		<p class="mt-4 text-xs text-muted">Choose a document type to see the required uploads.</p>
	{/if}
</div>
