import { site } from '#lib/data/site';
import type { SiteContactSettings } from '#lib/types';

const phoneKeyMap: Record<string, string> = {
	A: '2',
	B: '2',
	C: '2',
	D: '3',
	E: '3',
	F: '3',
	G: '4',
	H: '4',
	I: '4',
	J: '5',
	K: '5',
	L: '5',
	M: '6',
	N: '6',
	O: '6',
	P: '7',
	Q: '7',
	R: '7',
	S: '7',
	T: '8',
	U: '8',
	V: '8',
	W: '9',
	X: '9',
	Y: '9',
	Z: '9'
};

export function buildPhoneHref(value: string) {
	let digits = '';

	for (const character of value.toUpperCase()) {
		if (/\d/.test(character)) {
			digits += character;
		} else if (phoneKeyMap[character]) {
			digits += phoneKeyMap[character];
		}
	}

	if (digits.length === 10) {
		digits = `1${digits}`;
	}

	return digits ? `tel:+${digits}` : 'tel:';
}

export function formatSiteAddress(address: SiteContactSettings['address']) {
	return [address.line1, address.line2, `${address.city}, ${address.state} ${address.zip}`.trim()]
		.filter(Boolean)
		.join(', ');
}

export function replaceSiteContactTokens(value: string, contact: SiteContactSettings) {
	return value
		.replaceAll('{{email}}', contact.email.display)
		.replaceAll('{{privacyEmail}}', contact.privacyEmail.display)
		.replaceAll('{{phone}}', contact.phone.display)
		.replaceAll('{{address}}', formatSiteAddress(contact.address));
}

export const fallbackSiteContact: SiteContactSettings = {
	email: { ...site.email },
	privacyEmail: { ...site.privacyEmail },
	phone: { ...site.phone },
	address: { ...site.address },
	hours: site.hours.map((entry) => ({ ...entry })),
	updatedAt: null
};
