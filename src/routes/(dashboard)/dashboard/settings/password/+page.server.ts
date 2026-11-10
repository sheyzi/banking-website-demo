import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, locals: { safeGetSession, supabase } }) => {
		const { user } = await safeGetSession();

		if (!user?.email) {
			redirect(303, '/login');
		}

		const data = await request.formData();
		const currentPassword = String(data.get('currentPassword') ?? '');
		const newPassword = String(data.get('newPassword') ?? '');
		const confirmPassword = String(data.get('confirmPassword') ?? '');

		if (!currentPassword || !newPassword || !confirmPassword) {
			return fail(400, { message: 'Complete all three password fields.' });
		}

		if (newPassword.length < 8) {
			return fail(400, { message: 'Use a new password with at least 8 characters.' });
		}

		if (newPassword !== confirmPassword) {
			return fail(400, { message: 'The new passwords do not match.' });
		}

		if (newPassword === currentPassword) {
			return fail(400, { message: 'Choose a password that is different from your current one.' });
		}

		const { error: verifyError } = await supabase.auth.signInWithPassword({
			email: user.email,
			password: currentPassword
		});

		if (verifyError) {
			return fail(400, { message: 'Your current password is not correct.' });
		}

		const { error: updateError } = await supabase.auth.updateUser({
			password: newPassword
		});

		if (updateError) {
			return fail(500, { message: 'We could not update your password. Try again.' });
		}

		const { error: signOutError } = await supabase.auth.signOut({ scope: 'others' });

		if (signOutError) {
			return {
				success: true,
				warning: 'Password updated, but other sessions could not be signed out.'
			};
		}

		return { success: true };
	}
};
