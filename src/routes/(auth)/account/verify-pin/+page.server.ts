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

	if (!hasPin) {
		redirect(303, '/account/setup-pin');
	}

	if (verifyPinCookie(cookies.get(pinCookieName), user.id)) {
		redirect(303, '/dashboard');
	}

	return {};
};

export const actions: Actions = {
	verify: async ({ request, locals: { safeGetSession, supabase }, cookies }) => {
		const { user } = await safeGetSession();

		if (!user) {
			redirect(303, '/login');
		}

		const data = await request.formData();
		const pin = String(data.get('pin') ?? '').trim();

		if (!/^\d{6}$/.test(pin)) {
			return fail(400, { message: 'Enter your 6-digit PIN.' });
		}

		const { data: verified, error } = await supabase.rpc('verify_member_pin', { pin });

		if (error) {
			return fail(500, { message: 'We could not verify your PIN. Try again.' });
		}

		if (!verified) {
			return fail(400, {
				message:
					'That PIN is not correct. After five failed attempts, access is locked for 15 minutes.'
			});
		}

		cookies.set(pinCookieName, createPinCookie(user.id), pinCookieOptions);

		redirect(303, '/dashboard?welcome=login');
	},

	signout: async ({ locals: { supabase }, cookies }) => {
		await supabase.auth.signOut();
		cookies.delete(pinCookieName, { path: '/' });

		redirect(303, '/login');
	}
};
