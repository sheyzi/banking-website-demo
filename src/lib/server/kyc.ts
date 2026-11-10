import { fail, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { kycSteps } from '#lib/data/kyc';
import type {
	KycApplication,
	KycFormData,
	KycProfileContext,
	KycStep,
	KycSummary,
	Profile
} from '#lib/types';
import { kycFormPayload, kycStepErrors, nextKycStep, type KycFormErrors } from '#lib/utils/kyc';

export const notStartedKycSummary: KycSummary = {
	status: 'not_started',
	current_step: null,
	completed_steps: [],
	rejection_reason: null,
	submitted_at: null,
	reviewed_at: null
};

export async function getKycSummary(supabase: SupabaseClient, userId: string) {
	const { data, error } = await supabase
		.from('kyc_applications')
		.select('status, current_step, completed_steps, rejection_reason, submitted_at, reviewed_at')
		.eq('user_id', userId)
		.maybeSingle();

	if (error) {
		return { kyc: notStartedKycSummary, error };
	}

	if (!data) {
		return { kyc: notStartedKycSummary, error: null };
	}

	return {
		kyc: {
			status: data.status,
			current_step: data.current_step,
			completed_steps: Array.isArray(data.completed_steps)
				? (data.completed_steps as KycStep[])
				: [],
			rejection_reason: data.rejection_reason,
			submitted_at: data.submitted_at,
			reviewed_at: data.reviewed_at
		} as KycSummary,
		error: null
	};
}

export async function getKycApplication(supabase: SupabaseClient, userId: string) {
	const { data, error } = await supabase
		.from('kyc_applications')
		.select('*')
		.eq('user_id', userId)
		.maybeSingle();

	if (error) {
		return { application: null, error };
	}

	return { application: (data as KycApplication | null) ?? null, error: null };
}

export function isKycApproved(kyc: KycSummary | null | undefined) {
	return kyc?.status === 'approved';
}

function profileContext(
	profile: Pick<
		Profile,
		'full_name' | 'first_name' | 'last_name' | 'date_of_birth' | 'account_type'
	>,
	user: User
): KycProfileContext {
	const name =
		profile.full_name ??
		[profile.first_name, profile.last_name].filter(Boolean).join(' ') ??
		user.email ??
		'BMU member';

	return {
		fullName: name || 'BMU member',
		email: user.email ?? '',
		dateOfBirth: profile.date_of_birth ?? '',
		accountType: profile.account_type ?? 'Checking Account'
	};
}

function stringValue(value: unknown) {
	if (typeof value === 'string') return value;
	if (typeof value === 'number') return String(value);
	return '';
}

function parseKycForm(raw: string): KycFormData | null {
	try {
		const value = JSON.parse(raw) as Record<string, unknown>;

		const documentType =
			value.documentType === 'passport' ||
			value.documentType === 'national_id' ||
			value.documentType === 'drivers_license'
				? value.documentType
				: '';

		return {
			termsAccepted: value.termsAccepted === true,
			title: stringValue(value.title),
			gender: stringValue(value.gender),
			phone: stringValue(value.phone),
			zip: stringValue(value.zip),
			dateOfBirth: stringValue(value.dateOfBirth),
			taxId: stringValue(value.taxId),
			employmentType: stringValue(value.employmentType),
			annualIncomeRange: stringValue(value.annualIncomeRange),
			addressLine1: stringValue(value.addressLine1),
			addressLine2: stringValue(value.addressLine2),
			city: stringValue(value.city),
			state: stringValue(value.state),
			nationality: stringValue(value.nationality),
			kinName: stringValue(value.kinName),
			kinAddress: stringValue(value.kinAddress),
			kinRelationship: stringValue(value.kinRelationship),
			kinAge: stringValue(value.kinAge),
			documentType,
			documentFrontPath: stringValue(value.documentFrontPath),
			documentFrontName: stringValue(value.documentFrontName),
			documentBackPath: stringValue(value.documentBackPath),
			documentBackName: stringValue(value.documentBackName),
			selfiePath: stringValue(value.selfiePath),
			selfieName: stringValue(value.selfieName)
		};
	} catch {
		return null;
	}
}

function parseCompletedSteps(raw: string) {
	try {
		const value = JSON.parse(raw);
		if (!Array.isArray(value)) return [];

		const valid = new Set(kycSteps.map((step) => step.id));
		return value.filter((step): step is KycStep => valid.has(step));
	} catch {
		return [];
	}
}

async function getProfileContext(locals: App.Locals, user: User) {
	const { data: profile, error } = await locals.supabase
		.from('profiles')
		.select('full_name, first_name, last_name, date_of_birth, account_type')
		.eq('id', user.id)
		.single();

	if (error || !profile) {
		return null;
	}

	return profileContext(profile, user);
}

function kycError(message: string) {
	if (message.includes('cannot be edited')) {
		return 'This verification is under review and cannot be edited right now.';
	}

	if (message.includes('at least 18')) {
		return 'You must be at least 18 years old to verify your identity.';
	}

	if (message.includes('Complete all required')) {
		return 'Complete every required detail before submitting.';
	}

	if (message.includes('Upload the')) {
		return 'Upload all required identity documents before submitting.';
	}

	if (message.includes('Choose a document type')) {
		return 'Choose a document type before submitting.';
	}

	if (message.includes('Accept the verification terms')) {
		return 'Accept the verification terms before submitting.';
	}

	if (message.includes('Not authenticated')) {
		return 'Your session expired. Sign in again.';
	}

	return 'We could not save your identity verification. Try again.';
}

function fieldErrorResponse(errors: KycFormErrors) {
	const first = Object.values(errors).find(Boolean);
	return fail(400, {
		message: first ?? 'Check the highlighted fields.',
		errors
	});
}

export async function saveKycDraft({ request, locals }: RequestEvent) {
	const { user } = await locals.safeGetSession();

	if (!user) {
		redirect(303, '/login');
	}

	const form = await request.formData();
	const data = String(form.get('data') ?? '');
	const step = String(form.get('step') ?? '') as KycStep;
	const completedSteps = parseCompletedSteps(String(form.get('completedSteps') ?? '[]'));
	const exit = form.get('exit') === '1';
	const kycForm = parseKycForm(data);

	if (!kycForm || !kycSteps.some((item) => item.id === step)) {
		return fail(400, { message: 'Could not read the verification form. Try again.' });
	}

	const context = await getProfileContext(locals, user);

	if (!context) {
		return fail(500, { message: 'We could not load your profile. Try again.' });
	}

	if (context.dateOfBirth) {
		kycForm.dateOfBirth = context.dateOfBirth;
	}

	const errors = kycStepErrors(step, kycForm, context);

	if (Object.keys(errors).length > 0) {
		return fieldErrorResponse(errors);
	}

	const nextCompletedSteps = Array.from(new Set([...completedSteps, step]));

	const { data: application, error } = await locals.supabase.rpc('save_kyc_draft', {
		p_data: kycFormPayload(kycForm),
		p_current_step: nextKycStep(step),
		p_completed_steps: nextCompletedSteps
	});

	if (error) {
		return fail(400, { message: kycError(error.message) });
	}

	const saved = (Array.isArray(application) ? application[0] : application) as KycApplication;

	return {
		success: true,
		kyc: saved,
		nextStep: nextKycStep(step),
		completedSteps: nextCompletedSteps,
		exit
	};
}

export async function submitKycApplication({ request, locals }: RequestEvent) {
	const { user } = await locals.safeGetSession();

	if (!user) {
		redirect(303, '/login');
	}

	const form = await request.formData();
	const kycForm = parseKycForm(String(form.get('data') ?? ''));

	if (!kycForm) {
		return fail(400, { message: 'Could not read the verification form. Try again.' });
	}

	const context = await getProfileContext(locals, user);

	if (!context) {
		return fail(500, { message: 'We could not load your profile. Try again.' });
	}

	if (context.dateOfBirth) {
		kycForm.dateOfBirth = context.dateOfBirth;
	}

	const errors = kycStepErrors('review', kycForm, context);

	if (Object.keys(errors).length > 0) {
		return fieldErrorResponse(errors);
	}

	const allSteps = kycSteps.map((step) => step.id);

	const { error: saveError } = await locals.supabase.rpc('save_kyc_draft', {
		p_data: kycFormPayload(kycForm),
		p_current_step: 'review',
		p_completed_steps: allSteps
	});

	if (saveError) {
		return fail(400, { message: kycError(saveError.message) });
	}

	const { data: application, error: submitError } = await locals.supabase.rpc('submit_kyc');

	if (submitError) {
		return fail(400, { message: kycError(submitError.message) });
	}

	const submitted = (Array.isArray(application) ? application[0] : application) as KycApplication;

	return { success: true, kyc: submitted };
}

export const kycActions = {
	saveDraft: saveKycDraft,
	submitApplication: submitKycApplication
};
