import { error } from '@sveltejs/kit';
import { getAccountSummary } from '#lib/server/ledger';
import type { Beneficiary, LedgerTransaction } from '#lib/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, locals: { supabase } }) => {
	const { user } = await parent();

	if (!user) {
		error(401, 'Sign in to view your dashboard.');
	}

	const [summaryResult, transactionsResult, beneficiariesResult] = await Promise.all([
		getAccountSummary(supabase),
		supabase
			.from('transactions')
			.select(
				'id, reference, type, status, method, network, description, category, amount_cents, proof_name, metadata, review_note, reviewed_by, created_at, settled_at'
			)
			.eq('user_id', user.id)
			.order('created_at', { ascending: false })
			.limit(5),
		supabase
			.from('beneficiaries')
			.select('*')
			.eq('user_id', user.id)
			.order('created_at', { ascending: false })
			.limit(3)
	]);

	if (summaryResult.error || transactionsResult.error || beneficiariesResult.error) {
		error(500, 'We could not load your account activity.');
	}

	return {
		summary: summaryResult.summary,
		transactions: (transactionsResult.data ?? []) as LedgerTransaction[],
		beneficiaries: (beneficiariesResult.data ?? []) as Beneficiary[]
	};
};
