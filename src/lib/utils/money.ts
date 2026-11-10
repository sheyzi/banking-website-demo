export function parseAmountToCents(value: string): number | null {
	const normalized = value.replace(/[$,\s]/g, '');

	if (!normalized || !/^\d+(\.\d{1,2})?$/.test(normalized)) return null;

	const cents = Math.round(Number(normalized) * 100);
	return Number.isSafeInteger(cents) ? cents : null;
}
