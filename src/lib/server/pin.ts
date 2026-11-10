import { dev } from '$app/env';
import { PIN_COOKIE_SECRET } from '$app/env/private';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const pinCookieName = 'bmu_pin_verified';

export const pinCookieOptions = {
	path: '/',
	httpOnly: true,
	sameSite: 'lax' as const,
	secure: !dev
};

const pinCookieTtl = 1000 * 60 * 60 * 8;

function sign(payload: string) {
	return createHmac('sha256', PIN_COOKIE_SECRET).update(payload).digest('hex');
}

export function createPinCookie(userId: string) {
	const expiresAt = Date.now() + pinCookieTtl;
	const payload = `${userId}.${expiresAt}`;

	return `${payload}.${sign(payload)}`;
}

export function verifyPinCookie(value: string | undefined, userId: string) {
	if (!value) return false;

	const [id, expires, signature] = value.split('.');

	if (!id || !expires || !signature || id !== userId) return false;

	const expiresAt = Number(expires);

	if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;

	const expected = sign(`${id}.${expires}`);

	if (signature.length !== expected.length) return false;

	return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
