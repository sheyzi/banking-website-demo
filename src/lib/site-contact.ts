import { getContext } from 'svelte';
import type { SiteContactSettings } from '#lib/types';
import { fallbackSiteContact } from '#lib/utils/site-contact';

export function getSiteContact() {
	const contact = getContext<(() => SiteContactSettings) | undefined>('site-contact');

	return contact ? contact() : fallbackSiteContact;
}
