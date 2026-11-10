import { error, fail, redirect } from '@sveltejs/kit';
import { createPinCookie, pinCookieName, pinCookieOptions, verifyPinCookie } from '#lib/server/pin';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, cookies, locals: { supabase } }) => {
	const { user } = await parent();

	if (!user) {
		redirect(303, '/login');
	}

	const { data: hasPin, error: pinCheckError } = await supabase.rpc('has_member_pin');

	if (pinCheckError) {
		error(500, 'We could not check your PIN status.');
	}

	if (hasPin) {
		if (verifyPinCookie(cookies.get(pinCookieName), user.id)) {
			redirect(303, '/dashboard');
		}

		redirect(303, '/account/verify-pin');
	}

	return {};
};

export const actions: Actions = {
	setup: async ({ request, locals: { safeGetSession, supabase }, cookies }) => {
		const { user } = await safeGetSession();

		if (!user) {
			redirect(303, '/login');
		}

		const data = await request.formData();
		const pin = String(data.get('pin') ?? '').trim();
		const pinConfirm = String(data.get('pinConfirm') ?? '').trim();

		if (!/^\d{6}$/.test(pin)) {
			return fail(400, { message: 'Create a 6-digit PIN.' });
		}

		if (pin !== pinConfirm) {
			return fail(400, { message: 'The PINs do not match.' });
		}

		const { data: hasPin, error: pinCheckError } = await supabase.rpc('has_member_pin');

		if (pinCheckError) {
			return fail(500, { message: 'We could not check your PIN status. Try again.' });
		}

		if (hasPin) {
			redirect(303, '/account/verify-pin');
		}

		const { error: setupError } = await supabase.rpc('setup_member_pin', { pin });

		if (setupError) {
			if (setupError.message.toLowerCase().includes('already exists')) {
				redirect(303, '/account/verify-pin');
			}

			return fail(500, { message: 'We could not save your PIN. Try again.' });
		}

		cookies.set(pinCookieName, createPinCookie(user.id), pinCookieOptions);

		redirect(303, '/dashboard?welcome=setup');
	},

	signout: async ({ locals: { supabase }, cookies }) => {
		await supabase.auth.signOut();
		cookies.delete(pinCookieName, { path: '/' });

		redirect(303, '/login');
	}
};
