import { error, fail, redirect } from '@sveltejs/kit';
import { getAdminKyc, requireAdmin, reviewErrorMessage } from '#lib/server/admin';
import type { Actions, PageServerLoad } from './$types';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const load: PageServerLoad = async ({ params, url, locals }) => {
	await requireAdmin(locals, url.pathname);

	if (!uuidPattern.test(params.userId)) {
		error(404, 'That KYC application could not be found.');
	}

	const {
		application,
		member,
		reviewerName,
		documents,
		error: kycError
	} = await getAdminKyc(locals.supabase, params.userId);

	if (kycError) {
		error(500, 'We could not load this KYC application.');
	}

	if (!application) {
		error(404, 'That KYC application could not be found.');
	}

	return { application, member, reviewerName, documents };
};

export const actions: Actions = {
	default: async ({ request, params, locals }) => {
		await requireAdmin(locals);

		const form = await request.formData();
		const decision = String(form.get('decision') ?? '').trim();
		const reason = String(form.get('reason') ?? '')
			.trim()
			.slice(0, 1000);

		if (decision !== 'approve' && decision !== 'reject') {
			return fail(400, { message: 'Choose approve or reject.' });
		}

		if (decision === 'reject' && !reason) {
			return fail(400, { message: 'Enter a reason before rejecting this application.' });
		}

		const { error: reviewError } = await locals.supabase.rpc('review_kyc', {
			p_user_id: params.userId,
			p_decision: decision,
			p_reason: decision === 'reject' ? reason : null
		});

		if (reviewError) {
			return fail(400, { message: reviewErrorMessage(reviewError.message, 'kyc') });
		}

		redirect(
			303,
			`/admin/kyc?tab=pending&done=${decision === 'approve' ? 'approved' : 'rejected'}`
		);
	}
};
