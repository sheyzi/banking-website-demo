export const site = {
	name: 'BMU',
	legalName: 'BMU Bank',
	tagline: 'Banking built around you.',
	description:
		'BMU is a modern community bank in Sacramento, California. Personal, business, lending, card, and wealth services built around you.',
	url: 'https://bmubank.example',
	founded: 1998,
	phone: {
		display: '1-800-BMU-BANK',
		value: '1-800-268-2265',
		href: 'tel:+18002682265'
	},
	localPhone: {
		display: '(916) 555-0148',
		href: 'tel:+19165550148'
	},
	email: {
		display: 'support@bmubank.com',
		href: 'mailto:support@bmubank.com'
	},
	privacyEmail: {
		display: 'privacy@bmubank.com',
		href: 'mailto:privacy@bmubank.com'
	},
	address: {
		line1: '1800 Riverfront Drive',
		line2: 'Suite 500',
		city: 'Sacramento',
		state: 'CA',
		zip: '95811'
	},
	hours: [
		{ days: 'Monday to Friday', hours: '9:00 AM to 5:00 PM' },
		{ days: 'Saturday', hours: '9:00 AM to 1:00 PM' },
		{ days: 'Sunday', hours: 'Closed' }
	],
	routingNumber: '121000002',
	memberFdic: 'Member FDIC',
	equalHousing: 'Equal Housing Lender',
	legalUpdated: 'November 9, 2026'
} as const;

export const stats = [
	{ value: '42,000+', label: 'Members across California' },
	{ value: '$1.9B', label: 'In assets under management' },
	{ value: '18', label: 'Branches and lending offices' },
	{ value: '4.8/5', label: 'Member satisfaction rating' }
] as const;
