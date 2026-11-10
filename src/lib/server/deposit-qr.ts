import type { SupabaseClient } from '@supabase/supabase-js';
import QRCode from 'qrcode';

export const DEPOSIT_QR_BUCKET = 'deposit-qr';
export const DEPOSIT_QR_MAX_BYTES = 2 * 1024 * 1024;
export const DEPOSIT_QR_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;

const qrCache = new Map<string, string>();

export async function generateDepositQr(address: string) {
	const cached = qrCache.get(address);

	if (cached !== undefined) return cached;

	try {
		const qr = await QRCode.toDataURL(address, {
			errorCorrectionLevel: 'M',
			margin: 1,
			width: 240,
			color: { dark: '#0b1f3a', light: '#fffaf0' }
		});

		qrCache.set(address, qr);
		return qr;
	} catch {
		qrCache.set(address, '');
		return '';
	}
}

export function depositQrPublicUrl(supabase: SupabaseClient, path: string) {
	return supabase.storage.from(DEPOSIT_QR_BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function resolveDepositQr(
	supabase: SupabaseClient,
	address: string,
	customPath: string | null
) {
	if (customPath) {
		return depositQrPublicUrl(supabase, customPath);
	}

	return generateDepositQr(address);
}
