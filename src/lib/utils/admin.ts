import type { AdminMemberFilters, AdminQueueTab, KycStatus } from '#lib/types';

export const ADMIN_PAGE_SIZE = 10;

export function buildAdminQueueUrl(
	base: string,
	filters: Pick<{ tab: AdminQueueTab; q: string }, 'tab' | 'q'>,
	page = 1
) {
	const params: string[] = [];

	if (filters.tab === 'reviewed') params.push('tab=reviewed');
	if (filters.q) params.push(`q=${encodeURIComponent(filters.q)}`);
	if (page > 1) params.push(`page=${page}`);

	return params.length ? `${base}?${params.join('&')}` : base;
}

export function buildAdminResetUrl(base: string, tab: AdminQueueTab) {
	return tab === 'reviewed' ? `${base}?tab=reviewed` : base;
}

export function buildAdminMemberUrl(
	base: string,
	filters: Pick<AdminMemberFilters, 'q' | 'kyc'>,
	page = 1
) {
	const params: string[] = [];

	if (filters.q) params.push(`q=${encodeURIComponent(filters.q)}`);
	if (filters.kyc) params.push(`kyc=${filters.kyc}`);
	if (page > 1) params.push(`page=${page}`);

	return params.length ? `${base}?${params.join('&')}` : base;
}

export function adminPageCount(count: number) {
	return Math.max(1, Math.ceil(count / ADMIN_PAGE_SIZE));
}

export function adminPageRange(page: number) {
	const from = (page - 1) * ADMIN_PAGE_SIZE;
	return { from, to: from + ADMIN_PAGE_SIZE - 1 };
}

export function kycStatusLabel(status: KycStatus | 'approved' | 'rejected') {
	if (status === 'approved') return 'Verified';
	if (status === 'rejected') return 'Rejected';
	if (status === 'pending') return 'Under review';
	if (status === 'draft') return 'In progress';
	if (status === 'not_started') return 'Not started';

	return status;
}

export function kycStatusTone(status: KycStatus) {
	if (status === 'approved') return 'bg-sage-100 text-sage-700';
	if (status === 'rejected') return 'bg-red-50 text-red-700';
	if (status === 'pending') return 'bg-gold-100 text-gold-700';

	return 'bg-cream-100 text-muted';
}

export function reviewDecisionLabel(status: string) {
	if (status === 'approved' || status === 'completed') return 'Approved';
	if (status === 'rejected' || status === 'failed') return 'Rejected';

	return status;
}

export function reviewDecisionTone(status: string) {
	return status === 'approved' || status === 'completed'
		? 'bg-sage-100 text-sage-700'
		: 'bg-red-50 text-red-700';
}
