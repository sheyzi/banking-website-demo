import type { IconName } from '#lib/components/ui/icon-types';
import { services } from './services';

export type NavPath =
	| ''
	| 'about'
	| 'contact'
	| 'contact#visit'
	| 'contact#security'
	| 'login'
	| 'register'
	| 'privacy'
	| 'terms'
	| 'cookies'
	| 'accessibility'
	| 'sitemap.xml'
	| 'personal-banking'
	| 'business-banking'
	| 'loans'
	| 'cards'
	| 'wealth';

export interface NavLink {
	label: string;
	href: NavPath;
}

export interface NavService extends NavLink {
	description: string;
	icon: IconName;
}

export type NavItem =
	| { label: string; href: NavPath; children?: never }
	| { label: string; href?: never; children: NavService[] };

export const primaryNav: NavItem[] = [
	{ label: 'Home', href: '' },
	{ label: 'About', href: 'about' },
	{
		label: 'Services',
		children: services.map((service) => ({
			label: service.navLabel,
			href: service.slug,
			description: service.description,
			icon: service.icon
		}))
	},
	{ label: 'Contact', href: 'contact' }
];

export interface FooterColumn {
	title: string;
	links: NavLink[];
}

export const footerColumns: FooterColumn[] = [
	{
		title: 'Company',
		links: [
			{ label: 'About BMU', href: 'about' },
			{ label: 'Contact', href: 'contact' }
		]
	},
	{
		title: 'Services',
		links: services.map((service) => ({
			label: service.navLabel,
			href: service.slug
		}))
	},
	{
		title: 'Member Services',
		links: [
			{ label: 'Online Banking', href: 'login' },
			{ label: 'ATM Locations', href: 'contact#visit' },
			{ label: 'Security Center', href: 'contact#security' },
			{ label: 'Open an Account', href: 'register' }
		]
	},
	{
		title: 'Legal',
		links: [
			{ label: 'Privacy Policy', href: 'privacy' },
			{ label: 'Terms of Service', href: 'terms' },
			{ label: 'Cookie Policy', href: 'cookies' },
			{ label: 'Accessibility', href: 'accessibility' },
			{ label: 'Sitemap', href: 'sitemap.xml' }
		]
	}
];
