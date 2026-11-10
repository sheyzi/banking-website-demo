import { fail, redirect } from '@sveltejs/kit';
import { countries } from '#lib/data/countries';
import { usStates } from '#lib/data/us-states';
import { createPinCookie, pinCookieName, pinCookieOptions } from '#lib/server/pin';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent }) => {
	const { user } = await parent();

	if (user) {
		redirect(303, '/dashboard');
	}

	return {};
};

export const actions: Actions = {
	default: async ({ request, locals: { supabase }, cookies }) => {
		const data = await request.formData();

		const firstName = String(data.get('firstName') ?? '').trim();
		const lastName = String(data.get('lastName') ?? '').trim();
		const dateOfBirth = String(data.get('dateOfBirth') ?? '').trim();
		const username = String(data.get('username') ?? '').trim();
		const email = String(data.get('email') ?? '').trim();
		const phoneCode = String(data.get('phoneCode') ?? '+1').trim();
		const phoneNumber = String(data.get('phone') ?? '').trim();
		const phone = `${phoneCode} ${phoneNumber}`.trim();
		const addressLine1 = String(data.get('addressLine1') ?? '').trim();
		const addressLine2 = String(data.get('addressLine2') ?? '').trim();
		const city = String(data.get('city') ?? '').trim();
		const state = String(data.get('state') ?? '').trim();
		const zip = String(data.get('zip') ?? '').trim();
		const country = String(data.get('country') ?? '').trim();
		const accountType = String(data.get('accountType') ?? '').trim();
		const password = String(data.get('password') ?? '');
		const confirmPassword = String(data.get('confirmPassword') ?? '');
		const pin = String(data.get('pin') ?? '').trim();
		const pinConfirm = String(data.get('pinConfirm') ?? '').trim();
		const terms = data.get('terms') === 'on';

		if (
			!firstName ||
			!lastName ||
			!dateOfBirth ||
			!username ||
			!email ||
			!phoneNumber ||
			!addressLine1 ||
			!city ||
			!state ||
			!zip ||
			!country ||
			!accountType ||
			!password ||
			!confirmPassword ||
			!pin ||
			!pinConfirm
		) {
			return fail(400, { message: 'Complete every required field and try again.' });
		}

		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			return fail(400, { message: 'Enter a valid email address.' });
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

		const birthDate = new Date(`${dateOfBirth}T00:00:00`);
		const adultDate = new Date();
		adultDate.setFullYear(adultDate.getFullYear() - 18);

		if (Number.isNaN(birthDate.getTime()) || birthDate > adultDate) {
			return fail(400, { message: 'You must be at least 18 years old.' });
		}

		if (!/^\+\d{1,3}\s?[\d().\s-]{7,}$/.test(phone)) {
			return fail(400, { message: 'Enter a valid phone number.' });
		}

		if (
			![
				'Checking Account',
				'Savings Account',
				'Fixed Deposit Account',
				'Current Account',
				'Business Account',
				'Investment Account'
			].includes(accountType)
		) {
			return fail(400, { message: 'Choose a valid account type.' });
		}

		if (password.length < 8) {
			return fail(400, { message: 'Use a password with at least 8 characters.' });
		}

		if (password !== confirmPassword) {
			return fail(400, { message: 'The passwords do not match.' });
		}

		if (!/^\d{6}$/.test(pin)) {
			return fail(400, { message: 'Create a 6-digit PIN.' });
		}

		if (pin !== pinConfirm) {
			return fail(400, { message: 'The PINs do not match.' });
		}

		if (!terms) {
			return fail(400, { message: 'Agree to the Terms and Privacy Policy to continue.' });
		}

		const { data: signUpData, error } = await supabase.auth.signUp({
			email,
			password,
			options: {
				data: {
					first_name: firstName,
					last_name: lastName,
					full_name: `${firstName} ${lastName}`,
					username,
					phone,
					zip,
					date_of_birth: dateOfBirth,
					address_line1: addressLine1,
					address_line2: addressLine2 || null,
					city,
					state,
					country,
					account_type: accountType
				}
			}
		});

		if (error) {
			const message = error.message.toLowerCase().includes('already registered')
				? 'An account with that email already exists. Try signing in instead.'
				: error.message;

			return fail(400, { message });
		}

		if (!signUpData.session || !signUpData.user) {
			return fail(400, {
				message: 'Check your email to confirm your account, then sign in.'
			});
		}

		const { error: pinError } = await supabase.rpc('set_member_pin', { pin });

		if (pinError) {
			return fail(500, {
				message: 'Your account was created, but we could not save your PIN. Contact support.'
			});
		}

		cookies.set(pinCookieName, createPinCookie(signUpData.user.id), pinCookieOptions);

		redirect(303, '/dashboard?welcome=register');
	}
};
