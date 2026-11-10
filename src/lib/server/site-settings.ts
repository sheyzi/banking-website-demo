import type { SupabaseClient } from '@supabase/supabase-js';
import { site } from '#lib/data/site';
import type { SiteContactSettings } from '#lib/types';
import { buildPhoneHref, fallbackSiteContact } from '#lib/utils/site-contact';

interface SiteSettingsRow {
	support_email: string;
	privacy_email: string;
	phone: string;
	address_line1: string;
	address_line2: string | null;
	city: string;
	state: string;
	zip: string;
	updated_at: string;
}

export async function getSiteContactSettings(supabase: SupabaseClient) {
	const { data, error: settingsError } = await supabase
		.from('site_settings')
		.select(
			'support_email, privacy_email, phone, address_line1, address_line2, city, state, zip, updated_at'
		)
		.eq('id', 1)
		.maybeSingle();

	if (settingsError) {
		return { contact: fallbackSiteContact, error: settingsError };
	}

	if (!data) {
		return { contact: fallbackSiteContact, error: null };
	}

	const row = data as SiteSettingsRow;

	const contact: SiteContactSettings = {
		email: {
			display: row.support_email,
			href: `mailto:${row.support_email}`
		},
		privacyEmail: {
			display: row.privacy_email,
			href: `mailto:${row.privacy_email}`
		},
		phone: {
			display: row.phone,
			value: row.phone,
			href: buildPhoneHref(row.phone)
		},
		address: {
			line1: row.address_line1,
			line2: row.address_line2 ?? '',
			city: row.city,
			state: row.state,
			zip: row.zip
		},
		hours: site.hours.map((entry) => ({ ...entry })),
		updatedAt: row.updated_at
	};

	return { contact, error: null };
}
