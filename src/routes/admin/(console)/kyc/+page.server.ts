import { error } from '@sveltejs/kit';
import { loadKycQueue, parseAdminQueue } from '#lib/server/admin';
import { ADMIN_PAGE_SIZE, adminPageCount } from '#lib/utils/admin';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { supabase } }) => {
	const filters = parseAdminQueue(url);

	const [queueResult, reviewedResult] = await Promise.all([
		loadKycQueue(supabase, filters),
		supabase
			.from('kyc_applications')
			.select('id', { count: 'exact', head: true })
			.in('status', ['approved', 'rejected'])
	]);

	if (queueResult.error || reviewedResult.error) {
		error(500, 'We could not load the KYC queue.');
	}

	return {
		filters,
		applications: queueResult.rows,
		count: queueResult.count,
		pageCount: adminPageCount(queueResult.count),
		pageSize: ADMIN_PAGE_SIZE,
		reviewedCount: reviewedResult.count ?? 0,
		done: url.searchParams.get('done')
	};
};
