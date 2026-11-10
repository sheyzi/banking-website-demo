import type { SupabaseClient } from '@supabase/supabase-js';
import type {
	AccountSummary,
	LedgerTransaction,
	TransactionFilters,
	TransactionSort,
	TransactionStatus,
	TransactionType
} from '#lib/types';

export const TRANSACTIONS_PAGE_SIZE = 10;

export const emptySummary: AccountSummary = {
	available_cents: 0,
	pending_cents: 0,
	pending_count: 0,
	money_in_cents: 0,
	money_out_cents: 0,
	daily_deposit_cents: 0,
	pending_out_cents: 0,
	pending_out_count: 0,
	daily_transfer_cents: 0
};

const transactionTypes: TransactionType[] = [
	'deposit',
	'payment',
	'transfer',
	'adjustment',
	'interest',
	'fee'
];

const transactionStatuses: TransactionStatus[] = ['pending', 'completed', 'failed'];

const transactionSorts: TransactionSort[] = ['date_desc', 'date_asc', 'amount_desc', 'amount_asc'];

export async function getAccountSummary(supabase: SupabaseClient) {
	const { data, error } = await supabase.rpc('get_account_summary');

	if (error) {
		return { summary: emptySummary, error };
	}

	const row = Array.isArray(data) ? data[0] : data;
	return { summary: (row as AccountSummary | undefined) ?? emptySummary, error: null };
}

export function parseTransactionFilters(url: URL): TransactionFilters {
	const q = (url.searchParams.get('q') ?? '').trim().slice(0, 100);
	const type = parseEnum(url.searchParams.get('type'), transactionTypes);
	const status = parseEnum(url.searchParams.get('status'), transactionStatuses);
	const sort = parseEnum(url.searchParams.get('sort'), transactionSorts) || 'date_desc';
	const from = parseDate(url.searchParams.get('from'));
	const to = parseDate(url.searchParams.get('to'));
	const requestedPage = Number.parseInt(url.searchParams.get('page') ?? '1', 10);
	const page = Math.min(10000, Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1));

	return { q, type, status, from, to, sort, page };
}

function parseEnum<T extends string>(value: string | null, allowed: readonly T[]): T | '' {
	if (!value) return '';
	return allowed.includes(value as T) ? (value as T) : '';
}

function parseDate(value: string | null): string {
	if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';

	const parsed = new Date(`${value}T00:00:00Z`);
	return Number.isNaN(parsed.getTime()) ? '' : value;
}

export async function loadTransactions(
	supabase: SupabaseClient,
	filters: TransactionFilters,
	options: { limit: number; offset: number }
) {
	const { data, error } = await supabase.rpc('search_transactions', {
		p_search: filters.q || null,
		p_type: filters.type || null,
		p_status: filters.status || null,
		p_from: filters.from || null,
		p_to: filters.to || null,
		p_sort: filters.sort,
		p_limit: options.limit,
		p_offset: options.offset
	});

	if (error) {
		return { transactions: [] as LedgerTransaction[], count: 0, error };
	}

	const rows = (data ?? []) as (LedgerTransaction & { total_count: number })[];

	const transactions: LedgerTransaction[] = rows.map((row) => ({
		id: row.id,
		reference: row.reference,
		type: row.type,
		status: row.status,
		method: row.method,
		network: row.network,
		description: row.description,
		category: row.category,
		amount_cents: row.amount_cents,
		proof_name: row.proof_name,
		metadata: row.metadata,
		review_note: row.review_note,
		reviewed_by: row.reviewed_by,
		created_at: row.created_at,
		settled_at: row.settled_at
	}));

	return {
		transactions,
		count: rows[0]?.total_count ?? 0,
		error: null
	};
}
