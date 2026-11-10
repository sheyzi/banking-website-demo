import { randomUUID } from 'node:crypto';
import { error, fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/admin';
import {
	DEPOSIT_QR_BUCKET,
	DEPOSIT_QR_MAX_BYTES,
	DEPOSIT_QR_TYPES,
	resolveDepositQr
} from '#lib/server/deposit-qr';
import {
	getDepositSettings,
	getEffectiveDepositRates,
	getLiveCryptoRates
} from '#lib/server/deposit-settings';
import type { DepositSettings } from '#lib/types';
import { parseAmountToCents } from '#lib/utils/money';
import type { Actions, PageServerLoad } from './$types';

function qrPathFor(settings: DepositSettings, kind: 'usdt' | 'bitcoin') {
	return kind === 'usdt' ? settings.usdt_qr_path : settings.bitcoin_qr_path;
}

export const load: PageServerLoad = async ({ locals }) => {
	await requireAdmin(locals);

	const { settings, error: settingsError } = await getDepositSettings(locals.supabase);

	if (settingsError || !settings) {
		error(500, 'We could not load the deposit settings.');
	}

	const [rates, usdtQr, bitcoinQr] = await Promise.all([
		getEffectiveDepositRates(settings),
		resolveDepositQr(locals.supabase, settings.usdt_address, settings.usdt_qr_path),
		resolveDepositQr(locals.supabase, settings.bitcoin_address, settings.bitcoin_qr_path)
	]);

	return { settings, rates, qr: { usdt: usdtQr, bitcoin: bitcoinQr } };
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		await requireAdmin(locals);

		const form = await request.formData();
		const usdtRateCents = parseAmountToCents(String(form.get('usdtRate') ?? ''));
		const bitcoinRateCents = parseAmountToCents(String(form.get('bitcoinRate') ?? ''));

		if (!usdtRateCents || !bitcoinRateCents) {
			return fail(400, { message: 'Enter valid fallback rates for both wallets.' });
		}

		const { error: saveError } = await locals.supabase.rpc('admin_update_deposit_settings', {
			p_bank_name: String(form.get('bankName') ?? ''),
			p_account_holder: String(form.get('accountHolder') ?? ''),
			p_routing_number: String(form.get('routingNumber') ?? ''),
			p_account_number: String(form.get('accountNumber') ?? ''),
			p_bank_instructions: String(form.get('bankInstructions') ?? ''),
			p_usdt_address: String(form.get('usdtAddress') ?? ''),
			p_usdt_network: String(form.get('usdtNetwork') ?? ''),
			p_usdt_rate_cents: usdtRateCents,
			p_bitcoin_address: String(form.get('bitcoinAddress') ?? ''),
			p_bitcoin_network: String(form.get('bitcoinNetwork') ?? ''),
			p_bitcoin_rate_cents: bitcoinRateCents,
			p_use_live_rates: form.get('useLiveRates') === 'on'
		});

		if (saveError) {
			const message = saveError.message.includes('routing number')
				? 'Enter a valid 9-digit routing number.'
				: saveError.message.includes('shared account number')
					? 'Enter a valid shared account number or leave it blank.'
					: saveError.message.includes('rate')
						? 'Enter valid fallback rates for both wallets.'
						: saveError.message.includes('wallet address') ||
							  saveError.message.includes('network label')
							? 'Enter a wallet address and network label for both wallets.'
							: saveError.message.includes('instructions')
								? 'Enter transfer instructions for bank deposits.'
								: 'We could not save the deposit settings. Check the fields and try again.';

			return fail(400, { message });
		}

		return { success: true, message: 'Deposit settings saved. Member deposit pages update now.' };
	},

	uploadQr: async ({ request, locals }) => {
		await requireAdmin(locals);

		const form = await request.formData();
		const kind = String(form.get('kind') ?? '').trim();
		const file = form.get('qr');

		if (kind !== 'usdt' && kind !== 'bitcoin') {
			return fail(400, { message: 'Choose a valid wallet.' });
		}

		if (!(file instanceof File) || file.size === 0) {
			return fail(400, { message: 'Choose a QR code image to upload.' });
		}

		if (!(DEPOSIT_QR_TYPES as readonly string[]).includes(file.type)) {
			return fail(400, { message: 'Upload a PNG, JPG, or WebP image.' });
		}

		if (file.size > DEPOSIT_QR_MAX_BYTES) {
			return fail(400, { message: 'The QR code image must be 2 MB or smaller.' });
		}

		const { settings, error: settingsError } = await getDepositSettings(locals.supabase);

		if (settingsError || !settings) {
			return fail(500, { message: 'We could not load the deposit settings.' });
		}

		const extension =
			file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
		const path = `${kind}/${randomUUID()}.${extension}`;

		const { error: uploadError } = await locals.supabase.storage
			.from(DEPOSIT_QR_BUCKET)
			.upload(path, file, {
				contentType: file.type,
				cacheControl: '3600',
				upsert: false
			});

		if (uploadError) {
			return fail(500, { message: 'We could not upload the QR code image. Try again.' });
		}

		const { error: saveError } = await locals.supabase.rpc('admin_set_deposit_qr', {
			p_kind: kind,
			p_path: path
		});

		if (saveError) {
			await locals.supabase.storage.from(DEPOSIT_QR_BUCKET).remove([path]);
			return fail(500, { message: 'We could not save the QR code image. Try again.' });
		}

		const previousPath = qrPathFor(settings, kind);

		if (previousPath) {
			await locals.supabase.storage.from(DEPOSIT_QR_BUCKET).remove([previousPath]);
		}

		return {
			success: true,
			message: `Custom ${kind === 'usdt' ? 'USDT' : 'Bitcoin'} QR code saved.`
		};
	},

	removeQr: async ({ request, locals }) => {
		await requireAdmin(locals);

		const form = await request.formData();
		const kind = String(form.get('kind') ?? '').trim();

		if (kind !== 'usdt' && kind !== 'bitcoin') {
			return fail(400, { message: 'Choose a valid wallet.' });
		}

		const { settings, error: settingsError } = await getDepositSettings(locals.supabase);

		if (settingsError || !settings) {
			return fail(500, { message: 'We could not load the deposit settings.' });
		}

		const previousPath = qrPathFor(settings, kind);

		const { error: saveError } = await locals.supabase.rpc('admin_set_deposit_qr', {
			p_kind: kind,
			p_path: null
		});

		if (saveError) {
			return fail(500, { message: 'We could not remove the custom QR code. Try again.' });
		}

		if (previousPath) {
			await locals.supabase.storage.from(DEPOSIT_QR_BUCKET).remove([previousPath]);
		}

		return {
			success: true,
			message: `Custom ${kind === 'usdt' ? 'USDT' : 'Bitcoin'} QR code removed. The QR code is generated from the wallet address again.`
		};
	},

	refreshRates: async ({ locals }) => {
		await requireAdmin(locals);

		const rates = await getLiveCryptoRates(true);

		if (!rates) {
			return fail(503, {
				message: 'Live rates are unavailable right now. The saved fallback rates remain active.'
			});
		}

		return { success: true, message: 'Live rates refreshed.' };
	}
};
