export interface LegalSection {
	id: string;
	title: string;
	paragraphs: string[];
	bullets?: string[];
}

export interface LegalPolicy {
	slug: string;
	title: string;
	description: string;
	intro: string;
	sections: LegalSection[];
}

export const policies = {
	privacy: {
		slug: 'privacy',
		title: 'Privacy Policy',
		description:
			'How BMU collects, uses, shares, and protects personal information across our website, branches, and banking services.',
		intro:
			'This Privacy Policy explains how BMU Bank handles personal information when you visit our website, apply for an account, or use our banking services. It applies to BMU Bank and the service providers who work on our behalf.',
		sections: [
			{
				id: 'scope',
				title: '1. Scope of this policy',
				paragraphs: [
					'This policy covers information we collect through bmubank.com, our online and mobile banking services, our branches, and our phone and email support channels.',
					'It does not cover third-party websites, apps, or services that we do not control. Those services have their own privacy policies, and we encourage you to read them.'
				]
			},
			{
				id: 'information-we-collect',
				title: '2. Information we collect',
				paragraphs: [
					'We collect information you provide directly, information created when you use our services, and information we receive from other sources.'
				],
				bullets: [
					'Identity information, such as your name, address, date of birth, Social Security number, and government-issued identification.',
					'Contact information, such as your email address, phone number, and mailing address.',
					'Account information, such as account numbers, balances, statements, and transaction history.',
					'Financial information, such as income, employment, credit history, and information from credit reporting agencies.',
					'Device and usage information, such as IP address, browser type, device identifiers, and pages you visit on our site.',
					'Communications, such as messages you send us, call recordings, and notes from your interactions with our team.',
					'Authentication information, such as passwords, security questions, and device enrollment data.'
				]
			},
			{
				id: 'how-we-use-information',
				title: '3. How we use your information',
				paragraphs: [
					'We use personal information to run our business and provide banking services.'
				],
				bullets: [
					'Open, maintain, and service your accounts.',
					'Verify your identity and meet legal and regulatory requirements.',
					'Process payments, transfers, deposits, and loan applications.',
					'Detect, prevent, and investigate fraud, unauthorized activity, and security incidents.',
					'Provide customer support and respond to your questions.',
					'Improve our products, services, and digital experience.',
					'Send account notices, statements, and other service messages.',
					'Send marketing communications when you have not opted out.',
					'Exercise our rights and defend against legal claims.'
				]
			},
			{
				id: 'how-we-share-information',
				title: '4. How we share information',
				paragraphs: [
					'We do not sell personal information. We share information only as needed to provide services, comply with the law, or protect our members and our bank.'
				],
				bullets: [
					'Service providers that help us with payments, identity verification, technology, fraud prevention, and customer support.',
					'Credit reporting agencies and financial partners involved in a product you request.',
					'Government agencies, regulators, courts, and law enforcement when required by law or legal process.',
					'Parties involved in a merger, acquisition, financing, or sale of assets, subject to appropriate confidentiality protections.',
					'Other parties when you direct us to share information or give your consent.'
				]
			},
			{
				id: 'cookies',
				title: '5. Cookies and similar technologies',
				paragraphs: [
					'We use essential cookies and similar technologies to keep our site secure, remember your preferences, and support basic site functions. Our Cookie Policy explains the categories we use and how you can manage them.',
					'This site does not use advertising or behavioral tracking cookies.'
				]
			},
			{
				id: 'security',
				title: '6. Data security',
				paragraphs: [
					'We protect personal information with safeguards that include encryption in transit and at rest, role-based access controls, monitoring, employee training, and vendor oversight.',
					'No system is completely secure. If you believe your information has been compromised, contact us immediately at {{phone}}.'
				]
			},
			{
				id: 'your-rights',
				title: '7. Your privacy rights',
				paragraphs: [
					'Depending on where you live, you may have the right to access, correct, delete, or restrict the use of your personal information. You may also have the right to opt out of certain sharing or marketing, and to not be discriminated against for exercising your rights.'
				],
				bullets: [
					'Request a copy of the personal information we hold about you.',
					'Ask us to correct information that is inaccurate or incomplete.',
					'Ask us to delete information, subject to legal and regulatory retention requirements.',
					'Opt out of marketing communications.',
					'Ask about the categories of information we collect and share.',
					'Submit a request through an authorized agent, where the law allows.'
				]
			},
			{
				id: 'marketing-choices',
				title: '8. Marketing choices',
				paragraphs: [
					'You can opt out of marketing emails by using the unsubscribe link in the message or by contacting us. You can opt out of marketing calls or texts by telling the representative or replying STOP to a text message.',
					'We will still send transactional messages, such as account alerts, statements, and security notices, because they are part of the service.'
				]
			},
			{
				id: 'children',
				title: "9. Children's privacy",
				paragraphs: [
					'Our website and services are not directed to children under 13. We do not knowingly collect personal information from children under 13 through this site. If you believe a child has provided information to us, contact us so we can address it.'
				]
			},
			{
				id: 'retention',
				title: '10. How long we keep information',
				paragraphs: [
					'We keep personal information for as long as needed to provide services, meet legal and regulatory requirements, resolve disputes, and prevent fraud. When information is no longer needed, we delete it or de-identify it in a way that cannot reasonably be linked back to you.'
				]
			},
			{
				id: 'changes',
				title: '11. Changes to this policy',
				paragraphs: [
					'We may update this policy from time to time. When we make a material change, we will post the updated policy on this page and revise the effective date. If the change is significant, we may also notify you by email or through your account.'
				]
			},
			{
				id: 'contact',
				title: '12. How to contact us',
				paragraphs: [
					'Questions about this policy or your privacy rights can go to our Privacy Officer.',
					'Email: {{privacyEmail}}. Phone: {{phone}}. Mail: {{address}}.'
				]
			}
		]
	},
	terms: {
		slug: 'terms',
		title: 'Terms of Service',
		description:
			'The terms that govern your use of BMU websites, online banking, mobile banking, and related services.',
		intro:
			'These Terms of Service are an agreement between you and BMU Bank. They cover your use of our website, online and mobile banking, and other digital services. Please read them carefully.',
		sections: [
			{
				id: 'acceptance',
				title: '1. Acceptance of these terms',
				paragraphs: [
					'By accessing our website or using our digital services, you agree to these terms and to our Privacy Policy and Cookie Policy. If you do not agree, do not use the services.',
					'If you use the services on behalf of a business, you represent that you have authority to bind that business to these terms.'
				]
			},
			{
				id: 'eligibility',
				title: '2. Eligibility and account opening',
				paragraphs: [
					'You must be at least 18 years old and legally able to enter a contract to open an account. You must provide accurate, complete, and current information during the application process and keep it up to date.',
					'We may approve, decline, or condition an account application at our discretion. Opening an account is also subject to identity verification and any product-specific agreement you receive.'
				]
			},
			{
				id: 'account-security',
				title: '3. Account security',
				paragraphs: [
					'You are responsible for keeping your username, password, and other access credentials confidential. Do not share them with anyone who is not authorized to access your account.',
					'You must tell us immediately if you believe your credentials have been compromised or if you see activity you do not recognize. Contact us at {{phone}}, any time.'
				]
			},
			{
				id: 'deposits',
				title: '4. Deposits and account balances',
				paragraphs: [
					'Deposits are subject to our funds availability policy, which may delay access to some funds. The balance shown in online banking may include transactions that have not yet posted.',
					'You are responsible for reviewing your statements and notices. Tell us about any error or unauthorized transaction promptly so we can investigate.'
				]
			},
			{
				id: 'electronic-banking',
				title: '5. Electronic banking services',
				paragraphs: [
					'Online and mobile banking let you view accounts, move money, deposit checks, manage cards, and receive alerts. You are responsible for the security of the device you use to access these services.',
					'We may change, suspend, or discontinue a digital feature at any time. We are not responsible for failures caused by your device, internet provider, or a third-party service we do not control.'
				]
			},
			{
				id: 'loans',
				title: '6. Loans and credit',
				paragraphs: [
					'Loan and credit applications are subject to credit approval, verification, and the terms of the applicable loan agreement. Rates, fees, and repayment terms are disclosed in your offer and agreement.',
					'Late payments may result in fees, a higher rate, collection activity, or other remedies allowed by your agreement and applicable law. Some loans may be secured by collateral.'
				]
			},
			{
				id: 'fees',
				title: '7. Fees and charges',
				paragraphs: [
					'Fees are disclosed in the account agreement, fee schedule, or loan agreement that applies to your product. We may change fees as allowed by law and will give you notice when required.',
					'You authorize us to deduct applicable fees from your account.'
				]
			},
			{
				id: 'communications',
				title: '8. Electronic communications',
				paragraphs: [
					'When you use our services, you consent to receive electronic communications, including account statements, notices, disclosures, and service messages. You may withdraw consent for certain communications as described in your account agreement, but some services require electronic delivery.',
					'You are responsible for keeping your email address and phone number current.'
				]
			},
			{
				id: 'intellectual-property',
				title: '9. Intellectual property',
				paragraphs: [
					'The BMU name, logo, website content, and service materials are owned by BMU Bank or its licensors and are protected by intellectual property laws.',
					'You may view and print content for your personal, non-commercial use. You may not copy, modify, distribute, sell, or create derivative works from our content without written permission.'
				]
			},
			{
				id: 'prohibited-uses',
				title: '10. Prohibited uses',
				paragraphs: ['You may not use the services to violate the law or harm another person.'],
				bullets: [
					'Commit fraud or attempt to access an account you do not own.',
					'Interfere with the security or operation of our systems.',
					'Use automated tools to scrape or overload the site without permission.',
					'Upload malware or any code designed to disrupt or damage our services.',
					'Impersonate another person or misrepresent your affiliation with BMU.'
				]
			},
			{
				id: 'liability',
				title: '11. Limitation of liability',
				paragraphs: [
					'To the extent allowed by law, BMU is not liable for indirect, incidental, special, consequential, or punitive damages arising from your use of the services or from a third-party service.',
					'Nothing in these terms limits rights you have under applicable consumer protection or banking law, or our responsibility for fraud or negligence where the law does not allow a limitation.'
				]
			},
			{
				id: 'disputes',
				title: '12. Dispute resolution and governing law',
				paragraphs: [
					'These terms are governed by the laws of the State of California and applicable federal law, without regard to conflict-of-law rules.',
					'Most disputes will be resolved by binding arbitration on an individual basis. You may opt out of arbitration within 30 days of accepting these terms by sending written notice to the address below. Small claims court remains available for qualifying disputes.'
				]
			},
			{
				id: 'changes',
				title: '13. Changes to these terms',
				paragraphs: [
					'We may update these terms from time to time. We will post the updated terms on this page and revise the effective date. If a change is material, we may notify you by email or through your account. Continued use of the services after the change means you accept the updated terms.'
				]
			},
			{
				id: 'contact',
				title: '14. Contact information',
				paragraphs: ['BMU Bank, {{address}}.', 'Phone: {{phone}}. Email: {{email}}.']
			}
		]
	},
	cookies: {
		slug: 'cookies',
		title: 'Cookie Policy',
		description: 'How BMU uses cookies and similar technologies, and how you can manage them.',
		intro:
			'This Cookie Policy explains what cookies are, why BMU uses them, and the choices available to you. It should be read alongside our Privacy Policy.',
		sections: [
			{
				id: 'what-are-cookies',
				title: '1. What cookies are',
				paragraphs: [
					'Cookies are small text files placed on your device when you visit a website. They help a site remember your actions and preferences, keep you signed in, and understand how the site is working.',
					'Similar technologies include local storage, pixels, and tags. This policy refers to all of them as cookies.'
				]
			},
			{
				id: 'how-we-use-cookies',
				title: '2. How BMU uses cookies',
				paragraphs: [
					'BMU uses the smallest set of cookies needed to run our site and banking services.'
				],
				bullets: [
					'Essential cookies that keep the site secure and allow core features to work.',
					'Preference cookies that remember choices such as your cookie decision.',
					'Security cookies that help detect fraud and protect your session.',
					'No advertising or behavioral targeting cookies are used on this site.'
				]
			},
			{
				id: 'essential-cookies',
				title: '3. Essential cookies',
				paragraphs: [
					'Essential cookies are required for the site to function. They support page navigation, form security, session management, and your cookie preferences.',
					'Because these cookies are necessary, they cannot be switched off through our cookie banner. You can block them in your browser, but parts of the site may stop working.'
				]
			},
			{
				id: 'analytics',
				title: '4. Analytics and advertising',
				paragraphs: [
					'BMU does not currently use analytics, advertising, or cross-site tracking cookies on this site. If we add them in the future, we will update this policy and ask for consent where the law requires it.'
				]
			},
			{
				id: 'managing-cookies',
				title: '5. Managing cookies',
				paragraphs: [
					'You can accept or dismiss the cookie notice when you first visit the site. You can also clear cookies and change cookie settings in your browser at any time.',
					'Blocking all cookies may affect the security and function of online banking. The help section of your browser explains how to manage cookies for your device.'
				]
			},
			{
				id: 'third-parties',
				title: '6. Third-party services',
				paragraphs: [
					'Some pages may link to third-party websites or services. Those providers may set their own cookies, and their privacy practices are governed by their policies, not ours.'
				]
			},
			{
				id: 'changes',
				title: '7. Changes to this policy',
				paragraphs: [
					'We may update this Cookie Policy when our practices or the law change. We will post the updated policy on this page and revise the effective date.'
				]
			},
			{
				id: 'contact',
				title: '8. Contact us',
				paragraphs: [
					'Questions about cookies can go to our Privacy Officer.',
					'Email: {{privacyEmail}}. Phone: {{phone}}. Mail: {{address}}.'
				]
			}
		]
	},
	accessibility: {
		slug: 'accessibility',
		title: 'Accessibility Statement',
		description:
			'How BMU works to make our website and digital banking services usable by everyone, including people with disabilities.',
		intro:
			'BMU is committed to making our website and digital services accessible to as many people as possible. We design with accessibility in mind and continue to improve the experience over time.',
		sections: [
			{
				id: 'commitment',
				title: '1. Our commitment',
				paragraphs: [
					'We want every member to be able to bank with confidence, including people who use screen readers, keyboard navigation, magnification, voice control, or other assistive technology.',
					'Accessibility is part of how we build, not a separate project. We review new pages and features against accessibility criteria before they launch.'
				]
			},
			{
				id: 'conformance',
				title: '2. Conformance target',
				paragraphs: [
					'Our target is Web Content Accessibility Guidelines (WCAG) 2.2 Level AA for our public website and digital banking services. We review progress against that target as part of our regular quality process.'
				]
			},
			{
				id: 'measures',
				title: '3. Measures we take',
				paragraphs: ['Our accessibility work includes the following practices.'],
				bullets: [
					'Semantic HTML and landmarks that help assistive technology understand the page.',
					'Keyboard access for menus, forms, dialogs, and interactive content.',
					'Visible focus indicators and skip navigation links.',
					'Color combinations that meet contrast requirements.',
					'Alternative text for meaningful images and labels for form fields.',
					'Support for reduced motion preferences.',
					'Responsive layouts that work with zoom and small screens.',
					'Clear error messages and instructions in forms.'
				]
			},
			{
				id: 'limitations',
				title: '4. Known limitations',
				paragraphs: [
					'Some third-party content or older documents may not fully meet our accessibility standards. When we find a barrier, we prioritize a fix and provide an alternative way to get the information in the meantime.',
					'If you encounter a barrier, please tell us so we can help and improve the experience.'
				]
			},
			{
				id: 'assistive-technology',
				title: '5. Assistive technology support',
				paragraphs: [
					'We test with modern versions of Chrome, Safari, Firefox, and Edge, and with screen readers such as VoiceOver and NVDA. We also test keyboard-only navigation and browser zoom at 200%.'
				]
			},
			{
				id: 'feedback',
				title: '6. Feedback and assistance',
				paragraphs: [
					'If you need help using our site or want to report an accessibility problem, contact us. We aim to respond within two business days.',
					'Email: {{email}}. Phone: {{phone}}. Mail: {{address}}.'
				]
			},
			{
				id: 'alternative-formats',
				title: '7. Alternative formats',
				paragraphs: [
					'We can provide account information, disclosures, and other documents in alternative formats, such as large print or an accessible electronic file. Contact us to make a request.'
				]
			},
			{
				id: 'improvement',
				title: '8. Continuous improvement',
				paragraphs: [
					'We review accessibility as part of our design and development process, train our teams, and update this statement as our services and standards evolve.'
				]
			}
		]
	}
} satisfies Record<string, LegalPolicy>;

export type PolicySlug = keyof typeof policies;
