export function getMaxBirthDateString() {
	const date = new Date();
	date.setFullYear(date.getFullYear() - 18);

	return date.toISOString().slice(0, 10);
}

export function isAdult(dateString: string) {
	const birthDate = new Date(`${dateString}T00:00:00`);
	const adultDate = new Date();
	adultDate.setFullYear(adultDate.getFullYear() - 18);

	return !Number.isNaN(birthDate.getTime()) && birthDate <= adultDate;
}
