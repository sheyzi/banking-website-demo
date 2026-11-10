import { error, fail } from '@sveltejs/kit';
import { sendMemberPasswordReset } from '#lib/server/password-reset';
import { loadMemberDetail } from '#lib/server/members';
import { requireAdmin } from '#lib/server/admin';
import type { Actions, PageServerLoad } from './$types';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const load: PageServerLoad = async ({ params, url, locals }) => {
	const { user } = await requireAdmin(locals, url.pathname);

	if (!uuidPattern.test(params.userId)) {
		error(404, 'That member could not be found.');
	}

	const detail = await loadMemberDetail(locals.supabase, params.userId);

	if (detail.error) {
		error(500, 'We could not load this member.');
	}

	if (!detail.profile) {
		error(404, 'That member could not be found.');
	}

	return {
		...detail,
		isSelf: user.id === params.userId
	};
};

function roleMessage(role: string) {
	return role === 'admin'
		? 'Admin access granted. The member can now sign in at /admin/login.'
		: 'Admin access removed. The account is now a member account.';
}

export const actions: Actions = {
	updateProfile: async ({ request, params, locals }) => {
		await requireAdmin(locals);

		const form = await request.formData();
		const { error: updateError } = await locals.supabase.rpc('admin_update_member', {
			p_user_id: params.userId,
			p_phone: String(form.get('phone') ?? ''),
			p_address_line1: String(form.get('addressLine1') ?? ''),
			p_address_line2: String(form.get('addressLine2') ?? ''),
			p_city: String(form.get('city') ?? ''),
			p_state: String(form.get('state') ?? ''),
			p_country: String(form.get('country') ?? ''),
			p_zip: String(form.get('zip') ?? ''),
			p_account_type: String(form.get('accountType') ?? '')
		});

		if (updateError) {
			const message = updateError.message.includes('account type')
				? 'Choose a valid account type.'
				: updateError.message.includes('too long')
					? 'One of the contact details is too long.'
					: 'We could not save this member. Try again.';

			return fail(400, { message });
		}

		return { success: true, message: 'Member contact details saved.' };
	},

	setRole: async ({ request, params, locals }) => {
		await requireAdmin(locals);

		const form = await request.formData();
		const role = String(form.get('role') ?? '').trim();

		if (role !== 'member' && role !== 'admin') {
			return fail(400, { message: 'Choose a valid role.' });
		}

		const { error: roleError } = await locals.supabase.rpc('admin_set_member_role', {
			p_user_id: params.userId,
			p_role: role
		});

		if (roleError) {
			const message = roleError.message.includes('your own')
				? 'You cannot change your own admin access.'
				: roleError.message.includes('not found')
					? 'That member could not be found.'
					: 'We could not update this role. Try again.';

			return fail(400, { message });
		}

		return { success: true, message: roleMessage(role) };
	},

	resetPin: async ({ params, locals }) => {
		await requireAdmin(locals);

		const { error: resetError } = await locals.supabase.rpc('admin_reset_member_pin', {
			p_user_id: params.userId
		});

		if (resetError) {
			return fail(400, { message: 'We could not reset this transaction PIN. Try again.' });
		}

		return {
			success: true,
			message:
				'Transaction PIN cleared. The member will create a new PIN the next time they sign in.'
		};
	},

	sendPasswordReset: async ({ params, url, locals }) => {
		await requireAdmin(locals);

		const { data: accessRows, error: accessError } = await locals.supabase.rpc(
			'admin_member_access',
			{
				p_user_id: params.userId
			}
		);

		if (accessError) {
			return fail(500, { message: 'We could not load this member email address.' });
		}

		const email = (accessRows as { email: string | null }[] | null)?.[0]?.email;

		if (!email) {
			return fail(404, { message: 'That member does not have an email address.' });
		}

		const resetError = await sendMemberPasswordReset(email, url.origin);

		if (resetError) {
			return fail(500, {
				message: 'We could not send the password reset email. Try again in a moment.'
			});
		}

		return {
			success: true,
			message: `Password reset email sent to ${email}. It contains a secure link that expires automatically.`
		};
	}
};
