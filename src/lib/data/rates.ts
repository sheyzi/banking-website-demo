export interface HomeRate {
	label: string;
	rate: string;
	unit: string;
	note: string;
	badge: string;
	href: 'personal-banking' | 'loans' | 'cards';
}

export const homeRates: HomeRate[] = [
	{
		label: 'High-Yield Savings',
		rate: '4.10%',
		unit: 'APY',
		note: 'No minimum balance',
		badge: 'Featured',
		href: 'personal-banking'
	},
	{
		label: '18-Month Certificate',
		rate: '4.25%',
		unit: 'APY',
		note: '$1,000 minimum deposit',
		badge: 'Savings',
		href: 'personal-banking'
	},
	{
		label: 'Personal Loans',
		rate: '8.49%',
		unit: 'APR',
		note: 'Borrow up to $50,000',
		badge: 'Lending',
		href: 'loans'
	},
	{
		label: 'Cashback Card',
		rate: '1.5%',
		unit: 'Cash back',
		note: 'No annual fee',
		badge: 'Cards',
		href: 'cards'
	}
];
