import type { SupabaseClient } from '@supabase/supabase-js';
import { getAdminMemberSummary } from '#lib/server/admin';
import type {
	AdminMemberAccess,
	AdminMemberFilters,
	AdminMemberRow,
	AdminMemberStats,
	KycApplication,
	LedgerTransaction,
	Profile
} from '#lib/types';
import { ADMIN_PAGE_SIZE, adminPageRange } from '#lib/utils/admin';

const memberKycFilters = ['approved', 'pending', 'unverified'] as const;

export function parseMemberFilters(url: URL): AdminMemberFilters {
	const q = (url.searchParams.get('q') ?? '').trim().slice(0, 100);
	const requestedKyc = url.searchParams.get('kyc') ?? '';
	const kyc = memberKycFilters.includes(requestedKyc as (typeof memberKycFilters)[number])
		? (requestedKyc as AdminMemberFilters['kyc'])
		: '';
	const requestedPage = Number.parseInt(url.searchParams.get('page') ?? '1', 10);
	const page = Math.min(10000, Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1));

	return { q, kyc, page };
}

export async function loadMembers(supabase: SupabaseClient, filters: AdminMemberFilters) {
	const { from } = adminPageRange(filters.page);
	const { data, error: membersError } = await supabase.rpc('admin_list_members', {
		p_search: filters.q || null,
		p_kyc: filters.kyc || null,
		p_limit: ADMIN_PAGE_SIZE,
		p_offset: from
	});

	if (membersError) {
		return { members: [] as AdminMemberRow[], count: 0, error: membersError };
	}

	const members = (data ?? []) as AdminMemberRow[];

	return {
		members,
		count: members[0]?.total_count ?? 0,
		error: null
	};
}

export async function getMemberStats(supabase: SupabaseClient): Promise<AdminMemberStats> {
	const [totalResult, verifiedResult, pendingResult, adminResult] = await Promise.all([
		supabase.from('profiles').select('id', { count: 'exact', head: true }),
		supabase
			.from('kyc_applications')
			.select('id', { count: 'exact', head: true })
			.eq('status', 'approved'),
		supabase
			.from('kyc_applications')
			.select('id', { count: 'exact', head: true })
			.eq('status', 'pending'),
		supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'admin')
	]);

	return {
		total: totalResult.count ?? 0,
		verified: verifiedResult.count ?? 0,
		pending: pendingResult.count ?? 0,
		admins: adminResult.count ?? 0
	};
}

export async function loadMemberDetail(supabase: SupabaseClient, userId: string) {
	const [
		profileResult,
		accessResult,
		kycResult,
		summaryResult,
		transactionsResult,
		beneficiaryResult
	] = await Promise.all([
		supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
		supabase.rpc('admin_member_access', { p_user_id: userId }),
		supabase.from('kyc_applications').select('*').eq('user_id', userId).maybeSingle(),
		getAdminMemberSummary(supabase, userId),
		supabase
			.from('transactions')
			.select(
				'id, reference, type, status, method, network, description, category, amount_cents, proof_name, metadata, review_note, reviewed_by, created_at, settled_at'
			)
			.eq('user_id', userId)
			.order('created_at', { ascending: false })
			.limit(8),
		supabase
			.from('beneficiaries')
			.select('id', { count: 'exact', head: true })
			.eq('user_id', userId)
	]);

	if (
		profileResult.error ||
		accessResult.error ||
		kycResult.error ||
		summaryResult.error ||
		transactionsResult.error ||
		beneficiaryResult.error
	) {
		return {
			profile: null,
			email: null,
			pinSet: false,
			kyc: null,
			summary: null,
			transactions: [],
			beneficiaryCount: 0,
			error:
				profileResult.error ??
				accessResult.error ??
				kycResult.error ??
				summaryResult.error ??
				transactionsResult.error ??
				beneficiaryResult.error
		};
	}

	const accessRows = (accessResult.data ?? []) as AdminMemberAccess[];

	return {
		profile: profileResult.data as Profile | null,
		email: accessRows[0]?.email ?? null,
		pinSet: accessRows[0]?.has_pin ?? false,
		kyc: kycResult.data as KycApplication | null,
		summary: summaryResult.summary,
		transactions: (transactionsResult.data ?? []) as LedgerTransaction[],
		beneficiaryCount: beneficiaryResult.count ?? 0,
		error: null
	};
}
