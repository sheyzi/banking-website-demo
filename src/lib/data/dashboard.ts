import type { IconName } from '#lib/components/ui/icon-types';

export const dashboardStats = {
	dailyDepositLimit: 25000,
	dailyTransferLimit: 25000
};

export type QuickActionPath =
	'dashboard/transfers' | 'dashboard/deposit' | 'dashboard/transactions' | 'dashboard/settings';

export interface QuickAction {
	label: string;
	description: string;
	href: QuickActionPath;
	icon: IconName;
}

export const quickActions: QuickAction[] = [
	{
		label: 'Transfer',
		description: 'Move money locally or internationally',
		href: 'dashboard/transfers',
		icon: 'send'
	},
	{
		label: 'Deposit',
		description: 'Add money to your account',
		href: 'dashboard/deposit',
		icon: 'download'
	},
	{
		label: 'Pay Bills',
		description: 'Coming in the next release',
		href: 'dashboard/transactions',
		icon: 'receipt'
	},
	{
		label: 'Settings',
		description: 'Profile, password, and PIN',
		href: 'dashboard/settings',
		icon: 'settings'
	}
];
