import type { IconName } from '#lib/components/ui/icon-types';
import type { KycDocumentType, KycStep } from '#lib/types';

export const kycSteps: { id: KycStep; label: string; short: string }[] = [
	{ id: 'terms', label: 'Terms and Consent', short: 'Terms' },
	{ id: 'personal', label: 'Personal Details', short: 'Personal' },
	{ id: 'employment', label: 'Employment Information', short: 'Employment' },
	{ id: 'address', label: 'Your Address', short: 'Address' },
	{ id: 'next_of_kin', label: 'Registered Next of Kin', short: 'Next of Kin' },
	{ id: 'documents', label: 'Document Upload', short: 'Documents' },
	{ id: 'review', label: 'Review and Submit', short: 'Review' }
];

export const kycTitles = ['Mr', 'Mrs', 'Ms', 'Miss', 'Dr', 'Other'];

export const kycGenders = ['Female', 'Male', 'Other', 'Prefer not to say'];

export const kycEmploymentTypes = [
	'Employed',
	'Self-employed',
	'Unemployed',
	'Retired',
	'Student',
	'Other'
];

export const kycIncomeRanges = [
	'Under $25,000',
	'$25,000 to $49,999',
	'$50,000 to $99,999',
	'$100,000 to $249,999',
	'$250,000 and above'
];

export const kycRelationships = ['Spouse', 'Parent', 'Sibling', 'Child', 'Friend', 'Other'];

export const kycDocumentTypes: {
	id: KycDocumentType;
	label: string;
	description: string;
	icon: IconName;
}[] = [
	{
		id: 'passport',
		label: "Int'l Passport",
		description: 'Photo page and a passport photograph.',
		icon: 'file-text'
	},
	{
		id: 'national_id',
		label: 'National ID',
		description: 'Front and back of your national ID.',
		icon: 'credit-card'
	},
	{
		id: 'drivers_license',
		label: "Driver's License",
		description: 'Front and back of your license.',
		icon: 'credit-card'
	}
];

export const kycDocumentRequirements: Record<KycDocumentType, ('front' | 'back' | 'selfie')[]> = {
	passport: ['front', 'selfie'],
	national_id: ['front', 'back'],
	drivers_license: ['front', 'back']
};

export const kycDocument = {
	bucket: 'kyc-documents',
	maxBytes: 10 * 1024 * 1024,
	acceptedTypes: ['image/png', 'image/jpeg', 'application/pdf'],
	accept: '.png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf'
} as const;

export const kycStatusLabels = {
	not_started: 'Not started',
	draft: 'In progress',
	pending: 'Under review',
	approved: 'Verified',
	rejected: 'Action needed'
} as const;

export const kycStatusDescriptions = {
	not_started: 'Complete identity verification to unlock transfers.',
	draft: 'Continue your identity verification to unlock transfers.',
	pending: 'Your identity verification is being reviewed by a BMU banker.',
	approved: 'Your identity is verified. Transfers are unlocked.',
	rejected: 'Your identity verification needs attention before transfers unlock.'
} as const;
