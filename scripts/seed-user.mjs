import { createClient } from '@supabase/supabase-js';
import { buildLedgerRows } from './ledger-seed.mjs';
import { localEnv } from './local-env.mjs';

const env = localEnv();
const url = env.API_URL;
const serviceRoleKey = env.SERVICE_ROLE_KEY;
const anonKey = env.ANON_KEY;

if (!url || !serviceRoleKey || !anonKey) {
	console.error('Could not read the local Supabase URL or API keys.');
	process.exit(1);
}

const email = process.env.SEED_EMAIL ?? 'member@bmubank.com';
const password = process.env.SEED_PASSWORD ?? 'Password123!';

const metadata = {
	first_name: 'Jordan',
	last_name: 'Ellis',
	full_name: 'Jordan Ellis',
	username: 'jordan.ellis',
	phone: '+1 (916) 555-0123',
	zip: '95811',
	date_of_birth: '1990-06-15',
	address_line1: '1800 Riverfront Drive',
	address_line2: 'Suite 500',
	city: 'Sacramento',
	state: 'California',
	country: 'United States',
	account_type: 'Checking Account'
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
	console.log('Updated the existing seed member.');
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
	console.log('Created the seed member.');
}

if (!userId) {
	console.error('The seed member was not created.');
	process.exit(1);
}

const { error: profileError } = await supabase.from('profiles').upsert(
	{
		id: userId,
		...metadata
	},
	{ onConflict: 'id' }
);

if (profileError) {
	console.error(`Profile seed failed: ${profileError.message}`);
	process.exit(1);
}

const ledgerRows = buildLedgerRows(userId);
const { error: ledgerError } = await supabase
	.from('transactions')
	.upsert(ledgerRows, { onConflict: 'reference' });

if (ledgerError) {
	console.error(`Ledger seed failed: ${ledgerError.message}`);
	process.exit(1);
}

console.log(`Ledger history ready (${ledgerRows.length} transactions).`);

const pin = '123456';
const userClient = createClient(url, anonKey, {
	auth: {
		autoRefreshToken: false,
		persistSession: false
	}
});

const { error: signInError } = await userClient.auth.signInWithPassword({ email, password });

if (signInError) {
	console.error(`Could not sign in as the seed member: ${signInError.message}`);
	process.exit(1);
}

const { error: pinError } = await userClient.rpc('set_member_pin', { pin });

if (pinError) {
	console.error(`PIN seed failed: ${pinError.message}`);
	process.exit(1);
}

await userClient.auth.signOut();

console.log('');
console.log('Local BMU seed credentials');
console.log(`Email: ${email}`);
console.log(`Password: ${password}`);
console.log(`PIN: ${pin}`);
