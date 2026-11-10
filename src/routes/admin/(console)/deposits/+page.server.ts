import { error } from '@sveltejs/kit';
import { loadTransactionQueue, parseAdminQueue } from '#lib/server/admin';
import { ADMIN_PAGE_SIZE, adminPageCount } from '#lib/utils/admin';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { supabase } }) => {
	const filters = parseAdminQueue(url);

	const [queueResult, reviewedResult] = await Promise.all([
		loadTransactionQueue(supabase, 'deposit', filters),
		supabase
			.from('transactions')
			.select('id', { count: 'exact', head: true })
			.eq('type', 'deposit')
			.not('method', 'is', null)
			.in('status', ['completed', 'failed'])
	]);

	if (queueResult.error || reviewedResult.error) {
		error(500, 'We could not load the deposit queue.');
	}

	return {
		filters,
		transactions: queueResult.rows,
		count: queueResult.count,
		pageCount: adminPageCount(queueResult.count),
		pageSize: ADMIN_PAGE_SIZE,
		reviewedCount: reviewedResult.count ?? 0,
		done: url.searchParams.get('done')
	};
};
