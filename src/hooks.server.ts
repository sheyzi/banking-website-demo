import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';
import { createServerClient } from '@supabase/ssr';
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		cookies: {
			getAll: () => event.cookies.getAll(),
			setAll: (cookiesToSet) => {
				cookiesToSet.forEach(({ name, value, options }) => {
					const remember = event.locals.rememberSession ?? true;
					event.cookies.set(name, value, {
						...options,
						path: '/',
						...(remember
							? { maxAge: options.maxAge ?? 60 * 60 * 24 * 30 }
							: { maxAge: undefined, expires: undefined })
					});
				});
			}
		}
	});

	event.locals.safeGetSession = async () => {
		try {
			const {
				data: { session },
				error: sessionError
			} = await event.locals.supabase.auth.getSession();

			if (sessionError || !session) {
				return { session: null, user: null };
			}

			const {
				data: { user },
				error: userError
			} = await event.locals.supabase.auth.getUser();

			if (userError || !user) {
				return { session: null, user: null };
			}

			return { session, user };
		} catch {
			return { session: null, user: null };
		}
	};

	return resolve(event, {
		filterSerializedResponseHeaders: (name) =>
			name === 'content-range' || name === 'x-supabase-api-version'
	});
};
