import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: {
		public: true,
		description: 'The public URL of the Supabase project.',
		schema: (value) => {
			if (!value) throw new Error('PUBLIC_SUPABASE_URL is required.');
			return value;
		}
	},
	PUBLIC_SUPABASE_ANON_KEY: {
		public: true,
		description: 'The public anonymous key for the Supabase project.',
		schema: (value) => {
			if (!value) throw new Error('PUBLIC_SUPABASE_ANON_KEY is required.');
			return value;
		}
	},
	PIN_COOKIE_SECRET: {
		public: false,
		description: 'Secret used to sign the PIN verification cookie.',
		schema: (value) => {
			if (!value) throw new Error('PIN_COOKIE_SECRET is required.');
			return value;
		}
	}
});
