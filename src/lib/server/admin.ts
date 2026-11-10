import { error, redirect } from '@sveltejs/kit';
import type { SupabaseClient } from '@supabase/supabase-js';
import { zipSync } from 'fflate';
import type {
	AdminCounts,
	AdminDocument,
	AdminKycRow,
	AdminMemberRef,
	AdminMemberSummary,
	AdminProfile,
	AdminQueueTab,
	AdminRecentReview,
	AdminTransactionRow,
	KycApplication
} from '#lib/types';
import { adminPageRange } from '#lib/utils/admin';

export const ADMIN_DOCUMENT_TTL_SECONDS = 300;
export const KYC_BUCKET = 'kyc-documents';
export const DEPOSIT_PROOF_BUCKET = 'deposit-proofs';

export const emptyAdminCounts: AdminCounts = {
	pending_kyc_count: 0,
	pending_deposit_count: 0,
	pending_deposit_cents: 0,
	pending_transfer_count: 0,
	pending_transfer_cents: 0
};

export const emptyMemberSummary: AdminMemberSummary = {
	available_cents: 0,
	pending_in_cents: 0,
	pending_in_count: 0,
	pending_out_cents: 0,
	pending_out_count: 0
};

const transactionFields =
	'id, user_id, reference, type, status, method, network, description, category, amount_cents, proof_path, proof_name, metadata, review_note, reviewed_by, created_at, settled_at';

interface AdminQueueFilters {
	tab: AdminQueueTab;
	q: string;
	page: number;
}

interface AdminQueueResult<T> {
	rows: T[];
	count: number;
	error: Error | null;
}

export async function requireAdmin(locals: App.Locals, nextPath?: string) {
	const { user } = await locals.safeGetSession();
	const loginUrl = nextPath ? `/admin/login?next=${encodeURIComponent(nextPath)}` : '/admin/login';

	if (!user) {
		redirect(303, loginUrl);
	}

	const { data, error: profileError } = await locals.supabase
		.from('profiles')
		.select('id, full_name, account_number, role')
		.eq('id', user.id)
		.maybeSingle();

	if (profileError) {
		error(500, 'We could not check your admin access.');
	}

	const profile = data as AdminProfile | null;

	if (!profile || profile.role !== 'admin') {
		redirect(303, `${loginUrl}${loginUrl.includes('?') ? '&' : '?'}error=member`);
	}

	return { user, profile };
}

export function parseAdminQueue(url: URL): AdminQueueFilters {
	const tab: AdminQueueTab = url.searchParams.get('tab') === 'reviewed' ? 'reviewed' : 'pending';
	const q = (url.searchParams.get('q') ?? '').trim().slice(0, 100);
	const requestedPage = Number.parseInt(url.searchParams.get('page') ?? '1', 10);
	const page = Math.min(10000, Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1));

	return { tab, q, page };
}

export async function getAdminCounts(supabase: SupabaseClient) {
	const { data, error: rpcError } = await supabase.rpc('admin_pending_summary');

	if (rpcError) {
		return { counts: emptyAdminCounts, error: rpcError };
	}

	const row = Array.isArray(data) ? data[0] : data;

	return {
		counts: { ...emptyAdminCounts, ...((row as Partial<AdminCounts> | undefined) ?? {}) },
		error: null
	};
}

export async function getAdminMemberSummary(supabase: SupabaseClient, userId: string) {
	const { data, error: rpcError } = await supabase.rpc('admin_member_summary', {
		p_user_id: userId
	});

	if (rpcError) {
		return { summary: emptyMemberSummary, error: rpcError };
	}

	const row = Array.isArray(data) ? data[0] : data;

	return {
		summary: { ...emptyMemberSummary, ...((row as Partial<AdminMemberSummary> | undefined) ?? {}) },
		error: null
	};
}

function searchTerm(value: string) {
	return value.replace(/[^\p{L}\p{N} @._-]/gu, '').trim();
}

async function matchingMemberIds(supabase: SupabaseClient, q: string) {
	const term = searchTerm(q);

	if (!term) return [];

	const { data, error: lookupError } = await supabase
		.from('profiles')
		.select('id')
		.or(`full_name.ilike.%${term}%,account_number.ilike.%${term}%`)
		.limit(50);

	if (lookupError) return [];

	return (data ?? []).map((row) => row.id as string);
}

async function loadMemberMap(supabase: SupabaseClient, ids: string[]) {
	const unique = [...new Set(ids.filter(Boolean))];
	const map = new Map<string, AdminMemberRef>();

	if (unique.length === 0) return map;

	const { data, error: memberError } = await supabase
		.from('profiles')
		.select('id, full_name, account_number')
		.in('id', unique);

	if (memberError) return map;

	for (const row of data ?? []) {
		map.set(row.id as string, {
			id: row.id as string,
			full_name: row.full_name as string | null,
			account_number: row.account_number as string
		});
	}

	return map;
}

async function loadReviewerMap(supabase: SupabaseClient, ids: (string | null)[]) {
	const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))];
	const map = new Map<string, string>();

	if (unique.length === 0) return map;

	const { data, error: reviewerError } = await supabase
		.from('profiles')
		.select('id, full_name')
		.in('id', unique);

	if (reviewerError) return map;

	for (const row of data ?? []) {
		map.set(row.id as string, (row.full_name as string | null) ?? 'BMU admin');
	}

	return map;
}

export async function getAdminMember(supabase: SupabaseClient, userId: string) {
	const { data, error: memberError } = await supabase
		.from('profiles')
		.select('id, full_name, account_number')
		.eq('id', userId)
		.maybeSingle();

	if (memberError || !data) return null;

	return {
		id: data.id as string,
		full_name: data.full_name as string | null,
		account_number: data.account_number as string
	} satisfies AdminMemberRef;
}

export async function loadKycQueue(
	supabase: SupabaseClient,
	filters: AdminQueueFilters
): Promise<AdminQueueResult<AdminKycRow>> {
	let query = supabase.from('kyc_applications').select('*', { count: 'exact' });

	if (filters.tab === 'pending') {
		query = query.eq('status', 'pending').order('submitted_at', { ascending: true });
	} else {
		query = query
			.in('status', ['approved', 'rejected'])
			.order('reviewed_at', { ascending: false, nullsFirst: false });
	}

	if (filters.q) {
		const term = searchTerm(filters.q);

		if (term) {
			const memberIds = await matchingMemberIds(supabase, filters.q);
			const clauses = [`full_name.ilike.%${term}%`, `email.ilike.%${term}%`];

			if (memberIds.length > 0) {
				clauses.push(`user_id.in.(${memberIds.join(',')})`);
			}

			query = query.or(clauses.join(','));
		}
	}

	const { from, to } = adminPageRange(filters.page);
	const { data, count, error: queueError } = await query.range(from, to);

	if (queueError) {
		return { rows: [], count: 0, error: queueError };
	}

	const applications = (data ?? []) as KycApplication[];
	const [memberMap, reviewerMap] = await Promise.all([
		loadMemberMap(
			supabase,
			applications.map((application) => application.user_id)
		),
		loadReviewerMap(
			supabase,
			applications.map((application) => application.reviewed_by)
		)
	]);

	return {
		rows: applications.map((application) => ({
			...application,
			member: memberMap.get(application.user_id) ?? null,
			reviewer_name: application.reviewed_by
				? (reviewerMap.get(application.reviewed_by) ?? 'BMU admin')
				: null
		})),
		count: count ?? 0,
		error: null
	};
}

export async function loadTransactionQueue(
	supabase: SupabaseClient,
	type: 'deposit' | 'transfer',
	filters: AdminQueueFilters
): Promise<AdminQueueResult<AdminTransactionRow>> {
	let query = supabase
		.from('transactions')
		.select(transactionFields, { count: 'exact' })
		.eq('type', type);

	if (type === 'deposit') {
		query = query.not('method', 'is', null);
	}

	if (filters.tab === 'pending') {
		query = query.eq('status', 'pending').order('created_at', { ascending: true });
	} else {
		query = query
			.in('status', ['completed', 'failed'])
			.order('settled_at', { ascending: false, nullsFirst: false });
	}

	if (filters.q) {
		const term = searchTerm(filters.q);

		if (term) {
			const memberIds = await matchingMemberIds(supabase, filters.q);
			const clauses = [`reference.ilike.%${term}%`, `description.ilike.%${term}%`];

			if (memberIds.length > 0) {
				clauses.push(`user_id.in.(${memberIds.join(',')})`);
			}

			query = query.or(clauses.join(','));
		}
	}

	const { from, to } = adminPageRange(filters.page);
	const { data, count, error: queueError } = await query.range(from, to);

	if (queueError) {
		return { rows: [], count: 0, error: queueError };
	}

	const transactions = (data ?? []) as (Omit<AdminTransactionRow, 'member' | 'reviewer_name'> & {
		user_id: string;
	})[];
	const [memberMap, reviewerMap] = await Promise.all([
		loadMemberMap(
			supabase,
			transactions.map((transaction) => transaction.user_id)
		),
		loadReviewerMap(
			supabase,
			transactions.map((transaction) => transaction.reviewed_by)
		)
	]);

	return {
		rows: transactions.map((transaction) => ({
			...transaction,
			member: memberMap.get(transaction.user_id) ?? null,
			reviewer_name: transaction.reviewed_by
				? (reviewerMap.get(transaction.reviewed_by) ?? 'BMU admin')
				: null
		})),
		count: count ?? 0,
		error: null
	};
}

export async function getAdminKyc(supabase: SupabaseClient, userId: string) {
	const { data, error: kycError } = await supabase
		.from('kyc_applications')
		.select(`*`)
		.eq('user_id', userId)
		.maybeSingle();

	if (kycError) {
		return { application: null, member: null, reviewerName: null, documents: [], error: kycError };
	}

	const application = data as KycApplication | null;

	if (!application || application.status === 'draft') {
		return { application: null, member: null, reviewerName: null, documents: [], error: null };
	}

	const [member, reviewerMap, documents] = await Promise.all([
		getAdminMember(supabase, application.user_id),
		loadReviewerMap(supabase, [application.reviewed_by]),
		loadKycDocuments(supabase, application)
	]);

	return {
		application,
		member,
		reviewerName: application.reviewed_by
			? (reviewerMap.get(application.reviewed_by) ?? 'BMU admin')
			: null,
		documents,
		error: null
	};
}

async function loadKycDocuments(supabase: SupabaseClient, application: KycApplication) {
	const definitions: {
		kind: AdminDocument['kind'];
		label: string;
		path: string | null;
		name: string | null;
	}[] = [
		{
			kind: 'front',
			label: 'Document front',
			path: application.document_front_path,
			name: application.document_front_name
		},
		{
			kind: 'back',
			label: 'Document back',
			path: application.document_back_path,
			name: application.document_back_name
		},
		{
			kind: 'selfie',
			label: 'Passport photograph',
			path: application.selfie_path,
			name: application.selfie_name
		}
	];

	const present = definitions.filter(
		(
			definition
		): definition is {
			kind: AdminDocument['kind'];
			label: string;
			path: string;
			name: string | null;
		} => Boolean(definition.path)
	);

	return Promise.all(
		present.map(async (definition) => {
			const [preview, download] = await Promise.all([
				createSignedUrl(supabase, KYC_BUCKET, definition.path),
				createSignedUrl(
					supabase,
					KYC_BUCKET,
					definition.path,
					definition.name ?? `${definition.kind}.pdf`
				)
			]);

			return {
				kind: definition.kind,
				label: definition.label,
				name: definition.name ?? `${definition.kind} document`,
				url: preview,
				downloadUrl: download,
				mime: documentMime(definition.name ?? definition.path)
			} satisfies AdminDocument;
		})
	);
}

export async function getAdminTransaction(
	supabase: SupabaseClient,
	reference: string,
	type: 'deposit' | 'transfer'
) {
	const { data, error: transactionError } = await supabase
		.from('transactions')
		.select(transactionFields)
		.eq('reference', reference)
		.eq('type', type)
		.maybeSingle();

	if (transactionError) {
		return {
			transaction: null,
			member: null,
			reviewerName: null,
			summary: emptyMemberSummary,
			proof: null,
			error: transactionError
		};
	}

	if (!data) {
		return {
			transaction: null,
			member: null,
			reviewerName: null,
			summary: emptyMemberSummary,
			proof: null,
			error: null
		};
	}

	const transaction = data as Omit<AdminTransactionRow, 'member' | 'reviewer_name'> & {
		user_id: string;
		proof_path: string | null;
	};

	const [member, reviewerMap, summaryResult] = await Promise.all([
		getAdminMember(supabase, transaction.user_id),
		loadReviewerMap(supabase, [transaction.reviewed_by]),
		getAdminMemberSummary(supabase, transaction.user_id)
	]);

	let proof: AdminDocument | null = null;

	if (transaction.proof_path) {
		const [preview, download] = await Promise.all([
			createSignedUrl(supabase, DEPOSIT_PROOF_BUCKET, transaction.proof_path),
			createSignedUrl(
				supabase,
				DEPOSIT_PROOF_BUCKET,
				transaction.proof_path,
				transaction.proof_name ?? 'payment-proof.pdf'
			)
		]);

		proof = {
			kind: 'proof',
			label: 'Payment proof',
			name: transaction.proof_name ?? 'Payment proof',
			url: preview,
			downloadUrl: download,
			mime: documentMime(transaction.proof_name ?? transaction.proof_path)
		};
	}

	return {
		transaction: {
			...transaction,
			member,
			reviewer_name: transaction.reviewed_by
				? (reviewerMap.get(transaction.reviewed_by) ?? 'BMU admin')
				: null
		} as AdminTransactionRow,
		member,
		reviewerName: transaction.reviewed_by
			? (reviewerMap.get(transaction.reviewed_by) ?? 'BMU admin')
			: null,
		summary: summaryResult.summary,
		proof,
		error: null
	};
}

async function createSignedUrl(
	supabase: SupabaseClient,
	bucket: string,
	path: string,
	download?: string
) {
	const { data, error: signedUrlError } = await supabase.storage
		.from(bucket)
		.createSignedUrl(path, ADMIN_DOCUMENT_TTL_SECONDS, download ? { download } : undefined);

	if (signedUrlError || !data) return '';

	return data.signedUrl;
}

function documentMime(value: string): AdminDocument['mime'] {
	const extension = value.split('.').pop()?.toLowerCase() ?? '';

	if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif'].includes(extension)) return 'image';
	if (extension === 'pdf') return 'pdf';

	return 'file';
}

export async function getRecentReviews(supabase: SupabaseClient, limit = 8) {
	const [kycResult, transactionResult] = await Promise.all([
		supabase
			.from('kyc_applications')
			.select('id, user_id, full_name, status, reviewed_at, reviewed_by, rejection_reason')
			.in('status', ['approved', 'rejected'])
			.not('reviewed_by', 'is', null)
			.not('reviewed_at', 'is', null)
			.order('reviewed_at', { ascending: false })
			.limit(limit),
		supabase
			.from('transactions')
			.select('id, user_id, reference, type, status, method, settled_at, reviewed_by, review_note')
			.in('type', ['deposit', 'transfer'])
			.in('status', ['completed', 'failed'])
			.not('reviewed_by', 'is', null)
			.not('settled_at', 'is', null)
			.order('settled_at', { ascending: false })
			.limit(limit)
	]);

	if (kycResult.error || transactionResult.error) {
		return {
			reviews: [] as AdminRecentReview[],
			error: kycResult.error ?? transactionResult.error
		};
	}

	const kycRows = (kycResult.data ?? []) as {
		id: string;
		user_id: string;
		full_name: string | null;
		status: string;
		reviewed_at: string | null;
		reviewed_by: string | null;
		rejection_reason: string | null;
	}[];
	const transactionRows = (transactionResult.data ?? []) as {
		id: string;
		user_id: string;
		reference: string;
		type: 'deposit' | 'transfer';
		status: string;
		method: string | null;
		settled_at: string | null;
		reviewed_by: string | null;
		review_note: string | null;
	}[];

	const visibleTransactions = transactionRows.filter(
		(row) => row.type === 'transfer' || (row.type === 'deposit' && row.method)
	);

	const [memberMap, reviewerMap] = await Promise.all([
		loadMemberMap(supabase, [
			...kycRows.map((row) => row.user_id),
			...visibleTransactions.map((row) => row.user_id)
		]),
		loadReviewerMap(supabase, [
			...kycRows.map((row) => row.reviewed_by),
			...visibleTransactions.map((row) => row.reviewed_by)
		])
	]);

	const reviews: AdminRecentReview[] = [
		...kycRows.map((row) => ({
			id: row.id,
			kind: 'kyc' as const,
			reference: null,
			member_name: row.full_name ?? memberMap.get(row.user_id)?.full_name ?? null,
			account_number: memberMap.get(row.user_id)?.account_number ?? null,
			status: row.status,
			reviewed_at: row.reviewed_at,
			reviewer_name: row.reviewed_by ? (reviewerMap.get(row.reviewed_by) ?? 'BMU admin') : null,
			note: row.rejection_reason
		})),
		...visibleTransactions.map((row) => ({
			id: row.id,
			kind: row.type,
			reference: row.reference,
			member_name: memberMap.get(row.user_id)?.full_name ?? null,
			account_number: memberMap.get(row.user_id)?.account_number ?? null,
			status: row.status,
			reviewed_at: row.settled_at,
			reviewer_name: row.reviewed_by ? (reviewerMap.get(row.reviewed_by) ?? 'BMU admin') : null,
			note: row.review_note
		}))
	];

	reviews.sort((a, b) => {
		const aTime = a.reviewed_at ? new Date(a.reviewed_at).getTime() : 0;
		const bTime = b.reviewed_at ? new Date(b.reviewed_at).getTime() : 0;
		return bTime - aTime;
	});

	return { reviews: reviews.slice(0, limit), error: null };
}

export async function createKycZip(supabase: SupabaseClient, application: KycApplication) {
	const definitions = [
		{
			kind: 'front',
			path: application.document_front_path,
			name: application.document_front_name
		},
		{ kind: 'back', path: application.document_back_path, name: application.document_back_name },
		{ kind: 'selfie', path: application.selfie_path, name: application.selfie_name }
	].filter((definition): definition is { kind: string; path: string; name: string | null } =>
		Boolean(definition.path)
	);

	if (definitions.length === 0) {
		return { zip: null, filename: '', error: 'This application has no uploaded documents.' };
	}

	const entries: Record<string, Uint8Array> = {};

	for (const [index, definition] of definitions.entries()) {
		const { data, error: downloadError } = await supabase.storage
			.from(KYC_BUCKET)
			.download(definition.path);

		if (downloadError || !data) continue;

		const safeName = sanitizeFilename(
			definition.name ?? `${definition.kind}-${definition.path.split('/').pop() ?? 'document'}`
		);
		entries[`${String(index + 1).padStart(2, '0')}-${definition.kind}-${safeName}`] =
			new Uint8Array(await data.arrayBuffer());
	}

	if (Object.keys(entries).length === 0) {
		return { zip: null, filename: '', error: 'The documents could not be downloaded.' };
	}

	const filename = `${sanitizeFilename(
		`bmu-kyc-${application.full_name ?? 'application'}-${application.id.slice(0, 8)}`
	)}.zip`;

	return { zip: zipSync(entries), filename, error: null };
}

export function sanitizeFilename(value: string) {
	const cleaned = value
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[\\/:*?"<>|\r\n]/g, '-')
		.replace(/[^\x20-\x7e]/g, '')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, 120);

	return cleaned || 'document';
}

export function reviewErrorMessage(message: string, kind: 'kyc' | 'transaction') {
	if (message.includes('Not authorized')) {
		return 'You do not have permission to review this item.';
	}

	if (kind === 'kyc') {
		if (message.includes('rejection reason'))
			return 'Enter a reason before rejecting this application.';
		if (message.includes('Pending verification not found')) {
			return 'This application has already been reviewed. Refresh the queue.';
		}
	} else {
		if (message.includes('rejection reason'))
			return 'Enter a reason before rejecting this transaction.';
		if (message.includes('Pending transaction not found')) {
			return 'This transaction has already been reviewed. Refresh the queue.';
		}
	}

	return 'We could not save this review. Try again.';
}
