import { createClient } from '@supabase/supabase-js';
import { localEnv } from './local-env.mjs';

const env =
	process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
		? {
				API_URL: process.env.SUPABASE_URL,
				SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY
			}
		: localEnv();
const url = env.API_URL;
const serviceRoleKey = env.SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
	console.error(
		'Could not read the Supabase URL or service role key. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for a hosted project.'
	);
	process.exit(1);
}

const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@bmubank.com';
const password = process.env.SEED_ADMIN_PASSWORD ?? 'Admin123!';

const metadata = {
	first_name: 'BMU',
	last_name: 'Admin',
	full_name: 'BMU Admin',
	username: 'bmu.admin',
	account_type: 'Admin'
};

const supabase = createClient(url, serviceRoleKey, {
	auth: {
		autoRefreshToken: false,
		persistSession: false
	}
});

const { data: users, error: listError } = await supabase.auth.admin.listUsers({
	page: 1,
	perPage: 1000
});

if (listError) {
	console.error(listError.message);
	process.exit(1);
}

const existing = users.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
let userId;

if (existing) {
	const { data, error } = await supabase.auth.admin.updateUserById(existing.id, {
		password,
		email_confirm: true,
		user_metadata: metadata
	});

	if (error) {
		console.error(error.message);
		process.exit(1);
	}

	userId = data.user.id;
	console.log('Updated the existing admin.');
} else {
	const { data, error } = await supabase.auth.admin.createUser({
		email,
		password,
		email_confirm: true,
		user_metadata: metadata
	});

	if (error) {
		console.error(error.message);
		process.exit(1);
	}

	userId = data.user.id;
	console.log('Created the admin.');
}

if (!userId) {
	console.error('The admin account was not created.');
	process.exit(1);
}

const { error: profileError } = await supabase.from('profiles').upsert(
	{
		id: userId,
		...metadata,
		role: 'admin'
	},
	{ onConflict: 'id' }
);

if (profileError) {
	console.error(`Admin profile seed failed: ${profileError.message}`);
	process.exit(1);
}

console.log('');
console.log('BMU admin credentials');
console.log(`Email: ${email}`);
console.log(`Password: ${password}`);
