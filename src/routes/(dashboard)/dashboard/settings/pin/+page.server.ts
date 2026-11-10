import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, locals: { safeGetSession, supabase } }) => {
		const { user } = await safeGetSession();

		if (!user) {
			redirect(303, '/login');
		}

		const data = await request.formData();
		const currentPin = String(data.get('currentPin') ?? '').trim();
		const newPin = String(data.get('newPin') ?? '').trim();
		const confirmPin = String(data.get('confirmPin') ?? '').trim();

		if (!/^\d{6}$/.test(currentPin)) {
			return fail(400, { message: 'Enter your current 6-digit PIN.' });
		}

		if (!/^\d{6}$/.test(newPin)) {
			return fail(400, { message: 'Create a new 6-digit PIN.' });
		}

		if (newPin !== confirmPin) {
			return fail(400, { message: 'The new PINs do not match.' });
		}

		if (newPin === currentPin) {
			return fail(400, { message: 'Choose a PIN that is different from your current one.' });
		}

		const { data: verified, error: verifyError } = await supabase.rpc('verify_member_pin', {
			pin: currentPin
		});

		if (verifyError) {
			return fail(500, { message: 'We could not verify your current PIN. Try again.' });
		}

		if (!verified) {
			return fail(400, {
				message:
					'Your current PIN is not correct. After five failed attempts, access is locked for 15 minutes.'
			});
		}

		const { error: updateError } = await supabase.rpc('set_member_pin', { pin: newPin });

		if (updateError) {
			return fail(500, { message: 'We could not update your PIN. Try again.' });
		}

		return { success: true };
	}
};
