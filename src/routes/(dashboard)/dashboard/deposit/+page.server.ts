import { error, fail, redirect } from '@sveltejs/kit';
import QRCode from 'qrcode';
import { depositLimits } from '#lib/data/deposit';
import { getDepositSettings, getEffectiveDepositRates } from '#lib/server/deposit-settings';
import { getAccountSummary } from '#lib/server/ledger';
import type { Actions, PageServerLoad } from './$types';
import type { LedgerTransaction } from '#lib/types';
import { parseAmountToCents } from '#lib/utils/money';

const qrCache = new Map<string, string>();

async function getWalletQr(address: string) {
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

export const load: PageServerLoad = async ({ parent, locals: { supabase } }) => {
	const { user, profile } = await parent();

	if (!user) {
		redirect(303, '/login');
	}

	const [summaryResult, depositsResult, settingsResult] = await Promise.all([
		getAccountSummary(supabase),
		supabase
			.from('transactions')
			.select(
				'id, reference, type, status, method, network, description, category, amount_cents, proof_name, metadata, review_note, reviewed_by, created_at, settled_at'
			)
			.eq('user_id', user.id)
			.eq('type', 'deposit')
			.not('method', 'is', null)
			.order('created_at', { ascending: false })
			.limit(5),
		getDepositSettings(supabase)
	]);

	if (
		summaryResult.error ||
		depositsResult.error ||
		settingsResult.error ||
		!settingsResult.settings
	) {
		error(500, 'We could not load your deposit details.');
	}

	const settings = settingsResult.settings;
	const [rates, usdtQr, bitcoinQr] = await Promise.all([
		getEffectiveDepositRates(settings),
		getWalletQr(settings.usdt_address),
		getWalletQr(settings.bitcoin_address)
	]);

	const summary = summaryResult.summary;
	const accountNumber = settings.account_number || profile?.account_number || '';

	return {
		summary,
		remainingCents: Math.max(0, depositLimits.dailyCents - summary.daily_deposit_cents),
		recentDeposits: (depositsResult.data ?? []) as LedgerTransaction[],
		bank: {
			bankName: settings.bank_name,
			accountHolder: settings.account_holder || profile?.full_name || 'BMU member',
			routingNumber: settings.routing_number,
			accountNumber,
			memo: profile?.account_number || accountNumber,
			instructions: settings.bank_instructions
		},
		wallets: {
			usdt: {
				id: 'usdt' as const,
				asset: 'USDT',
				network: settings.usdt_network,
				address: settings.usdt_address,
				qr: usdtQr,
				rateCents: rates.usdt.rateCents,
				rateSource: rates.usdt.source,
				rateUpdatedAt: rates.usdt.updatedAt
			},
			bitcoin: {
				id: 'bitcoin' as const,
				asset: 'BTC',
				network: settings.bitcoin_network,
				address: settings.bitcoin_address,
				qr: bitcoinQr,
				rateCents: rates.bitcoin.rateCents,
				rateSource: rates.bitcoin.source,
				rateUpdatedAt: rates.bitcoin.updatedAt
			}
		}
	};
};

function friendlyError(message: string) {
	if (message.includes('Deposit amount must be between')) {
		return 'Enter an amount between $10.00 and $10,000.00.';
	}

	if (message.includes('daily deposit limit')) {
		return 'This deposit would exceed your $25,000.00 daily deposit limit. Pending deposits count toward the limit.';
	}

	if (message.includes('Upload a payment proof')) {
		return 'Upload a payment proof before submitting.';
	}

	if (message.includes('Invalid payment proof')) {
		return 'Your payment proof could not be verified. Upload it again.';
	}

	if (
		message.includes('Choose a valid deposit method') ||
		message.includes('Choose a valid network')
	) {
		return 'Choose a valid deposit method and network.';
	}

	if (message.includes('Not authenticated')) {
		return 'Your session expired. Sign in again.';
	}

	return 'We could not submit your deposit. Try again.';
}

export const actions: Actions = {
	default: async ({ request, locals: { safeGetSession, supabase } }) => {
		const { user } = await safeGetSession();

		if (!user) {
			redirect(303, '/login');
		}

		const form = await request.formData();
		const amountCents = parseAmountToCents(String(form.get('amount') ?? ''));
		const method = String(form.get('method') ?? '').trim();
		const network = String(form.get('network') ?? '').trim();
		const proofPath = String(form.get('proofPath') ?? '').trim();
		const proofName = String(form.get('proofName') ?? '').trim();
		const confirmed = form.get('confirmed') === 'on';

		if (!amountCents) {
			return fail(400, { message: 'Enter a valid deposit amount.' });
		}

		if (!confirmed) {
			return fail(400, { message: 'Confirm that you have sent the payment.' });
		}

		if (method !== 'bank_transfer' && method !== 'usdt' && method !== 'bitcoin') {
			return fail(400, { message: 'Choose a valid deposit method.' });
		}

		if (!proofPath || !proofName) {
			return fail(400, { message: 'Upload a payment proof before submitting.' });
		}

		let cryptoAmount: number | null = null;
		let cryptoRateCents: number | null = null;
		let normalizedNetwork: string | null = null;

		if (method === 'usdt' || method === 'bitcoin') {
			const { settings, error: settingsError } = await getDepositSettings(supabase);

			if (settingsError || !settings) {
				return fail(500, { message: 'We could not load the deposit rates. Try again.' });
			}

			const rates = await getEffectiveDepositRates(settings);

			if (method === 'usdt') {
				normalizedNetwork = 'trc20';
				cryptoRateCents = rates.usdt.rateCents;
			} else {
				normalizedNetwork = 'bitcoin';
				cryptoRateCents = rates.bitcoin.rateCents;
			}

			cryptoAmount = Math.round((amountCents / cryptoRateCents) * 1e8) / 1e8;
		} else if (network) {
			return fail(400, { message: 'Choose a valid deposit method and network.' });
		}

		const { data, error: rpcError } = await supabase.rpc('create_deposit', {
			p_amount_cents: amountCents,
			p_method: method,
			p_network: normalizedNetwork,
			p_proof_path: proofPath,
			p_proof_name: proofName,
			p_crypto_amount: cryptoAmount,
			p_crypto_rate_cents: cryptoRateCents
		});

		if (rpcError) {
			return fail(400, { message: friendlyError(rpcError.message) });
		}

		const deposit = (Array.isArray(data) ? data[0] : data) as LedgerTransaction;

		return { success: true, deposit };
	}
};
