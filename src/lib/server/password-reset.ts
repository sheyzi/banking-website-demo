import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';
import { createClient } from '@supabase/supabase-js';

export async function sendMemberPasswordReset(email: string, redirectTo: string) {
	const client = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		auth: {
			flowType: 'implicit',
			autoRefreshToken: false,
			persistSession: false,
			detectSessionInUrl: false
		}
	});

	const { error } = await client.auth.resetPasswordForEmail(email, {
		redirectTo
	});

	return error;
}
