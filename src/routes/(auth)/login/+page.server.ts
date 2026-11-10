import { fail, redirect } from '@sveltejs/kit';
import { pinCookieName } from '#lib/server/pin';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, locals: { supabase } }) => {
	const { user } = await parent();

	if (user) {
		const { data: profile } = await supabase
			.from('profiles')
			.select('role')
			.eq('id', user.id)
			.maybeSingle();

		redirect(303, profile?.role === 'admin' ? '/admin' : '/dashboard');
	}

	return {};
};

export const actions: Actions = {
	default: async ({ request, locals, cookies }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');
		const remember = form.get('remember') === 'on';

		if (!email || !password) {
			return fail(400, {
				email,
				message: 'Enter your email address and password.'
			});
		}

		locals.rememberSession = remember;
		cookies.delete(pinCookieName, { path: '/' });

		const { data: signInData, error: signInError } = await locals.supabase.auth.signInWithPassword({
			email,
			password
		});

		if (signInError || !signInData.user) {
			const message =
				signInError?.message === 'Invalid login credentials'
					? 'That email address or password does not match our records.'
					: (signInError?.message ?? 'We could not sign you in. Try again.');

			return fail(400, { email, message });
		}

		const { data: profile, error: profileError } = await locals.supabase
			.from('profiles')
			.select('role')
			.eq('id', signInData.user.id)
			.maybeSingle();

		if (profileError) {
			return fail(500, { message: 'We could not check your account settings.' });
		}

		if (profile?.role === 'admin') {
			redirect(303, '/admin');
		}

		const { data: hasPin, error: pinCheckError } = await locals.supabase.rpc('has_member_pin');

		if (pinCheckError) {
			return fail(500, { message: 'We could not check your account security settings.' });
		}

		redirect(303, hasPin ? '/account/verify-pin' : '/account/setup-pin');
	}
};
