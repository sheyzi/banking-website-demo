import { kycDocumentRequirements, kycSteps } from '#lib/data/kyc';
import type {
	KycApplication,
	KycDocumentType,
	KycFormData,
	KycProfileContext,
	KycStep,
	Profile
} from '#lib/types';
import { isAdult } from '#lib/utils/date';
import { formatDateTime } from '#lib/utils/format';

export interface KycFormErrors {
	terms?: string;
	title?: string;
	gender?: string;
	phone?: string;
	zip?: string;
	dateOfBirth?: string;
	taxId?: string;
	employmentType?: string;
	annualIncomeRange?: string;
	addressLine1?: string;
	city?: string;
	state?: string;
	nationality?: string;
	kinName?: string;
	kinAddress?: string;
	kinRelationship?: string;
	kinAge?: string;
	documentType?: string;
	documentFront?: string;
	documentBack?: string;
	selfie?: string;
}

export function kycFormFromApplication(
	application: KycApplication | null,
	profile: Profile
): KycFormData {
	return {
		termsAccepted: Boolean(application?.terms_accepted_at),
		title: application?.title ?? '',
		gender: application?.gender ?? '',
		phone: application?.phone ?? profile.phone ?? '',
		zip: application?.zip ?? profile.zip ?? '',
		dateOfBirth: application?.date_of_birth ?? profile.date_of_birth ?? '',
		taxId: application?.tax_id ?? '',
		employmentType: application?.employment_type ?? '',
		annualIncomeRange: application?.annual_income_range ?? '',
		addressLine1: application?.address_line1 ?? profile.address_line1 ?? '',
		addressLine2: application?.address_line2 ?? profile.address_line2 ?? '',
		city: application?.city ?? profile.city ?? '',
		state: application?.state ?? profile.state ?? '',
		nationality: application?.nationality ?? profile.country ?? 'United States',
		kinName: application?.kin_name ?? '',
		kinAddress: application?.kin_address ?? '',
		kinRelationship: application?.kin_relationship ?? '',
		kinAge:
			application?.kin_age !== null && application?.kin_age !== undefined
				? String(application.kin_age)
				: '',
		documentType: application?.document_type ?? '',
		documentFrontPath: application?.document_front_path ?? '',
		documentFrontName: application?.document_front_name ?? '',
		documentBackPath: application?.document_back_path ?? '',
		documentBackName: application?.document_back_name ?? '',
		selfiePath: application?.selfie_path ?? '',
		selfieName: application?.selfie_name ?? ''
	};
}

export function kycFormPayload(form: KycFormData) {
	return {
		termsAccepted: form.termsAccepted,
		title: form.title,
		gender: form.gender,
		phone: form.phone,
		zip: form.zip,
		dateOfBirth: form.dateOfBirth,
		taxId: form.taxId,
		employmentType: form.employmentType,
		annualIncomeRange: form.annualIncomeRange,
		addressLine1: form.addressLine1,
		addressLine2: form.addressLine2,
		city: form.city,
		state: form.state,
		nationality: form.nationality,
		kinName: form.kinName,
		kinAddress: form.kinAddress,
		kinRelationship: form.kinRelationship,
		kinAge: form.kinAge,
		documentType: form.documentType,
		documentFrontPath: form.documentFrontPath,
		documentFrontName: form.documentFrontName,
		documentBackPath: form.documentBackPath,
		documentBackName: form.documentBackName,
		selfiePath: form.selfiePath,
		selfieName: form.selfieName
	};
}

export function kycStepIndex(step: KycStep) {
	return kycSteps.findIndex((item) => item.id === step);
}

export function nextKycStep(step: KycStep): KycStep {
	const index = kycStepIndex(step);
	return kycSteps[Math.min(index + 1, kycSteps.length - 1)].id;
}

export function previousKycStep(step: KycStep): KycStep {
	const index = kycStepIndex(step);
	return kycSteps[Math.max(index - 1, 0)].id;
}

export function kycProgress(completedSteps: KycStep[]) {
	const completed = new Set(completedSteps.filter((step) => kycStepIndex(step) >= 0));
	return Math.min(100, Math.round((completed.size / kycSteps.length) * 100));
}

export function requiredDocumentSlots(documentType: KycDocumentType | '') {
	if (!documentType) return [];
	return kycDocumentRequirements[documentType] ?? [];
}

export function kycStepErrors(
	step: KycStep,
	form: KycFormData,
	profile: KycProfileContext
): KycFormErrors {
	const errors: KycFormErrors = {};

	if (step === 'terms' && !form.termsAccepted) {
		errors.terms = 'Accept the verification terms to continue.';
	}

	if (step === 'personal') {
		if (!form.title) errors.title = 'Choose your title.';
		if (!form.gender) errors.gender = 'Choose your gender.';
		if (!form.phone.trim()) {
			errors.phone = 'Enter your phone number.';
		} else if (!/^\+\d{1,3}\s?[\d().\s-]{7,}$/.test(form.phone.trim())) {
			errors.phone = 'Enter a valid phone number with your country code.';
		}
		if (!form.zip.trim()) {
			errors.zip = 'Enter your ZIP or postal code.';
		}
		if (!profile.dateOfBirth && !form.dateOfBirth) {
			errors.dateOfBirth = 'Enter your date of birth.';
		} else if (form.dateOfBirth && !isAdult(form.dateOfBirth)) {
			errors.dateOfBirth = 'You must be at least 18 years old.';
		}
	}

	if (step === 'employment') {
		if (!form.taxId.trim()) {
			errors.taxId = 'Enter your state security number.';
		} else if (form.taxId.trim().length < 4 || form.taxId.trim().length > 30) {
			errors.taxId = 'Enter a valid state security number.';
		}
		if (!form.employmentType) errors.employmentType = 'Choose your employment type.';
		if (!form.annualIncomeRange) {
			errors.annualIncomeRange = 'Choose your annual income range.';
		}
	}

	if (step === 'address') {
		if (!form.addressLine1.trim()) errors.addressLine1 = 'Enter your street address.';
		if (!form.city.trim()) errors.city = 'Enter your city.';
		if (!form.state.trim()) {
			errors.state =
				form.nationality === 'United States'
					? 'Choose your state.'
					: 'Enter your state or province.';
		}
		if (!form.nationality.trim()) errors.nationality = 'Choose your nationality.';
	}

	if (step === 'next_of_kin') {
		if (!form.kinName.trim()) errors.kinName = 'Enter your next of kin legal name.';
		if (!form.kinAddress.trim()) errors.kinAddress = 'Enter your next of kin address.';
		if (!form.kinRelationship) errors.kinRelationship = 'Choose your relationship.';
		const age = Number(form.kinAge);
		if (!form.kinAge.trim()) {
			errors.kinAge = 'Enter your next of kin age.';
		} else if (!Number.isInteger(age) || age < 0 || age > 120) {
			errors.kinAge = 'Enter an age between 0 and 120.';
		}
	}

	if (step === 'documents') {
		if (!form.documentType) {
			errors.documentType = 'Choose a document type.';
		} else {
			const slots = requiredDocumentSlots(form.documentType);
			if (slots.includes('front') && !form.documentFrontPath) {
				errors.documentFront = 'Upload the front of your document.';
			}
			if (slots.includes('back') && !form.documentBackPath) {
				errors.documentBack = 'Upload the back of your document.';
			}
			if (slots.includes('selfie') && !form.selfiePath) {
				errors.selfie = 'Upload your passport photograph.';
			}
		}
	}

	if (step === 'review') {
		for (const item of kycSteps) {
			if (item.id === 'review') continue;
			Object.assign(errors, kycStepErrors(item.id, form, profile));
		}
	}

	return errors;
}

export function kycDocumentTypeLabel(documentType: KycDocumentType | null | undefined) {
	if (documentType === 'passport') return "Int'l Passport";
	if (documentType === 'national_id') return 'National ID';
	if (documentType === 'drivers_license') return "Driver's License";
	return 'Not selected';
}

export function maskTaxId(taxId: string | null | undefined) {
	if (!taxId) return 'Not provided';
	return `•••• ${taxId.slice(-4)}`;
}

export function formatKycDate(value: string | null | undefined) {
	if (!value) return 'Not provided';
	return formatDateTime(value);
}
