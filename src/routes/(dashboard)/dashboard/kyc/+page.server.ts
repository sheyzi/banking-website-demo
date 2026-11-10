import { error, redirect } from '@sveltejs/kit';
import { getKycApplication, kycActions } from '#lib/server/kyc';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, locals: { supabase } }) => {
	const { user } = await parent();

	if (!user) {
		redirect(303, '/login');
	}

	const { application, error: kycError } = await getKycApplication(supabase, user.id);

	if (kycError) {
		error(500, 'We could not load your identity verification.');
	}

	return { application };
};

export const actions = kycActions;
