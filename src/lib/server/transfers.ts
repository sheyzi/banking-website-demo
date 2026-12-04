import { error, fail, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import type { SupabaseClient } from '@supabase/supabase-js';
import { countries } from '#lib/data/countries';
import { transferLimits } from '#lib/data/transfers';
import { getAccountSummary } from '#lib/server/ledger';
import type {
	Beneficiary,
	BeneficiaryAccountType,
	BeneficiaryScope,
	LedgerTransaction,
	TransferDraft
} from '#lib/types';
import { formatCents } from '#lib/utils/format';
import { parseAmountToCents } from '#lib/utils/money';
import {
	beneficiaryFieldErrors,
	normalizeIdentifier,
	normalizeSwiftCode,
	transferFieldErrors
} from '#lib/utils/transfers';

interface TransferPageData {
	summary: Awaited<ReturnType<typeof getAccountSummary>>['summary'];
	beneficiaries: Beneficiary[];
	selectedBeneficiary: Beneficiary | null;
	remainingDailyCents: number;
}

export async function loadTransferPage(
	supabase: SupabaseClient,
	userId: string,
	scope: BeneficiaryScope,
	url: URL
): Promise<TransferPageData> {
	const [summaryResult, beneficiariesResult] = await Promise.all([
		getAccountSummary(supabase),
		supabase
			.from('beneficiaries')
			.select('*')
			.eq('user_id', userId)
			.eq('scope', scope)
			.order('created_at', { ascending: false })
			.limit(50)
	]);

	if (summaryResult.error || beneficiariesResult.error) {
		error(500, 'We could not load your transfer details.');
	}

	const beneficiaries = (beneficiariesResult.data ?? []) as Beneficiary[];
	const selectedId = url.searchParams.get('beneficiary');
	const selectedBeneficiary = selectedId
		? (beneficiaries.find((beneficiary) => beneficiary.id === selectedId) ?? null)
		: null;

	return {
		summary: summaryResult.summary,
		beneficiaries,
		selectedBeneficiary,
		remainingDailyCents: Math.max(
			0,
			transferLimits.dailyCents - summaryResult.summary.daily_transfer_cents
		)
	};
}

function parseAccountType(value: string): BeneficiaryAccountType | null {
	return value === 'Checking' || value === 'Savings' ? value : null;
}

function normalizeBeneficiaryFields(request: FormData, scope: BeneficiaryScope) {
	const beneficiaryName = String(request.get('beneficiaryName') ?? '')
		.trim()
		.slice(0, 120);
	const accountIdentifier = normalizeIdentifier(String(request.get('accountIdentifier') ?? ''));
	const bankName = String(request.get('bankName') ?? '')
		.trim()
		.slice(0, 120);
	const accountType = parseAccountType(String(request.get('accountType') ?? ''));
	const routingNumber =
		scope === 'local' ? String(request.get('routingNumber') ?? '').replace(/\D/g, '') : '';
	const swiftCode =
		scope === 'international'
			? normalizeSwiftCode(String(request.get('swiftCode') ?? '')).slice(0, 11)
			: '';
	const country = scope === 'international' ? String(request.get('country') ?? '').trim() : '';
	const bankAddress =
		scope === 'international'
			? String(request.get('bankAddress') ?? '')
					.trim()
					.slice(0, 200)
			: '';

	return {
		beneficiaryName,
		accountIdentifier,
		bankName,
		accountType,
		routingNumber,
		swiftCode,
		country,
		bankAddress
	};
}

function countryIsValid(country: string) {
	return countries.includes(country as (typeof countries)[number]);
}

export function createTransferActions(scope: BeneficiaryScope) {
	async function saveBeneficiary({ request, locals }: RequestEvent) {
		const { user } = await locals.safeGetSession();

		if (!user) {
			redirect(303, '/login');
		}

		const fields = normalizeBeneficiaryFields(await request.formData(), scope);

		if (!fields.accountType) {
			return fail(400, {
				message: 'Choose a valid account type.',
				errors: { accountType: 'Choose a valid account type.' }
			});
		}

		const errors = beneficiaryFieldErrors({
			scope,
			beneficiaryName: fields.beneficiaryName,
			accountIdentifier: fields.accountIdentifier,
			bankName: fields.bankName,
			accountType: fields.accountType,
			routingNumber: fields.routingNumber,
			swiftCode: fields.swiftCode,
			country: fields.country,
			bankAddress: fields.bankAddress
		});

		if (scope === 'international' && fields.country && !countryIsValid(fields.country)) {
			errors.country = 'Choose a valid country.';
		}

		if (Object.keys(errors).length > 0) {
			return fail(400, { message: 'Check the beneficiary details.', errors });
		}

		const { data, error: saveError } = await locals.supabase
			.from('beneficiaries')
			.upsert(
				{
					user_id: user.id,
					scope,
					name: fields.beneficiaryName,
					account_identifier: fields.accountIdentifier,
					bank_name: fields.bankName,
					account_type: fields.accountType,
					routing_number: scope === 'local' ? fields.routingNumber : null,
					swift_code: scope === 'international' ? fields.swiftCode : null,
					country: scope === 'international' ? fields.country : null,
					bank_address: scope === 'international' ? fields.bankAddress : null,
					updated_at: new Date().toISOString()
				},
				{ onConflict: 'user_id,scope,account_identifier' }
			)
			.select('*')
			.single();

		if (saveError) {
			return fail(500, { message: 'We could not save this beneficiary. Try again.' });
		}

		return {
			success: true,
			beneficiary: data as Beneficiary,
			message: 'Beneficiary saved.'
		};
	}

	async function deleteBeneficiary({ request, locals }: RequestEvent) {
		const { user } = await locals.safeGetSession();

		if (!user) {
			redirect(303, '/login');
		}

		const form = await request.formData();
		const id = String(form.get('id') ?? '').trim();

		if (!id) {
			return fail(400, { message: 'Choose a beneficiary to remove.' });
		}

		const { error: deleteError } = await locals.supabase
			.from('beneficiaries')
			.delete()
			.eq('id', id)
			.eq('user_id', user.id);

		if (deleteError) {
			return fail(500, { message: 'We could not remove this beneficiary. Try again.' });
		}

		return { success: true, deletedId: id, message: 'Beneficiary removed.' };
	}

	async function submitTransfer({ request, locals }: RequestEvent) {
		const { user } = await locals.safeGetSession();

		if (!user) {
			redirect(303, '/login');
		}

		const { data: kyc, error: kycError } = await locals.supabase
			.from('kyc_applications')
			.select('status')
			.eq('user_id', user.id)
			.maybeSingle();

		if (kycError) {
			return fail(500, { message: 'We could not check your identity verification. Try again.' });
		}

		if (kyc?.status !== 'approved') {
			return fail(403, {
				message: 'Complete identity verification before sending transfers.',
				kycRequired: true
			});
		}

		const form = await request.formData();
		const fields = normalizeBeneficiaryFields(form, scope);
		const amountCents = parseAmountToCents(String(form.get('amount') ?? ''));
		const memo = String(form.get('memo') ?? '')
			.trim()
			.slice(0, 140);
		const pin = String(form.get('pin') ?? '').trim();
		const beneficiaryId = String(form.get('beneficiaryId') ?? '').trim() || null;

		if (!fields.accountType) {
			return fail(400, {
				message: 'Choose a valid account type.',
				errors: { accountType: 'Choose a valid account type.' }
			});
		}

		if (scope === 'international' && fields.country && !countryIsValid(fields.country)) {
			return fail(400, {
				message: 'Choose a valid country.',
				errors: { country: 'Choose a valid country.' }
			});
		}

		const draft: TransferDraft = {
			scope,
			amountCents: amountCents ?? 0,
			beneficiaryName: fields.beneficiaryName,
			accountIdentifier: fields.accountIdentifier,
			bankName: fields.bankName,
			accountType: fields.accountType,
			routingNumber: fields.routingNumber,
			swiftCode: fields.swiftCode,
			country: fields.country,
			bankAddress: fields.bankAddress,
			memo,
			pin,
			beneficiaryId
		};

		const summaryResult = await getAccountSummary(locals.supabase);

		if (summaryResult.error) {
			return fail(500, { message: 'We could not check your available balance. Try again.' });
		}

		const remainingDailyCents = Math.max(
			0,
			transferLimits.dailyCents - summaryResult.summary.daily_transfer_cents
		);
		const errors = transferFieldErrors(
			draft,
			summaryResult.summary.available_cents,
			remainingDailyCents
		);

		if (Object.keys(errors).length > 0) {
			return fail(400, { message: 'Check the transfer details.', errors });
		}

		const { data: verified, error: pinError } = await locals.supabase.rpc('verify_member_pin', {
			pin
		});

		if (pinError) {
			return fail(500, { message: 'We could not verify your transaction PIN. Try again.' });
		}

		if (!verified) {
			return fail(400, {
				message:
					'Your transaction PIN is not correct. After five failed attempts, access is locked for 15 minutes.',
				errors: { pin: 'That transaction PIN is not correct.' }
			});
		}

		const { data, error: transferError } = await locals.supabase.rpc('create_transfer', {
			p_scope: scope,
			p_amount_cents: draft.amountCents,
			p_beneficiary_name: draft.beneficiaryName,
			p_account_identifier: draft.accountIdentifier,
			p_bank_name: draft.bankName,
			p_account_type: draft.accountType,
			p_routing_number: scope === 'local' ? draft.routingNumber : null,
			p_swift_code: scope === 'international' ? draft.swiftCode : null,
			p_country: scope === 'international' ? draft.country : null,
			p_bank_address: scope === 'international' ? draft.bankAddress : null,
			p_memo: draft.memo || null,
			p_beneficiary_id: draft.beneficiaryId
		});

		if (transferError) {
			return fail(400, { message: friendlyTransferError(transferError.message) });
		}

		const transfer = (Array.isArray(data) ? data[0] : data) as LedgerTransaction;

		return { success: true, transfer };
	}

	return { saveBeneficiary, deleteBeneficiary, submitTransfer };
}

function friendlyTransferError(message: string) {
	if (message.includes('identity verification')) {
		return 'Complete identity verification before sending transfers.';
	}

	if (message.includes('available balance')) {
		return 'This transfer is more than your available balance. Check the amount and try again.';
	}

	if (message.includes('daily transfer limit')) {
		return `This transfer would exceed your ${formatCents(transferLimits.dailyCents)} daily transfer limit.`;
	}

	if (message.includes('cannot exceed')) {
		return `A single transfer cannot exceed ${formatCents(transferLimits.maxCents)}.`;
	}

	if (message.includes('at least $10.00')) {
		return 'The minimum transfer is $10.00.';
	}

	if (message.includes('routing number')) {
		return 'Enter a valid 9-digit routing number.';
	}

	if (message.includes('SWIFT/BIC')) {
		return 'Enter a valid 8 or 11 character SWIFT/BIC code.';
	}

	if (message.includes('account number or IBAN')) {
		return 'Enter a valid account number or IBAN.';
	}

	if (message.includes('Not authenticated')) {
		return 'Your session expired. Sign in again.';
	}

	if (message.includes('Beneficiary not found')) {
		return 'That saved beneficiary could not be found. Select it again or enter the details manually.';
	}

	return 'We could not submit your transfer. Try again.';
}
