import { execSync } from 'node:child_process';

export function localEnv() {
	const output = execSync('supabase status -o env', { encoding: 'utf8' });
	const values = {};

	for (const line of output.split('\n')) {
		const separator = line.indexOf('=');
		if (separator === -1) continue;

		const key = line.slice(0, separator).trim();
		const value = line
			.slice(separator + 1)
			.trim()
			.replace(/^"(.*)"$/, '$1');

		values[key] = value;
	}

	return values;
}
