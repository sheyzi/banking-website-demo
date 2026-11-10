import { getRecentReviews } from '#lib/server/admin';
import { getMemberStats } from '#lib/server/members';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { supabase } }) => {
	const [{ reviews, error: recentError }, memberStats] = await Promise.all([
		getRecentReviews(supabase, 8),
		getMemberStats(supabase)
	]);
	const today = new Intl.DateTimeFormat('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric'
	}).format(new Date());

	return {
		reviews,
		recentError: Boolean(recentError),
		memberStats,
		today
	};
};
