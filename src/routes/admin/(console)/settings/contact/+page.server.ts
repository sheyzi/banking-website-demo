import { error, fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/admin';
import { getSiteContactSettings } from '#lib/server/site-settings';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	await requireAdmin(locals);

	const { contact, error: contactError } = await getSiteContactSettings(locals.supabase);

	if (contactError) {
		error(500, 'We could not load the contact settings.');
	}

	return { contact };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		await requireAdmin(locals);

		const form = await request.formData();
		const { error: saveError } = await locals.supabase.rpc('admin_update_site_settings', {
			p_support_email: String(form.get('supportEmail') ?? ''),
			p_privacy_email: String(form.get('privacyEmail') ?? ''),
			p_phone: String(form.get('phone') ?? ''),
			p_address_line1: String(form.get('addressLine1') ?? ''),
			p_address_line2: String(form.get('addressLine2') ?? ''),
			p_city: String(form.get('city') ?? ''),
			p_state: String(form.get('state') ?? ''),
			p_zip: String(form.get('zip') ?? '')
		});

		if (saveError) {
			const message = saveError.message.includes('email')
				? 'Enter valid support and privacy email addresses.'
				: saveError.message.includes('phone')
					? 'Enter a phone number.'
					: saveError.message.includes('address')
						? 'Enter a complete mailing address.'
						: 'We could not save the contact settings. Check the fields and try again.';

			return fail(400, { message });
		}

		return {
			success: true,
			message: 'Contact details saved. The site will use them on the next page load.'
		};
	}
};
