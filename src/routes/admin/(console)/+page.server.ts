import { getRecentReviews } from '#lib/server/admin';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { supabase } }) => {
	const { reviews, error: recentError } = await getRecentReviews(supabase, 8);
	const today = new Intl.DateTimeFormat('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric'
	}).format(new Date());

	return {
		reviews,
		recentError: Boolean(recentError),
		today
	};
};
