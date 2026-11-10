import { error, fail, redirect } from '@sveltejs/kit';
import { getAdminTransaction, requireAdmin, reviewErrorMessage } from '#lib/server/admin';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	await requireAdmin(locals, url.pathname);

	const {
		transaction,
		member,
		reviewerName,
		summary,
		proof,
		error: transactionError
	} = await getAdminTransaction(locals.supabase, params.reference, 'deposit');

	if (transactionError) {
		error(500, 'We could not load this deposit.');
	}

	if (!transaction) {
		error(404, 'That deposit could not be found.');
	}

	return { transaction, member, reviewerName, summary, proof };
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
			return fail(400, { message: 'Enter a reason before rejecting this deposit.' });
		}

		const { error: reviewError } = await locals.supabase.rpc('review_transaction', {
			p_reference: params.reference,
			p_decision: decision,
			p_reason: decision === 'reject' ? reason : null
		});

		if (reviewError) {
			return fail(400, { message: reviewErrorMessage(reviewError.message, 'transaction') });
		}

		redirect(
			303,
			`/admin/deposits?tab=pending&done=${decision === 'approve' ? 'approved' : 'rejected'}`
		);
	}
};
