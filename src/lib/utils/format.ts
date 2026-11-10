export function formatCurrency(value: number) {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD'
	}).format(value);
}

export function formatCents(value: number) {
	return formatCurrency(value / 100);
}

export function formatShortDate(value: string) {
	return new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric'
	}).format(new Date(`${value}T00:00:00`));
}

export function formatLongDate(value: string | null | undefined) {
	if (!value) return 'Not provided';

	return new Intl.DateTimeFormat('en-US', {
		month: 'long',
		day: 'numeric',
		year: 'numeric'
	}).format(new Date(`${value}T00:00:00`));
}

export function formatDateTime(value: string) {
	return new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		hour: 'numeric',
		minute: '2-digit'
	}).format(new Date(value));
}

export function formatFileSize(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;

	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatCryptoAmount(value: number, asset: string) {
	const maximumFractionDigits = asset === 'BTC' ? 8 : 2;
	const minimumFractionDigits = asset === 'BTC' ? 8 : 2;

	return `${new Intl.NumberFormat('en-US', {
		maximumFractionDigits,
		minimumFractionDigits
	}).format(value)} ${asset}`;
}

export function getInitials(name: string) {
	return name
		.split(' ')
		.filter(Boolean)
		.map((part) => part[0])
		.slice(0, 2)
		.join('')
		.toUpperCase();
}
