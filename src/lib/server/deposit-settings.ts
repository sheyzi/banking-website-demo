import type { SupabaseClient } from '@supabase/supabase-js';
import type { DepositSettings, EffectiveDepositRates } from '#lib/types';

export const fallbackDepositSettings: DepositSettings = {
	id: 1,
	bank_name: 'BMU Bank',
	account_holder: null,
	routing_number: '121000002',
	account_number: null,
	bank_instructions: 'Use your BMU account number as the memo so we can match the transfer.',
	usdt_address: 'TQ7mK2vN9pR4sX8cD3fG6hJ1kL5nP0qS2t',
	usdt_network: 'TRC20',
	usdt_rate_cents: 100,
	bitcoin_address: 'bc1q7x9k2m4n8p3r5t6v0w2y4z6a8c0e2g4h6j8k7l',
	bitcoin_network: 'Bitcoin',
	bitcoin_rate_cents: 10000000,
	usdt_qr_path: null,
	bitcoin_qr_path: null,
	use_live_rates: true,
	updated_at: new Date(0).toISOString(),
	updated_by: null
};

const liveRateUrl =
	'https://api.coingecko.com/api/v3/simple/price?ids=tether,bitcoin&vs_currencies=usd';
const liveRateCacheMs = 60_000;

interface LiveCryptoRates {
	usdtCents: number;
	bitcoinCents: number;
	fetchedAt: string;
}

let liveRateCache: { cachedAt: number; rates: LiveCryptoRates | null } | null = null;

export async function getDepositSettings(supabase: SupabaseClient) {
	const { data, error: settingsError } = await supabase
		.from('deposit_settings')
		.select('*')
		.eq('id', 1)
		.maybeSingle();

	if (settingsError) {
		return { settings: null, error: settingsError };
	}

	return {
		settings: (data as DepositSettings | null) ?? fallbackDepositSettings,
		error: null
	};
}

export async function getLiveCryptoRates(force = false) {
	const now = Date.now();

	if (!force && liveRateCache && now - liveRateCache.cachedAt < liveRateCacheMs) {
		return liveRateCache.rates;
	}

	try {
		const response = await fetch(liveRateUrl, {
			headers: {
				accept: 'application/json',
				'user-agent': 'BMU-Bank/1.0'
			},
			signal: AbortSignal.timeout(5000)
		});

		if (!response.ok) {
			throw new Error(`Rate provider responded with ${response.status}`);
		}

		const payload = (await response.json()) as {
			tether?: { usd?: number };
			bitcoin?: { usd?: number };
		};

		const usdt = payload.tether?.usd;
		const bitcoin = payload.bitcoin?.usd;

		if (
			typeof usdt !== 'number' ||
			typeof bitcoin !== 'number' ||
			!Number.isFinite(usdt) ||
			!Number.isFinite(bitcoin) ||
			usdt <= 0 ||
			bitcoin <= 0
		) {
			throw new Error('Rate provider returned invalid values');
		}

		const rates: LiveCryptoRates = {
			usdtCents: Math.max(1, Math.round(usdt * 100)),
			bitcoinCents: Math.max(1, Math.round(bitcoin * 100)),
			fetchedAt: new Date().toISOString()
		};

		liveRateCache = { cachedAt: now, rates };
		return rates;
	} catch {
		liveRateCache = { cachedAt: now, rates: null };
		return null;
	}
}

export async function getEffectiveDepositRates(
	settings: DepositSettings,
	forceLiveRate = false
): Promise<EffectiveDepositRates> {
	const fixedRates = {
		usdt: {
			rateCents: settings.usdt_rate_cents,
			source: 'fixed' as const,
			updatedAt: null,
			liveAvailable: false
		},
		bitcoin: {
			rateCents: settings.bitcoin_rate_cents,
			source: 'fixed' as const,
			updatedAt: null,
			liveAvailable: false
		}
	};

	if (!settings.use_live_rates) {
		return {
			...fixedRates,
			liveRequested: false,
			liveAvailable: false
		};
	}

	const liveRates = await getLiveCryptoRates(forceLiveRate);

	if (!liveRates) {
		return {
			...fixedRates,
			liveRequested: true,
			liveAvailable: false
		};
	}

	return {
		usdt: {
			rateCents: liveRates.usdtCents,
			source: 'live',
			updatedAt: liveRates.fetchedAt,
			liveAvailable: true
		},
		bitcoin: {
			rateCents: liveRates.bitcoinCents,
			source: 'live',
			updatedAt: liveRates.fetchedAt,
			liveAvailable: true
		},
		liveRequested: true,
		liveAvailable: true
	};
}
