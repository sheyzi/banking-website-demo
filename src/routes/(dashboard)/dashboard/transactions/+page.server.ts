import { error } from '@sveltejs/kit';
import {
	getAccountSummary,
	loadTransactions,
	parseTransactionFilters,
	TRANSACTIONS_PAGE_SIZE
} from '#lib/server/ledger';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, url, locals: { supabase } }) => {
	const { user } = await parent();

	if (!user) {
		error(401, 'Sign in to view your transactions.');
	}

	const filters = parseTransactionFilters(url);

	const [summaryResult, firstPage] = await Promise.all([
		getAccountSummary(supabase),
		loadTransactions(supabase, filters, {
			limit: TRANSACTIONS_PAGE_SIZE,
			offset: (filters.page - 1) * TRANSACTIONS_PAGE_SIZE
		})
	]);

	if (summaryResult.error || firstPage.error) {
		error(500, 'We could not load your transactions.');
	}

	const pageCount = Math.max(1, Math.ceil(firstPage.count / TRANSACTIONS_PAGE_SIZE));
	const page = Math.min(filters.page, pageCount);
	let transactions = firstPage.transactions;

	if (page !== filters.page) {
		const clamped = await loadTransactions(
			supabase,
			{ ...filters, page },
			{
				limit: TRANSACTIONS_PAGE_SIZE,
				offset: (page - 1) * TRANSACTIONS_PAGE_SIZE
			}
		);

		if (clamped.error) {
			error(500, 'We could not load your transactions.');
		}

		transactions = clamped.transactions;
	}

	return {
		summary: summaryResult.summary,
		transactions,
		count: firstPage.count,
		page,
		pageCount,
		pageSize: TRANSACTIONS_PAGE_SIZE,
		filters: { ...filters, page }
	};
};
