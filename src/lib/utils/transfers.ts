import { transferLimits } from '#lib/data/transfers';
import type { BeneficiaryScope, TransferDraft } from '#lib/types';
import { formatCents } from '#lib/utils/format';

export function transferFeeCents(scope: BeneficiaryScope) {
	return scope === 'international' ? transferLimits.internationalFeeCents : 0;
}

export function transferTotalCents(amountCents: number, scope: BeneficiaryScope) {
	return amountCents + transferFeeCents(scope);
}

export function maxTransferAmountCents(
	availableCents: number,
	dailyRemainingCents: number,
	scope: BeneficiaryScope
) {
	const feeCents = transferFeeCents(scope);
	return Math.max(
		0,
		Math.min(availableCents - feeCents, dailyRemainingCents - feeCents, transferLimits.maxCents)
	);
}

export function normalizeIdentifier(value: string) {
	return value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

export function maskIdentifier(value: string) {
	const normalized = normalizeIdentifier(value);
	return normalized.length <= 4 ? normalized : `•••• ${normalized.slice(-4)}`;
}

export function normalizeSwiftCode(value: string) {
	return value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

export function isValidRoutingNumber(value: string) {
	const digits = value.replace(/\D/g, '');

	if (digits.length !== 9) return false;

	const numbers = digits.split('').map(Number);
	const checksum =
		3 * (numbers[0] + numbers[3] + numbers[6]) +
		7 * (numbers[1] + numbers[4] + numbers[7]) +
		numbers[2] +
		numbers[5] +
		numbers[8];

	return checksum % 10 === 0;
}

export function isValidSwiftCode(value: string) {
	return /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(normalizeSwiftCode(value));
}

export function isIbanLike(value: string) {
	const normalized = normalizeIdentifier(value);
	return /^[A-Z]{2}\d{2}/.test(normalized) && normalized.length >= 15;
}

export function isValidIban(value: string) {
	const normalized = normalizeIdentifier(value);

	if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(normalized)) return false;

	const rearranged = normalized.slice(4) + normalized.slice(0, 4);
	let remainder = 0;

	for (const character of rearranged) {
		const code = character.charCodeAt(0);
		const digits = code >= 65 && code <= 90 ? String(code - 55) : character;

		for (const digit of digits) {
			remainder = (remainder * 10 + Number(digit)) % 97;
		}
	}

	return remainder === 1;
}

export function isValidAccountIdentifier(value: string, scope: BeneficiaryScope) {
	const normalized = normalizeIdentifier(value);

	if (scope === 'local') {
		return /^\d{4,17}$/.test(normalized);
	}

	if (isIbanLike(normalized)) {
		return isValidIban(normalized);
	}

	return /^[A-Z0-9]{4,34}$/.test(normalized);
}

export interface TransferFieldErrors {
	amount?: string;
	beneficiaryName?: string;
	accountIdentifier?: string;
	bankName?: string;
	accountType?: string;
	routingNumber?: string;
	swiftCode?: string;
	country?: string;
	bankAddress?: string;
	pin?: string;
	memo?: string;
}

type BeneficiaryFields = Pick<
	TransferDraft,
	| 'scope'
	| 'beneficiaryName'
	| 'accountIdentifier'
	| 'bankName'
	| 'accountType'
	| 'routingNumber'
	| 'swiftCode'
	| 'country'
	| 'bankAddress'
>;

export function beneficiaryFieldErrors(draft: BeneficiaryFields): TransferFieldErrors {
	const errors: TransferFieldErrors = {};

	if (!draft.beneficiaryName.trim()) {
		errors.beneficiaryName = 'Enter the beneficiary name.';
	}

	if (!draft.accountIdentifier.trim()) {
		errors.accountIdentifier = 'Enter the account number or IBAN.';
	} else if (!isValidAccountIdentifier(draft.accountIdentifier, draft.scope)) {
		errors.accountIdentifier =
			draft.scope === 'local'
				? 'Enter a valid account number with 4 to 17 digits.'
				: 'Enter a valid account number or IBAN.';
	}

	if (!draft.bankName.trim()) {
		errors.bankName = 'Enter the bank name.';
	}

	if (draft.scope === 'local') {
		if (!draft.routingNumber.trim()) {
			errors.routingNumber = 'Enter the routing number.';
		} else if (!isValidRoutingNumber(draft.routingNumber)) {
			errors.routingNumber = 'Enter a valid 9-digit routing number.';
		}
	} else {
		if (!draft.swiftCode.trim()) {
			errors.swiftCode = 'Enter the SWIFT/BIC code.';
		} else if (!isValidSwiftCode(draft.swiftCode)) {
			errors.swiftCode = 'Enter a valid 8 or 11 character SWIFT/BIC code.';
		}

		if (!draft.country.trim()) {
			errors.country = 'Choose the beneficiary country.';
		}

		if (!draft.bankAddress.trim()) {
			errors.bankAddress = 'Enter the bank address.';
		}
	}

	return errors;
}

export function transferFieldErrors(
	draft: TransferDraft,
	availableCents: number,
	dailyRemainingCents: number
): TransferFieldErrors {
	const errors = beneficiaryFieldErrors(draft);
	const maxCents = maxTransferAmountCents(availableCents, dailyRemainingCents, draft.scope);

	if (!draft.amountCents) {
		errors.amount = 'Enter the transfer amount.';
	} else if (draft.amountCents < transferLimits.minCents) {
		errors.amount = 'The minimum transfer is $10.00.';
	} else if (draft.amountCents > maxCents) {
		errors.amount =
			maxCents > 0
				? `The maximum you can send is ${formatCents(maxCents)}.`
				: 'You do not have enough available balance for this transfer.';
	}

	if (!/^\d{6}$/.test(draft.pin)) {
		errors.pin = 'Enter your six-digit transaction PIN.';
	}

	if (draft.memo.length > 140) {
		errors.memo = 'Keep the memo at 140 characters or fewer.';
	}

	return errors;
}
