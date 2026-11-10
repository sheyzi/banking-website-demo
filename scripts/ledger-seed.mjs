const TARGET_BALANCE_CENTS = 2486042;

function daysAgo(now, days) {
	const date = new Date(now);
	date.setUTCDate(date.getUTCDate() - days);
	date.setUTCHours(15, 30, 0, 0);
	return date.toISOString();
}

export function buildLedgerRows(userId, now = new Date()) {
	const makeRow = ({ reference, type = 'payment', days, amount, description, category }) => {
		const timestamp = daysAgo(now, days);

		return {
			user_id: userId,
			reference,
			type,
			status: 'completed',
			method: null,
			network: null,
			description,
			category,
			amount_cents: amount,
			proof_path: null,
			proof_name: null,
			metadata: { seeded: true },
			created_at: timestamp,
			settled_at: timestamp
		};
	};

	const rows = [
		makeRow({
			reference: 'SEED-SAL-01',
			type: 'deposit',
			days: 5,
			amount: 325000,
			description: 'Salary deposit',
			category: 'Income'
		}),
		makeRow({
			reference: 'SEED-SAL-02',
			type: 'deposit',
			days: 20,
			amount: 325000,
			description: 'Salary deposit',
			category: 'Income'
		}),
		makeRow({
			reference: 'SEED-SAL-03',
			type: 'deposit',
			days: 35,
			amount: 325000,
			description: 'Salary deposit',
			category: 'Income'
		}),
		makeRow({
			reference: 'SEED-SAL-04',
			type: 'deposit',
			days: 50,
			amount: 325000,
			description: 'Salary deposit',
			category: 'Income'
		}),
		makeRow({
			reference: 'SEED-SAL-05',
			type: 'deposit',
			days: 65,
			amount: 325000,
			description: 'Salary deposit',
			category: 'Income'
		}),
		makeRow({
			reference: 'SEED-SAL-06',
			type: 'deposit',
			days: 80,
			amount: 325000,
			description: 'Salary deposit',
			category: 'Income'
		}),
		makeRow({
			reference: 'SEED-SAV-IN',
			type: 'transfer',
			days: 3,
			amount: 100000,
			description: 'Transfer from savings',
			category: 'Savings'
		}),
		makeRow({
			reference: 'SEED-RENT-01',
			days: 12,
			amount: -165000,
			description: 'Monthly rent',
			category: 'Housing'
		}),
		makeRow({
			reference: 'SEED-RENT-02',
			days: 42,
			amount: -165000,
			description: 'Monthly rent',
			category: 'Housing'
		}),
		makeRow({
			reference: 'SEED-RENT-03',
			days: 72,
			amount: -165000,
			description: 'Monthly rent',
			category: 'Housing'
		}),
		makeRow({
			reference: 'SEED-UTIL-01',
			days: 9,
			amount: -12842,
			description: 'Pacific Gas & Electric',
			category: 'Utilities'
		}),
		makeRow({
			reference: 'SEED-UTIL-02',
			days: 39,
			amount: -11045,
			description: 'Pacific Gas & Electric',
			category: 'Utilities'
		}),
		makeRow({
			reference: 'SEED-UTIL-03',
			days: 69,
			amount: -9645,
			description: 'Pacific Gas & Electric',
			category: 'Utilities'
		}),
		makeRow({
			reference: 'SEED-PHONE-01',
			days: 28,
			amount: -8500,
			description: 'Verizon Wireless',
			category: 'Utilities'
		}),
		makeRow({
			reference: 'SEED-GROC-01',
			days: 4,
			amount: -8642,
			description: 'Whole Foods Market',
			category: 'Groceries'
		}),
		makeRow({
			reference: 'SEED-GROC-02',
			days: 18,
			amount: -21234,
			description: "Trader Joe's",
			category: 'Groceries'
		}),
		makeRow({
			reference: 'SEED-GROC-03',
			days: 36,
			amount: -19876,
			description: 'Safeway',
			category: 'Groceries'
		}),
		makeRow({
			reference: 'SEED-GROC-04',
			days: 54,
			amount: -16540,
			description: 'Whole Foods Market',
			category: 'Groceries'
		}),
		makeRow({
			reference: 'SEED-GROC-05',
			days: 72,
			amount: -18725,
			description: 'Sprouts Market',
			category: 'Groceries'
		}),
		makeRow({
			reference: 'SEED-GROC-06',
			days: 86,
			amount: -15680,
			description: 'Safeway',
			category: 'Groceries'
		}),
		makeRow({
			reference: 'SEED-TRAN-01',
			days: 7,
			amount: -5218,
			description: 'Shell',
			category: 'Transport'
		}),
		makeRow({
			reference: 'SEED-TRAN-02',
			days: 22,
			amount: -4830,
			description: 'Chevron',
			category: 'Transport'
		}),
		makeRow({
			reference: 'SEED-TRAN-03',
			days: 52,
			amount: -6012,
			description: 'Shell',
			category: 'Transport'
		}),
		makeRow({
			reference: 'SEED-TRAN-04',
			days: 82,
			amount: -5540,
			description: 'Chevron',
			category: 'Transport'
		}),
		makeRow({
			reference: 'SEED-SAV-OUT-01',
			type: 'transfer',
			days: 8,
			amount: -50000,
			description: 'Transfer to savings',
			category: 'Savings'
		}),
		makeRow({
			reference: 'SEED-SAV-OUT-02',
			type: 'transfer',
			days: 38,
			amount: -50000,
			description: 'Transfer to savings',
			category: 'Savings'
		}),
		makeRow({
			reference: 'SEED-SAV-OUT-03',
			type: 'transfer',
			days: 68,
			amount: -50000,
			description: 'Transfer to savings',
			category: 'Savings'
		}),
		makeRow({
			reference: 'SEED-DINE-01',
			days: 2,
			amount: -1450,
			description: 'Blue Bottle Coffee',
			category: 'Dining'
		}),
		makeRow({
			reference: 'SEED-DINE-02',
			days: 11,
			amount: -6480,
			description: 'The Porch',
			category: 'Dining'
		}),
		makeRow({
			reference: 'SEED-DINE-03',
			days: 26,
			amount: -7825,
			description: 'Camden Spit & Larder',
			category: 'Dining'
		}),
		makeRow({
			reference: 'SEED-DINE-04',
			days: 47,
			amount: -4220,
			description: 'Temple Coffee',
			category: 'Dining'
		}),
		makeRow({
			reference: 'SEED-DINE-05',
			days: 62,
			amount: -5590,
			description: "Mulvaney's B&L",
			category: 'Dining'
		}),
		makeRow({
			reference: 'SEED-DINE-06',
			days: 84,
			amount: -3110,
			description: 'Pachamama Coffee',
			category: 'Dining'
		}),
		makeRow({
			reference: 'SEED-ENT-01',
			days: 1,
			amount: -2299,
			description: 'Netflix',
			category: 'Entertainment'
		}),
		makeRow({
			reference: 'SEED-ENT-02',
			days: 31,
			amount: -1499,
			description: 'Spotify',
			category: 'Entertainment'
		}),
		makeRow({
			reference: 'SEED-ENT-03',
			days: 61,
			amount: -1499,
			description: 'Spotify',
			category: 'Entertainment'
		}),
		makeRow({
			reference: 'SEED-INS-01',
			days: 44,
			amount: -14800,
			description: 'Car insurance',
			category: 'Insurance'
		})
	];

	const sum = rows.reduce((total, row) => total + row.amount_cents, 0);
	const openingCents = TARGET_BALANCE_CENTS - sum;
	const openingTimestamp = daysAgo(now, 90);

	return [
		{
			user_id: userId,
			reference: 'SEED-OPENING',
			type: 'adjustment',
			status: 'completed',
			method: null,
			network: null,
			description: 'Opening balance',
			category: 'Opening balance',
			amount_cents: openingCents,
			proof_path: null,
			proof_name: null,
			metadata: { seeded: true },
			created_at: openingTimestamp,
			settled_at: openingTimestamp
		},
		...rows
	];
}
