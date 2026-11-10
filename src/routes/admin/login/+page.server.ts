import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

function safeNext(url: URL) {
	const next = url.searchParams.get('next') ?? '';

	if (
		next.startsWith('/admin') &&
		!next.startsWith('/admin/login') &&
		!next.startsWith('/admin/logout')
	) {
		return next;
	}

	return '/admin';
}

export const load: PageServerLoad = async ({ parent, url, locals: { supabase } }) => {
	const { user } = await parent();

	if (user) {
		const { data: profile, error: profileError } = await supabase
			.from('profiles')
			.select('role')
			.eq('id', user.id)
			.maybeSingle();

		if (profileError) {
			return {
				signedInAs: user.email ?? '',
				error: 'We could not check this account. Try signing in again.'
			};
		}

		if (profile?.role === 'admin') {
			redirect(303, safeNext(url));
		}

		return {
			signedInAs: user.email ?? '',
			error:
				url.searchParams.get('error') === 'member'
					? 'That account does not have admin console access. Sign in with an admin account.'
					: 'You are signed in as a member account. Sign in with an admin account to open the console.'
		};
	}

	return {
		signedInAs: null,
		error:
			url.searchParams.get('error') === 'member'
				? 'That account does not have admin console access.'
				: null
	};
};

export const actions: Actions = {
	default: async ({ request, url, locals }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');

		if (!email || !password) {
			return fail(400, {
				email,
				message: 'Enter your admin email address and password.'
			});
		}

		locals.rememberSession = false;

		const { data: signInData, error: signInError } = await locals.supabase.auth.signInWithPassword({
			email,
			password
		});

		if (signInError || !signInData.user) {
			const message =
				signInError?.message === 'Invalid login credentials'
					? 'That email address or password does not match our records.'
					: 'We could not sign you in. Try again.';

			return fail(400, { email, message });
		}

		const { data: profile, error: profileError } = await locals.supabase
			.from('profiles')
			.select('role')
			.eq('id', signInData.user.id)
			.maybeSingle();

		if (profileError) {
			await locals.supabase.auth.signOut();
			return fail(500, { email, message: 'We could not check this account. Try again.' });
		}

		if (!profile || profile.role !== 'admin') {
			await locals.supabase.auth.signOut();
			return fail(403, {
				email,
				message: 'This account does not have admin console access.'
			});
		}

		redirect(303, safeNext(url));
	}
};
