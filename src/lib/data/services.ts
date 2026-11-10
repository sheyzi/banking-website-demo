import type { IconName } from '#lib/components/ui/icon-types';

export type ServiceSlug = 'personal-banking' | 'business-banking' | 'loans' | 'cards' | 'wealth';

export interface ServiceBenefit {
	title: string;
	description: string;
	icon: IconName;
}

export interface ServiceProduct {
	name: string;
	description: string;
	highlight: string;
	highlightLabel: string;
	features: string[];
}

export interface ServiceFaq {
	question: string;
	answer: string;
}

export interface Service {
	slug: ServiceSlug;
	navLabel: string;
	title: string;
	tagline: string;
	description: string;
	icon: IconName;
	image: string;
	imageAlt: string;
	intro: string;
	benefits: ServiceBenefit[];
	products: ServiceProduct[];
	faqs: ServiceFaq[];
	ctaTitle: string;
	ctaDescription: string;
}

export const services: Service[] = [
	{
		slug: 'personal-banking',
		navLabel: 'Personal Banking',
		title: 'Personal Banking',
		tagline:
			'Bank accounts and savings tools that fit the way you live, with no surprises and no minimum balances to worry about.',
		description: 'Checking, savings, and certificates built around your everyday life.',
		icon: 'wallet',
		image: '/images/personal-banking.jpg',
		imageAlt: 'A BMU member reviewing her accounts at a cafe',
		intro:
			'Start with an account that works for your life today, then add savings and certificates as your goals grow.',
		benefits: [
			{
				title: 'No monthly fee checking',
				description: 'Everyday banking with no minimum balance and no monthly maintenance fee.',
				icon: 'check-circle'
			},
			{
				title: 'High-yield savings',
				description: 'A competitive rate that helps your emergency fund grow faster.',
				icon: 'coins'
			},
			{
				title: 'Digital banking that works',
				description: 'Mobile check deposit, alerts, and bill pay in one secure app.',
				icon: 'smartphone'
			},
			{
				title: 'Real people, nearby',
				description: 'Local bankers in Sacramento and across California when you want to talk.',
				icon: 'users'
			}
		],
		products: [
			{
				name: 'Everyday Checking',
				description: 'A simple checking account for direct deposit, bills, and everyday spending.',
				highlight: 'No monthly fee',
				highlightLabel: 'Monthly fee',
				features: [
					'No minimum balance',
					'Free debit card and account alerts',
					'Early direct deposit up to two days'
				]
			},
			{
				name: 'High-Yield Savings',
				description: 'A savings account with a rate that makes setting money aside worthwhile.',
				highlight: '4.10%',
				highlightLabel: 'APY',
				features: [
					'No minimum balance',
					'FDIC insured up to $250,000',
					'Automatic savings transfers'
				]
			},
			{
				name: '18-Month Certificate',
				description: 'Lock in a fixed rate for 18 months and let your savings do the work.',
				highlight: '4.25%',
				highlightLabel: 'APY',
				features: [
					'$1,000 minimum deposit',
					'Fixed rate for the full term',
					'Interest compounded monthly'
				]
			},
			{
				name: 'Youth Savings',
				description: 'A first account for ages 13 to 17, with parental oversight and no fees.',
				highlight: 'No monthly fee',
				highlightLabel: 'Monthly fee',
				features: ['Ages 13 to 17', 'Parent or guardian access', 'Financial education resources']
			}
		],
		faqs: [
			{
				question: 'How do I open a personal account?',
				answer:
					'You can start online in about 10 minutes, or visit any BMU branch. You will need a government-issued ID, your Social Security number, and a mailing address.'
			},
			{
				question: 'Is there a minimum balance?',
				answer:
					'No. Everyday Checking and High-Yield Savings have no minimum balance requirement, and neither account charges a monthly maintenance fee.'
			},
			{
				question: 'How is my money protected?',
				answer:
					'Deposits are insured by the FDIC up to $250,000 per depositor, per ownership category.'
			},
			{
				question: 'Can I manage my account on my phone?',
				answer:
					'Yes. The BMU app supports mobile deposit, card controls, alerts, and transfers. Online banking works in any modern browser.'
			}
		],
		ctaTitle: 'Ready to make your money work a little harder?',
		ctaDescription:
			'Open an account online in minutes, or talk with a local banker about the right fit for your goals.'
	},
	{
		slug: 'business-banking',
		navLabel: 'Business Banking',
		title: 'Business Banking',
		tagline:
			'Accounts, payments, and credit that keep your business moving, with a local team who knows your name.',
		description: 'Banking, payments, and credit for businesses of every size.',
		icon: 'building',
		image: '/images/business-banking.jpg',
		imageAlt: 'A business owner accepting a mobile payment from a customer',
		intro:
			'Whether you are opening your first shop or managing a growing team, BMU gives you the accounts and support to keep cash flowing.',
		benefits: [
			{
				title: 'A dedicated relationship manager',
				description: 'One local banker who understands your business and answers when you call.',
				icon: 'users'
			},
			{
				title: 'Payments that keep up',
				description: 'Card acceptance, ACH, and wire transfers with clear, predictable pricing.',
				icon: 'credit-card'
			},
			{
				title: 'Cash management tools',
				description: 'Sweep accounts, positive pay, and reporting that make reconciliation easier.',
				icon: 'chart'
			},
			{
				title: 'Lending built for growth',
				description:
					'Lines of credit, equipment loans, and commercial mortgages with local underwriting.',
				icon: 'briefcase'
			}
		],
		products: [
			{
				name: 'Business Checking',
				description: 'A flexible operating account for everyday deposits, payments, and payroll.',
				highlight: 'No monthly fee',
				highlightLabel: 'Monthly fee',
				features: [
					'No minimum balance',
					'Unlimited electronic transactions',
					'Free business debit cards'
				]
			},
			{
				name: 'Business Savings',
				description: 'Put reserves to work without giving up access when you need it.',
				highlight: '3.75%',
				highlightLabel: 'APY',
				features: [
					'No minimum balance',
					'FDIC insured up to $250,000',
					'Automatic transfers from checking'
				]
			},
			{
				name: 'Merchant Services',
				description: 'Accept cards in person and online with same-day funding options.',
				highlight: '2.49% + 15¢',
				highlightLabel: 'Per transaction',
				features: [
					'Countertop and mobile readers',
					'Online payment links',
					'Next-day funding available'
				]
			},
			{
				name: 'Business Line of Credit',
				description: 'Flexible working capital for inventory, payroll, and seasonal gaps.',
				highlight: 'From 7.25%',
				highlightLabel: 'APR',
				features: [
					'Revolving credit line',
					'Draw only what you need',
					'Local underwriting decisions'
				]
			}
		],
		faqs: [
			{
				question: 'What do I need to open a business account?',
				answer:
					'You will need your business formation documents, an EIN, a government-issued ID for each owner, and a business address. A banker can review your documents before you apply.'
			},
			{
				question: 'Can BMU help me switch banks?',
				answer:
					'Yes. Your relationship manager can help move automatic payments, direct deposits, and merchant services with a written transition plan.'
			},
			{
				question: 'How fast can I get a business loan decision?',
				answer:
					'Most lines of credit receive a decision within two business days after we receive a complete application. Larger commercial loans may take longer.'
			},
			{
				question: 'Do you support online payments?',
				answer:
					'Yes. BMU Merchant Services includes online payment links, invoicing, and reporting that connects to your business checking account.'
			}
		],
		ctaTitle: 'Let us build the right banking setup for your business.',
		ctaDescription:
			'Talk with a local relationship manager about accounts, payments, and credit that fit how your business actually runs.'
	},
	{
		slug: 'loans',
		navLabel: 'Loans & Credit',
		title: 'Loans & Credit',
		tagline:
			'Clear rates and flexible terms for the car, the home, or the next step you have in mind.',
		description: 'Personal, auto, and home loans with straightforward terms.',
		icon: 'landmark',
		image: '/images/loans-home.jpg',
		imageAlt: 'A model home and keys on a table',
		intro:
			'Borrow with a clear picture of the rate, the payment, and the timeline. No surprise fees and no runaround.',
		benefits: [
			{
				title: 'Rates in plain sight',
				description:
					'See the rate and estimated payment before you apply, with no hidden origination fees.',
				icon: 'chart'
			},
			{
				title: 'Fast prequalification',
				description: 'Check your options in minutes without affecting your credit score.',
				icon: 'check-circle'
			},
			{
				title: 'Local underwriters',
				description: 'Decisions come from people in California who can look at your full picture.',
				icon: 'users'
			},
			{
				title: 'Flexible terms',
				description:
					'Choose a payment schedule that fits your budget, from short terms to 30 years.',
				icon: 'calculator'
			}
		],
		products: [
			{
				name: 'Personal Loan',
				description: 'Consolidate debt, cover a big purchase, or handle the unexpected.',
				highlight: '8.49%',
				highlightLabel: 'APR',
				features: ['Borrow $2,000 to $50,000', 'Terms from 2 to 7 years', 'No prepayment penalty']
			},
			{
				name: 'Auto Loan',
				description: 'Finance a new or used vehicle with a rate that stays put.',
				highlight: '6.29%',
				highlightLabel: 'APR',
				features: ['New and used vehicles', 'Terms from 3 to 7 years', 'Rate lock for 30 days']
			},
			{
				name: 'Home Mortgage',
				description: 'Buy your first home or refinance with a local lending team.',
				highlight: '6.25%',
				highlightLabel: 'APR',
				features: [
					'Fixed and adjustable rates',
					'Terms from 15 to 30 years',
					'Preapproval in one business day'
				]
			},
			{
				name: 'Home Equity Line',
				description: 'Turn the equity in your home into a flexible line of credit.',
				highlight: '7.15%',
				highlightLabel: 'APR',
				features: ['Borrow up to 80% of your equity', 'Interest-only draw period', 'No annual fee']
			}
		],
		faqs: [
			{
				question: 'Does prequalification affect my credit score?',
				answer:
					'No. Prequalification uses a soft credit inquiry, so you can compare options without a lasting effect on your score.'
			},
			{
				question: 'What documents will I need?',
				answer:
					'Most applications ask for proof of income, a government-issued ID, and recent bank statements. Mortgage applications also require tax returns and property details.'
			},
			{
				question: 'How long does approval take?',
				answer:
					'Personal and auto loans usually receive a decision within one business day. Mortgages and home equity lines may take three to five business days after a complete application.'
			},
			{
				question: 'Can I pay off my loan early?',
				answer:
					'Yes. BMU loans have no prepayment penalty, so you can pay extra or pay the balance in full at any time.'
			}
		],
		ctaTitle: 'Let us find the right loan for what is next.',
		ctaDescription:
			'Check your rate, estimate your payment, and apply when you are ready. A local lender can walk you through the rest.'
	},
	{
		slug: 'cards',
		navLabel: 'Cards',
		title: 'Cards',
		tagline:
			'Cards that earn more, travel well, and stay under your control, whether you are buying coffee or boarding a plane.',
		description: 'Cashback, travel, and secured cards with no annual fee options.',
		icon: 'credit-card',
		image: '/images/cards-lifestyle.jpg',
		imageAlt: 'A BMU member holding her cashback card',
		intro: 'Pick a card that matches how you spend, then manage it from the BMU app in a few taps.',
		benefits: [
			{
				title: 'Lock and unlock instantly',
				description:
					'Turn your card off in the app if it goes missing, then turn it back on when you find it.',
				icon: 'lock'
			},
			{
				title: 'Real-time alerts',
				description: 'Know about every purchase as it happens, with controls for spending limits.',
				icon: 'sparkles'
			},
			{
				title: 'Zero liability',
				description:
					'You are not responsible for unauthorized purchases when you report them promptly.',
				icon: 'shield-check'
			},
			{
				title: 'Tap to pay',
				description: 'Add your card to Apple Pay, Google Pay, or Samsung Wallet in seconds.',
				icon: 'smartphone'
			}
		],
		products: [
			{
				name: 'BMU Cashback Card',
				description: 'A straightforward card for everyday spending, with no annual fee.',
				highlight: '1.5%',
				highlightLabel: 'Cash back',
				features: [
					'Unlimited cash back on every purchase',
					'No annual fee',
					'Redeem any amount, any time'
				]
			},
			{
				name: 'BMU Travel Card',
				description:
					'Earn points on travel and everyday purchases, with no foreign transaction fees.',
				highlight: '2x',
				highlightLabel: 'Points on travel',
				features: ['2x points on travel and dining', 'No foreign transaction fees', 'No annual fee']
			},
			{
				name: 'BMU Secured Card',
				description: 'Build or rebuild credit with a card backed by a refundable deposit.',
				highlight: '$200',
				highlightLabel: 'Refundable deposit',
				features: ['Reports to all three credit bureaus', 'Refundable deposit', 'No annual fee']
			},
			{
				name: 'BMU Business Card',
				description: 'Keep business spending separate and earn cash back on every purchase.',
				highlight: '1.5%',
				highlightLabel: 'Cash back',
				features: [
					'Unlimited cash back',
					'Employee cards at no extra cost',
					'Spending controls in the app'
				]
			}
		],
		faqs: [
			{
				question: 'Will applying affect my credit score?',
				answer:
					'A card application uses a hard credit inquiry, which may affect your score. You can check for prequalified offers first with a soft inquiry.'
			},
			{
				question: 'How do rewards work?',
				answer:
					'Cash back and points post to your account each statement cycle. You can redeem them as a statement credit or deposit them into a BMU savings account.'
			},
			{
				question: 'What happens if I lose my card?',
				answer:
					'Lock the card in the BMU app right away, then call us at {{phone}}. We can send a replacement card within three business days.'
			},
			{
				question: 'Are there foreign transaction fees?',
				answer:
					'The BMU Travel Card has no foreign transaction fees. The Cashback, Secured, and Business cards charge 3% on purchases made outside the United States.'
			}
		],
		ctaTitle: 'Find a card that fits the way you spend.',
		ctaDescription: 'Compare cashback, travel, secured, and business cards, then apply in minutes.'
	},
	{
		slug: 'wealth',
		navLabel: 'Wealth & Retirement',
		title: 'Wealth & Retirement',
		tagline:
			'Guidance and investments for the life you are building, from your first IRA to your estate plan.',
		description: 'Advisory, retirement, and trust services from a team that knows you.',
		icon: 'trending-up',
		image: '/images/wealth-advisor.jpg',
		imageAlt: 'A BMU wealth advisor smiling in the office',
		intro:
			'Good financial advice starts with listening. Our advisors build a plan around your goals, your timeline, and the people who matter to you.',
		benefits: [
			{
				title: 'Fiduciary advice',
				description: 'Our advisors are held to a fiduciary standard and put your interests first.',
				icon: 'shield-check'
			},
			{
				title: 'Tax-aware investing',
				description: 'Keep more of what you earn with strategies built around your tax picture.',
				icon: 'chart'
			},
			{
				title: 'Retirement planning',
				description:
					'From your first 401(k) rollover to your drawdown plan, we map the whole path.',
				icon: 'coins'
			},
			{
				title: 'A local team',
				description: 'Meet in Sacramento or by video, with the same advisor each time.',
				icon: 'users'
			}
		],
		products: [
			{
				name: 'Wealth Advisory',
				description: 'A managed portfolio and a written plan, reviewed with you every quarter.',
				highlight: '0.75%',
				highlightLabel: 'Annual advisory fee',
				features: [
					'Personalized investment plan',
					'Quarterly reviews',
					'$100,000 minimum investable assets'
				]
			},
			{
				name: 'Traditional and Roth IRA',
				description: 'Retirement accounts with tax advantages and no account maintenance fee.',
				highlight: 'Tax-advantaged',
				highlightLabel: 'Account type',
				features: [
					'Traditional and Roth options',
					'Contribution guidance',
					'No account maintenance fee'
				]
			},
			{
				name: '401(k) Rollover',
				description: 'Bring an old workplace plan into a BMU retirement account.',
				highlight: 'No account fee',
				highlightLabel: 'Account fee',
				features: [
					'Rollover support from start to finish',
					'Investment options that fit your timeline',
					'No account maintenance fee'
				]
			},
			{
				name: 'Trust and Estate Services',
				description:
					'Plan for the transfer of your assets with a team that coordinates the details.',
				highlight: 'Custom',
				highlightLabel: 'Planning fee',
				features: [
					'Trust administration',
					'Estate settlement support',
					'Coordination with your attorney'
				]
			}
		],
		faqs: [
			{
				question: 'Is there a minimum to work with an advisor?',
				answer:
					'Wealth Advisory has a $100,000 minimum in investable assets. Retirement accounts and planning engagements may have different minimums, so ask when you meet.'
			},
			{
				question: 'Are your advisors fiduciaries?',
				answer:
					'Yes. BMU advisors are held to a fiduciary standard, which means we must put your financial interests ahead of our own.'
			},
			{
				question: 'Can you help with a 401(k) from a former employer?',
				answer:
					'Yes. We can review the plan, compare a rollover with leaving it in place, and handle the paperwork if a rollover makes sense for you.'
			},
			{
				question: 'Do you work with attorneys on estate plans?',
				answer:
					'Yes. Our trust and estate team coordinates with your attorney and tax professional so the documents and the accounts stay in step.'
			}
		],
		ctaTitle: 'Let us build a plan for the life you are working toward.',
		ctaDescription:
			'Meet with a local advisor for a no-pressure conversation about your goals, your timeline, and your options.'
	}
];

export function getService(slug: string) {
	return services.find((service) => service.slug === slug);
}
