import { redirect } from '@sveltejs/kit';
import { createTransferActions, loadTransferPage } from '#lib/server/transfers';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, url, locals: { supabase } }) => {
	const { user, kyc } = await parent();

	if (!user) {
		redirect(303, '/login');
	}

	const transferData = await loadTransferPage(supabase, user.id, 'international', url);

	return { ...transferData, kyc };
};

export const actions = createTransferActions('international');
