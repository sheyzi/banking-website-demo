import { getAdminCounts, requireAdmin } from '#lib/server/admin';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, url }) => {
	const nextPath = `${url.pathname}${url.search}`;
	const { user, profile } = await requireAdmin(locals, nextPath);
	const { counts, error: countsError } = await getAdminCounts(locals.supabase);

	return {
		admin: profile,
		adminEmail: user.email ?? '',
		counts,
		countsError: Boolean(countsError)
	};
};
