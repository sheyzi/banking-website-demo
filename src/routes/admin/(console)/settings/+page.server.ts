import { error, fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/admin';
import {
	getDepositSettings,
	getEffectiveDepositRates,
	getLiveCryptoRates
} from '#lib/server/deposit-settings';
import { parseAmountToCents } from '#lib/utils/money';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	await requireAdmin(locals);

	const { settings, error: settingsError } = await getDepositSettings(locals.supabase);

	if (settingsError || !settings) {
		error(500, 'We could not load the deposit settings.');
	}

	const rates = await getEffectiveDepositRates(settings);

	return { settings, rates };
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
