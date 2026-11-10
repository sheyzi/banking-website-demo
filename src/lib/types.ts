export interface Profile {
	id: string;
	first_name: string | null;
	last_name: string | null;
	full_name: string | null;
	username: string | null;
	phone: string | null;
	zip: string | null;
	account_type: string | null;
	account_number: string;
	role: 'member' | 'admin';
	date_of_birth: string | null;
	address_line1: string | null;
	address_line2: string | null;
	city: string | null;
	state: string | null;
	country: string | null;
	created_at: string;
	updated_at: string;
}

export type TransactionType =
	'deposit' | 'payment' | 'transfer' | 'adjustment' | 'interest' | 'fee';

export type TransactionStatus = 'pending' | 'completed' | 'failed';

export type DepositMethod = 'bank_transfer' | 'usdt' | 'bitcoin';

export type DepositNetwork = 'trc20' | 'bitcoin';

export type TransactionSort = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';

export interface DepositMetadata {
	crypto_asset?: string;
	crypto_amount?: number;
	crypto_rate_cents?: number;
	crypto_network?: string;
	seeded?: boolean;
}

export type BeneficiaryScope = 'local' | 'international';

export type BeneficiaryAccountType = 'Checking' | 'Savings';

export interface Beneficiary {
	id: string;
	user_id: string;
	scope: BeneficiaryScope;
	name: string;
	account_identifier: string;
	bank_name: string;
	account_type: BeneficiaryAccountType;
	routing_number: string | null;
	swift_code: string | null;
	country: string | null;
	bank_address: string | null;
	created_at: string;
	updated_at: string;
}

export interface TransferMetadata {
	channel?: BeneficiaryScope;
	beneficiary_id?: string;
	beneficiary_name?: string;
	bank_name?: string;
	account_last4?: string;
	account_type?: string;
	routing_number?: string;
	swift_code?: string;
	country?: string;
	bank_address?: string;
	transfer_amount_cents?: number;
	fee_cents?: number;
	total_cents?: number;
	memo?: string;
}

export interface AdminTransactionMetadata {
	admin_posted?: boolean;
	admin_balance_override?: boolean;
	previous_available_cents?: number;
	target_available_cents?: number;
	posted_by?: string;
}

export type TransactionMetadata = DepositMetadata & TransferMetadata & AdminTransactionMetadata;

export interface LedgerTransaction {
	id: string;
	reference: string;
	type: TransactionType;
	status: TransactionStatus;
	method: DepositMethod | null;
	network: DepositNetwork | null;
	description: string;
	category: string;
	amount_cents: number;
	proof_name: string | null;
	metadata: TransactionMetadata;
	review_note: string | null;
	reviewed_by: string | null;
	created_at: string;
	settled_at: string | null;
}

export interface AccountSummary {
	available_cents: number;
	pending_cents: number;
	pending_count: number;
	money_in_cents: number;
	money_out_cents: number;
	daily_deposit_cents: number;
	pending_out_cents: number;
	pending_out_count: number;
	daily_transfer_cents: number;
}

export interface TransactionFilters {
	q: string;
	type: TransactionType | '';
	status: TransactionStatus | '';
	from: string;
	to: string;
	sort: TransactionSort;
	page: number;
}

export interface SiteContactSettings {
	email: {
		display: string;
		href: string;
	};
	privacyEmail: {
		display: string;
		href: string;
	};
	phone: {
		display: string;
		value: string;
		href: string;
	};
	address: {
		line1: string;
		line2: string;
		city: string;
		state: string;
		zip: string;
	};
	hours: {
		days: string;
		hours: string;
	}[];
	updatedAt: string | null;
}

export type DepositRateSource = 'live' | 'fixed';

export interface DepositWallet {
	id: 'usdt' | 'bitcoin';
	asset: string;
	network: string;
	address: string;
	qr: string;
	rateCents: number;
	rateSource: DepositRateSource;
	rateUpdatedAt: string | null;
}

export interface EffectiveCryptoRate {
	rateCents: number;
	source: DepositRateSource;
	updatedAt: string | null;
	liveAvailable: boolean;
}

export interface EffectiveDepositRates {
	usdt: EffectiveCryptoRate;
	bitcoin: EffectiveCryptoRate;
	liveRequested: boolean;
	liveAvailable: boolean;
}

export interface DepositSettings {
	id: number;
	bank_name: string;
	account_holder: string | null;
	routing_number: string;
	account_number: string | null;
	bank_instructions: string;
	usdt_address: string;
	usdt_network: string;
	usdt_rate_cents: number;
	bitcoin_address: string;
	bitcoin_network: string;
	bitcoin_rate_cents: number;
	usdt_qr_path: string | null;
	bitcoin_qr_path: string | null;
	use_live_rates: boolean;
	updated_at: string;
	updated_by: string | null;
}

export interface DepositBankDetails {
	bankName: string;
	accountHolder: string;
	routingNumber: string;
	accountNumber: string;
	memo: string;
	instructions: string;
}

export interface TransferDraft {
	scope: BeneficiaryScope;
	amountCents: number;
	beneficiaryName: string;
	accountIdentifier: string;
	bankName: string;
	accountType: BeneficiaryAccountType;
	routingNumber: string;
	swiftCode: string;
	country: string;
	bankAddress: string;
	memo: string;
	pin: string;
	beneficiaryId: string | null;
}

export type KycStatus = 'not_started' | 'draft' | 'pending' | 'approved' | 'rejected';

export type KycStep =
	'terms' | 'personal' | 'employment' | 'address' | 'next_of_kin' | 'documents' | 'review';

export type KycDocumentType = 'passport' | 'national_id' | 'drivers_license';

export interface KycSummary {
	status: KycStatus;
	current_step: KycStep | null;
	completed_steps: KycStep[];
	rejection_reason: string | null;
	submitted_at: string | null;
	reviewed_at: string | null;
}

export interface KycApplication {
	id: string;
	user_id: string;
	status: Exclude<KycStatus, 'not_started'>;
	current_step: KycStep;
	completed_steps: KycStep[];
	title: string | null;
	gender: string | null;
	full_name: string | null;
	email: string | null;
	phone: string | null;
	date_of_birth: string | null;
	zip: string | null;
	tax_id: string | null;
	account_type: string | null;
	employment_type: string | null;
	annual_income_range: string | null;
	address_line1: string | null;
	address_line2: string | null;
	city: string | null;
	state: string | null;
	nationality: string | null;
	kin_name: string | null;
	kin_address: string | null;
	kin_relationship: string | null;
	kin_age: number | null;
	document_type: KycDocumentType | null;
	document_front_path: string | null;
	document_front_name: string | null;
	document_back_path: string | null;
	document_back_name: string | null;
	selfie_path: string | null;
	selfie_name: string | null;
	terms_accepted_at: string | null;
	submitted_at: string | null;
	reviewed_at: string | null;
	reviewed_by: string | null;
	rejection_reason: string | null;
	created_at: string;
	updated_at: string;
}

export interface KycFormData {
	termsAccepted: boolean;
	title: string;
	gender: string;
	phone: string;
	zip: string;
	dateOfBirth: string;
	taxId: string;
	employmentType: string;
	annualIncomeRange: string;
	addressLine1: string;
	addressLine2: string;
	city: string;
	state: string;
	nationality: string;
	kinName: string;
	kinAddress: string;
	kinRelationship: string;
	kinAge: string;
	documentType: KycDocumentType | '';
	documentFrontPath: string;
	documentFrontName: string;
	documentBackPath: string;
	documentBackName: string;
	selfiePath: string;
	selfieName: string;
}

export interface KycProfileContext {
	fullName: string;
	email: string;
	dateOfBirth: string;
	accountType: string;
}

export type AdminQueueTab = 'pending' | 'reviewed';

export interface AdminProfile {
	id: string;
	full_name: string | null;
	account_number: string;
	role: 'member' | 'admin';
}

export interface AdminMemberRef {
	id: string;
	full_name: string | null;
	account_number: string;
}

export interface AdminCounts {
	pending_kyc_count: number;
	pending_deposit_count: number;
	pending_deposit_cents: number;
	pending_transfer_count: number;
	pending_transfer_cents: number;
}

export interface AdminMemberSummary {
	available_cents: number;
	pending_in_cents: number;
	pending_in_count: number;
	pending_out_cents: number;
	pending_out_count: number;
}

export interface AdminTransactionRow extends LedgerTransaction {
	user_id: string;
	proof_path: string | null;
	member: AdminMemberRef | null;
	reviewer_name: string | null;
}

export interface AdminKycRow extends KycApplication {
	member: AdminMemberRef | null;
	reviewer_name: string | null;
}

export interface AdminRecentReview {
	id: string;
	kind: 'kyc' | 'deposit' | 'transfer';
	reference: string | null;
	member_name: string | null;
	account_number: string | null;
	status: string;
	reviewed_at: string | null;
	reviewer_name: string | null;
	note: string | null;
}

export interface AdminDocument {
	kind: 'front' | 'back' | 'selfie' | 'proof';
	label: string;
	name: string;
	url: string;
	downloadUrl: string;
	mime: 'image' | 'pdf' | 'file';
}

export type AdminMemberKycFilter = '' | 'approved' | 'pending' | 'unverified';

export interface AdminMemberFilters {
	q: string;
	kyc: AdminMemberKycFilter;
	page: number;
}

export interface AdminMemberRow {
	user_id: string;
	full_name: string | null;
	email: string;
	account_number: string;
	role: 'member' | 'admin';
	account_type: string | null;
	kyc_status: Exclude<KycStatus, 'not_started'> | null;
	available_cents: number;
	pending_in_cents: number;
	pending_out_cents: number;
	created_at: string;
	total_count: number;
}

export interface AdminMemberAccess {
	email: string | null;
	has_pin: boolean;
}

export interface AdminMemberStats {
	total: number;
	verified: number;
	pending: number;
	admins: number;
}
