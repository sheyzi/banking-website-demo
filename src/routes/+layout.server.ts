import { getSiteContactSettings } from '#lib/server/site-settings';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals: { safeGetSession, supabase } }) => {
	const [{ user }, siteContactResult] = await Promise.all([
		safeGetSession(),
		getSiteContactSettings(supabase)
	]);

	return {
		user,
		siteContact: siteContactResult.contact
	};
};
