export interface Testimonial {
	quote: string;
	name: string;
	detail: string;
}

export const testimonials: Testimonial[] = [
	{
		quote:
			'The team knew my name before I sat down. They helped me move my checking and savings in one afternoon.',
		name: 'Sarah Morris',
		detail: 'Member since 2019'
	},
	{
		quote:
			'BMU made our business loan simple. We had a decision in two days and the funds were ready when we needed them.',
		name: 'John Davis',
		detail: 'Owner, Davis Hardware'
	},
	{
		quote: 'I check the app more than my email. Card controls and alerts give me peace of mind.',
		name: 'Emily Johnson',
		detail: 'Personal Banking member'
	}
];
