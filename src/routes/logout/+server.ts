import { redirect } from '@sveltejs/kit';
import { pinCookieName } from '#lib/server/pin';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals: { supabase }, cookies }) => {
	await supabase.auth.signOut();
	cookies.delete(pinCookieName, { path: '/' });

	redirect(303, '/login');
};
