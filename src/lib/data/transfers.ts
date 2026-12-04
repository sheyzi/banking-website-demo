import type { IconName } from '#lib/components/ui/icon-types';
import type { BeneficiaryAccountType, BeneficiaryScope } from '#lib/types';

export const transferLimits = {
	minCents: 1000,
	maxCents: 10000000, // $100,000 per transfer
	dailyCents: 25000000, // $250,000 daily
	internationalFeeCents: 2500
} as const;

export const quickTransferAmounts = [100, 500, 1000] as const;

export const accountTypes: BeneficiaryAccountType[] = ['Checking', 'Savings'];

export const transferScopeLabels: Record<BeneficiaryScope, string> = {
	local: 'Local transfer',
	international: 'International wire'
};

export interface InternationalMethod {
	id: 'wire' | 'crypto' | 'paypal' | 'wise' | 'cashapp' | 'more';
	label: string;
	description: string;
	icon: IconName;
	available: boolean;
}

export const internationalMethods: InternationalMethod[] = [
	{
		id: 'wire',
		label: 'Wire Transfer',
		description: 'Send funds directly to an international bank account.',
		icon: 'landmark',
		available: true
	},
	{
		id: 'crypto',
		label: 'Cryptocurrency',
		description: 'Send funds to a cryptocurrency wallet.',
		icon: 'coins',
		available: false
	},
	{
		id: 'paypal',
		label: 'PayPal',
		description: 'Transfer funds to a PayPal account.',
		icon: 'wallet',
		available: false
	},
	{
		id: 'wise',
		label: 'Wise Transfer',
		description: 'Transfer with lower fees using Wise.',
		icon: 'send',
		available: false
	},
	{
		id: 'cashapp',
		label: 'Cash App',
		description: 'Quick transfers to a Cash App account.',
		icon: 'smartphone',
		available: false
	},
	{
		id: 'more',
		label: 'More Options',
		description: 'Zelle, Venmo, Revolut, and more.',
		icon: 'help-circle',
		available: false
	}
];
