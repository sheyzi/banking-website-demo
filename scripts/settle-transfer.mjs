import { createClient } from '@supabase/supabase-js';
import { localEnv } from './local-env.mjs';

const reference = process.argv[2];

if (!reference) {
	console.error('Usage: bun run settle:transfer <reference>');
	process.exit(1);
}

const env = localEnv();

if (!env.API_URL || !env.SERVICE_ROLE_KEY) {
	console.error('Could not read the local Supabase URL or service role key.');
	process.exit(1);
}

const supabase = createClient(env.API_URL, env.SERVICE_ROLE_KEY, {
	auth: {
		autoRefreshToken: false,
		persistSession: false
	}
});

const { data, error } = await supabase.rpc('settle_transfer', { p_reference: reference });

if (error) {
	console.error(error.message);
	process.exit(1);
}

const transfer = Array.isArray(data) ? data[0] : data;

if (!transfer) {
	console.error('The transfer was settled but no row was returned.');
	process.exit(1);
}

console.log(
	`Settled ${transfer.reference}: $${(Math.abs(transfer.amount_cents) / 100).toFixed(2)} is now completed.`
);
