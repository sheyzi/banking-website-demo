<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';
	import type { KycFormData, KycProfileContext, KycStep } from '#lib/types';
	import { formatLongDate } from '#lib/utils/format';
	import { kycDocumentTypeLabel } from '#lib/utils/kyc';

	interface Props {
		form: KycFormData;
		profile: KycProfileContext;
		onedit: (step: KycStep) => void;
	}

	let { form, profile, onedit }: Props = $props();

	const sections: {
		title: string;
		step: KycStep;
		icon: IconName;
		rows: { label: string; value: string }[];
	}[] = $derived([
		{
			title: 'Personal Details',
			step: 'personal',
			icon: 'user',
			rows: [
				{ label: 'Full name', value: profile.fullName },
				{ label: 'Email', value: profile.email },
				{ label: 'Title', value: form.title || 'Not provided' },
				{ label: 'Gender', value: form.gender || 'Not provided' },
				{ label: 'Phone', value: form.phone || 'Not provided' },
				{ label: 'ZIP code', value: form.zip || 'Not provided' },
				{
					label: 'Date of birth',
					value: form.dateOfBirth ? formatLongDate(form.dateOfBirth) : 'Not provided'
				}
			]
		},
		{
			title: 'Employment Information',
			step: 'employment',
			icon: 'briefcase',
			rows: [
				{ label: 'State Security Number', value: form.taxId || 'Not provided' },
				{ label: 'Account type', value: profile.accountType },
				{ label: 'Employment type', value: form.employmentType || 'Not provided' },
				{ label: 'Annual income', value: form.annualIncomeRange || 'Not provided' }
			]
		},
		{
			title: 'Address',
			step: 'address',
			icon: 'map-pin',
			rows: [
				{
					label: 'Street address',
					value: [form.addressLine1, form.addressLine2].filter(Boolean).join(', ') || 'Not provided'
				},
				{ label: 'City', value: form.city || 'Not provided' },
				{ label: 'State', value: form.state || 'Not provided' },
				{ label: 'Nationality', value: form.nationality || 'Not provided' }
			]
		},
		{
			title: 'Next of Kin',
			step: 'next_of_kin',
			icon: 'users',
			rows: [
				{ label: 'Legal name', value: form.kinName || 'Not provided' },
				{ label: 'Address', value: form.kinAddress || 'Not provided' },
				{ label: 'Relationship', value: form.kinRelationship || 'Not provided' },
				{ label: 'Age', value: form.kinAge || 'Not provided' }
			]
		},
		{
			title: 'Documents',
			step: 'documents',
			icon: 'file-text',
			rows: [
				{ label: 'Document type', value: kycDocumentTypeLabel(form.documentType || null) },
				{ label: 'Front', value: form.documentFrontName || 'Not uploaded' },
				...(form.documentBackName ? [{ label: 'Back', value: form.documentBackName }] : []),
				...(form.selfieName ? [{ label: 'Passport photograph', value: form.selfieName }] : [])
			]
		}
	]);
</script>

<div>
	<div class="flex items-start gap-3">
		<span
			class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
		>
			<Icon name="check-circle" size={18} />
		</span>
		<div>
			<h2 class="text-xl text-navy-900">Review and Submit</h2>
			<p class="mt-1 text-sm leading-6 text-muted">
				Check every detail before submitting. Submitting sends the application to a BMU banker.
			</p>
		</div>
	</div>

	<div class="mt-5 space-y-4">
		{#each sections as section (section.step)}
			<section class="rounded-xl border border-line bg-cream-100/50 p-4">
				<div class="flex items-center justify-between gap-3">
					<div class="flex items-center gap-2">
						<Icon name={section.icon} size={15} class="text-gold-600" />
						<h3 class="text-sm font-semibold text-navy-900">{section.title}</h3>
					</div>
					<button
						type="button"
						class="cursor-pointer text-xs font-semibold text-gold-700 transition hover:text-navy-900"
						onclick={() => onedit(section.step)}
					>
						Edit
					</button>
				</div>
				<dl class="mt-3 grid gap-3 sm:grid-cols-2">
					{#each section.rows as row (row.label)}
						<div>
							<dt class="text-[0.6rem] tracking-[0.1em] text-muted uppercase">{row.label}</dt>
							<dd class="mt-0.5 text-sm font-medium break-words text-navy-900">{row.value}</dd>
						</div>
					{/each}
				</dl>
			</section>
		{/each}
	</div>

	<div class="mt-4 rounded-xl border border-line bg-cream-100/60 p-4 text-xs leading-5 text-muted">
		By submitting this application, I confirm that the information and documents are accurate,
		belong to me, and can be verified by BMU. I understand that transfers stay locked until the
		application is approved.
	</div>
</div>
