import { error, redirect } from '@sveltejs/kit';
import { getKycSummary } from '#lib/server/kyc';
import { pinCookieName, verifyPinCookie } from '#lib/server/pin';
import type { Profile } from '#lib/types';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ parent, cookies, locals: { supabase } }) => {
	const { user } = await parent();

	if (!user) {
		redirect(303, '/login');
	}

	const [profileResult, kycResult] = await Promise.all([
		supabase
			.from('profiles')
			.select(
				'id, first_name, last_name, full_name, username, phone, zip, account_type, account_number, role, date_of_birth, address_line1, address_line2, city, state, country, created_at, updated_at'
			)
			.eq('id', user.id)
			.maybeSingle(),
		getKycSummary(supabase, user.id)
	]);

	if (profileResult.error) {
		error(500, 'We could not load your profile.');
	}

	if ((profileResult.data as Profile | null)?.role === 'admin') {
		redirect(303, '/admin');
	}

	const { data: hasPin, error: pinCheckError } = await supabase.rpc('has_member_pin');

	if (pinCheckError) {
		error(500, 'We could not check your account security settings.');
	}

	if (!hasPin) {
		redirect(303, '/account/setup-pin');
	}

	if (!verifyPinCookie(cookies.get(pinCookieName), user.id)) {
		redirect(303, '/account/verify-pin');
	}

	if (kycResult.error) {
		error(500, 'We could not load your identity verification status.');
	}

	return {
		profile: (profileResult.data as Profile | null) ?? null,
		kyc: kycResult.kyc
	};
};
