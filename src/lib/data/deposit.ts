import type { DepositMethod } from '#lib/types';

export const depositLimits = {
	minCents: 1000,
	unverified: {
		maxCents: 1000000, // $10,000 per deposit
		dailyCents: 2500000 // $25,000 daily
	},
	verified: {
		maxCents: 10000000, // $100,000 per deposit
		dailyCents: 25000000 // $250,000 daily
	}
} as const;

export const quickAmounts = [100, 500, 1000, 5000, 10000] as const;

export const depositMethods: {
	id: DepositMethod;
	label: string;
	summary: string;
	detail: string;
}[] = [
	{
		id: 'bank_transfer',
		label: 'Bank Transfer',
		summary: 'ACH transfer',
		detail: 'Send from your bank using the BMU receiving details.'
	},
	{
		id: 'usdt',
		label: 'USDT',
		summary: 'TRC20',
		detail: 'Send USDT on the TRC20 network.'
	},
	{
		id: 'bitcoin',
		label: 'Bitcoin',
		summary: 'Bitcoin network',
		detail: 'Send BTC on the Bitcoin network.'
	}
];

export const cryptoRates = {
	usdt: { asset: 'USDT', rateCents: 100 },
	bitcoin: { asset: 'BTC', rateCents: 10000000 }
} as const;

export const depositWallets = {
	usdt: {
		id: 'usdt',
		asset: 'USDT',
		network: 'TRC20',
		address: 'TQ7mK2vN9pR4sX8cD3fG6hJ1kL5nP0qS2t'
	},
	bitcoin: {
		id: 'bitcoin',
		asset: 'BTC',
		network: 'Bitcoin',
		address: 'bc1q7x9k2m4n8p3r5t6v0w2y4z6a8c0e2g4h6j8k7l'
	}
} as const;

export const depositProof = {
	bucket: 'deposit-proofs',
	maxBytes: 10 * 1024 * 1024,
	acceptedTypes: ['image/png', 'image/jpeg', 'application/pdf'],
	accept: '.png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf'
} as const;
