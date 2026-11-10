import { error } from '@sveltejs/kit';
import { getMemberStats, loadMembers, parseMemberFilters } from '#lib/server/members';
import { ADMIN_PAGE_SIZE, adminPageCount } from '#lib/utils/admin';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { supabase } }) => {
	const filters = parseMemberFilters(url);
	const [membersResult, stats] = await Promise.all([
		loadMembers(supabase, filters),
		getMemberStats(supabase)
	]);

	if (membersResult.error) {
		error(500, 'We could not load the member directory.');
	}

	return {
		filters,
		members: membersResult.members,
		count: membersResult.count,
		pageCount: adminPageCount(membersResult.count),
		pageSize: ADMIN_PAGE_SIZE,
		stats
	};
};
