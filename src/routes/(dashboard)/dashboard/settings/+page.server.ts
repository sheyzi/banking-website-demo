import { fail, redirect } from '@sveltejs/kit';
import { countries } from '#lib/data/countries';
import { usStates } from '#lib/data/us-states';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, locals: { safeGetSession, supabase } }) => {
		const { user } = await safeGetSession();

		if (!user) {
			redirect(303, '/login');
		}

		const data = await request.formData();

		const phone = String(data.get('phone') ?? '').trim();
		const addressLine1 = String(data.get('addressLine1') ?? '').trim();
		const addressLine2 = String(data.get('addressLine2') ?? '').trim();
		const city = String(data.get('city') ?? '').trim();
		const state = String(data.get('state') ?? '').trim();
		const zip = String(data.get('zip') ?? '').trim();
		const country = String(data.get('country') ?? '').trim();
		const dateOfBirthInput = String(data.get('dateOfBirth') ?? '').trim();

		if (!phone || !addressLine1 || !city || !state || !zip || !country) {
			return fail(400, { message: 'Complete every required contact field.' });
		}

		if (!/^\+\d{1,3}\s?[\d().\s-]{7,}$/.test(phone)) {
			return fail(400, {
				message: 'Enter a valid phone number with your country code.'
			});
		}

		if (!countries.includes(country as (typeof countries)[number])) {
			return fail(400, { message: 'Choose a valid country.' });
		}

		if (country === 'United States' && !usStates.includes(state as (typeof usStates)[number])) {
			return fail(400, { message: 'Choose a valid U.S. state.' });
		}

		if (country === 'United States' && !/^\d{5}$/.test(zip)) {
			return fail(400, { message: 'Enter a 5-digit ZIP code.' });
		}

		if (country !== 'United States' && zip.length < 3) {
			return fail(400, { message: 'Enter a valid postal code.' });
		}

		const { data: currentProfile, error: currentProfileError } = await supabase
			.from('profiles')
			.select('date_of_birth')
			.eq('id', user.id)
			.maybeSingle();

		if (currentProfileError) {
			return fail(500, { message: 'We could not load your profile. Try again.' });
		}

		let dateOfBirth = currentProfile?.date_of_birth ?? null;

		if (!dateOfBirth) {
			if (!dateOfBirthInput) {
				return fail(400, { message: 'Complete your date of birth to finish your profile.' });
			}

			const birthDate = new Date(`${dateOfBirthInput}T00:00:00`);
			const adultDate = new Date();
			adultDate.setFullYear(adultDate.getFullYear() - 18);

			if (Number.isNaN(birthDate.getTime()) || birthDate > adultDate) {
				return fail(400, { message: 'You must be at least 18 years old.' });
			}

			dateOfBirth = dateOfBirthInput;
		}

		const updates = {
			phone,
			address_line1: addressLine1,
			address_line2: addressLine2 || null,
			city,
			state,
			zip,
			country,
			updated_at: new Date().toISOString(),
			...(currentProfile?.date_of_birth ? {} : { date_of_birth: dateOfBirth })
		};

		const { error } = await supabase.from('profiles').update(updates).eq('id', user.id);

		if (error) {
			return fail(500, { message: 'We could not save your profile. Try again.' });
		}

		return { success: true };
	}
};
