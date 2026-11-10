export interface Leader {
	name: string;
	role: string;
	initials: string;
	bio: string;
}

export const leaders: Leader[] = [
	{
		name: 'Maya Thompson',
		role: 'President and Chief Executive Officer',
		initials: 'MT',
		bio: 'Maya has led BMU since 2016 and spent two decades in community banking across California.'
	},
	{
		name: 'Daniel Ruiz',
		role: 'Chief Financial Officer',
		initials: 'DR',
		bio: 'Daniel oversees finance and risk, with a focus on steady growth and strong capital.'
	},
	{
		name: 'Alicia Grant',
		role: 'Chief Lending Officer',
		initials: 'AG',
		bio: 'Alicia leads commercial and consumer lending and has been with BMU for 12 years.'
	},
	{
		name: 'Marcus Lee',
		role: 'Chief Member Officer',
		initials: 'ML',
		bio: 'Marcus runs branch experience and member support, and he still keeps a desk at the Sacramento flagship.'
	}
];
