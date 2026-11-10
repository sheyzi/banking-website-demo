import { redirect } from '@sveltejs/kit';
import { loadTransactions, parseTransactionFilters } from '#lib/server/ledger';
import {
	depositMethodLabel,
	depositNetworkLabel,
	transactionTypeName
} from '#lib/utils/transactions';
import type { RequestHandler } from './$types';

function csvCell(value: string | number | null | undefined) {
	const text = value === null || value === undefined ? '' : String(value);
	return `"${text.replaceAll('"', '""')}"`;
}

export const GET: RequestHandler = async ({ url, locals: { safeGetSession, supabase } }) => {
	const { user } = await safeGetSession();

	if (!user) {
		redirect(303, '/login');
	}

	const filters = parseTransactionFilters(url);
	const { transactions, error } = await loadTransactions(supabase, filters, {
		limit: 1000,
		offset: 0
	});

	if (error) {
		return new Response('We could not export your transactions.', { status: 500 });
	}

	const header = [
		'Date',
		'Reference',
		'Description',
		'Category',
		'Type',
		'Method',
		'Network',
		'Status',
		'Amount (USD)',
		'Settled'
	];

	const rows = transactions.map((transaction) => [
		transaction.created_at,
		transaction.reference,
		transaction.description,
		transaction.category,
		transactionTypeName(transaction.type),
		transaction.method ? depositMethodLabel(transaction.method) : '',
		depositNetworkLabel(transaction.network),
		transaction.status,
		(transaction.amount_cents / 100).toFixed(2),
		transaction.settled_at ?? ''
	]);

	const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
	const filename = `bmu-transactions-${new Date().toISOString().slice(0, 10)}.csv`;

	return new Response(`\uFEFF${csv}`, {
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Cache-Control': 'no-store'
		}
	});
};
