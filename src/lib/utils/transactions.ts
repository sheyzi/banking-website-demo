import type { IconName } from '#lib/components/ui/icon-types';
import type { LedgerTransaction, TransactionType } from '#lib/types';

const typeLabels: Record<TransactionType, string> = {
	deposit: 'Deposit',
	payment: 'Payment',
	transfer: 'Transfer',
	adjustment: 'Adjustment',
	interest: 'Interest',
	fee: 'Fee'
};

export function transactionTypeName(type: TransactionType): string {
	return typeLabels[type] ?? 'Transaction';
}

export function depositMethodLabel(method: string | null): string {
	if (method === 'bank_transfer') return 'Bank transfer';
	if (method === 'usdt') return 'USDT (TRC20)';
	if (method === 'bitcoin') return 'Bitcoin';

	return '';
}

export function depositNetworkLabel(network: string | null): string {
	if (network === 'trc20') return 'TRC20';
	if (network === 'bitcoin') return 'Bitcoin';

	return '';
}

export function transactionTypeLabel(
	transaction: Pick<LedgerTransaction, 'type' | 'method' | 'metadata'>
): string {
	if (transaction.type === 'deposit' && transaction.method) {
		return depositMethodLabel(transaction.method);
	}

	if (transaction.type === 'transfer') {
		if (transaction.metadata?.channel === 'local') return 'Local transfer';
		if (transaction.metadata?.channel === 'international') return 'International wire';
	}

	return transactionTypeName(transaction.type);
}

export function transactionIcon(transaction: Pick<LedgerTransaction, 'type' | 'method'>): IconName {
	if (transaction.type === 'deposit' && transaction.method) return 'download';
	if (transaction.type === 'deposit') return 'arrow-down-left';
	if (transaction.type === 'payment') return 'receipt';
	if (transaction.type === 'transfer') return 'send';
	if (transaction.type === 'adjustment') return 'landmark';

	return 'coins';
}
