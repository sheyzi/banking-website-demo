<script lang="ts">
	import { reveal } from '#lib/actions/reveal';
	import CtaBand from '#lib/components/marketing/CtaBand.svelte';
	import FeatureCard from '#lib/components/marketing/FeatureCard.svelte';
	import PageHero from '#lib/components/marketing/PageHero.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Container from '#lib/components/ui/Container.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte';
	import { site } from '#lib/data/site';
	import { leaders } from '#lib/data/team';

	const values = [
		{
			title: 'Trust and security',
			description:
				'Your money and your information are protected with modern security and careful controls.',
			icon: 'shield-check' as const
		},
		{
			title: 'Straightforward advice',
			description:
				'We explain the tradeoffs in plain language, even when the answer is not what you hoped for.',
			icon: 'check-circle' as const
		},
		{
			title: 'Community commitment',
			description:
				'We invest in local schools, small businesses, and the neighborhoods around our branches.',
			icon: 'heart' as const
		},
		{
			title: 'Modern banking',
			description:
				'Mobile deposit, instant alerts, and digital tools that work as well as the people behind them.',
			icon: 'smartphone' as const
		}
	];

	const milestones = [
		{
			year: '1998',
			title: 'BMU opens in Sacramento',
			description:
				'A group of local bankers opens the first branch on Riverfront Drive with a focus on small businesses.'
		},
		{
			year: '2005',
			title: 'Online banking arrives',
			description:
				'Members can check balances and move money from home, with the same local support by phone.'
		},
		{
			year: '2015',
			title: 'Mobile banking launches',
			description:
				'Mobile deposit and card controls make everyday banking faster without losing the human touch.'
		},
		{
			year: 'Today',
			title: 'Eighteen branches and growing',
			description:
				'BMU serves 42,000 members across California while keeping decisions close to home.'
		}
	];
</script>

<Seo
	title="About BMU | A community bank in Sacramento"
	description="Learn about BMU, a modern community bank in Sacramento, California. Our story, values, leadership, and commitment to California."
	image="/images/about-team.jpg"
/>

<PageHero
	title="A local bank with a long view."
	description="BMU has been part of the Sacramento community since 1998. We built this bank for people who want clear advice, fair rates, and a banker who knows their name."
	image="/images/about-team.jpg"
	imageAlt="The BMU team working together in the Sacramento office"
>
	<Button href="#leadership" variant="gold" size="lg">Meet Our Team</Button>
	<Button href="/contact" variant="outline-light" size="lg">Contact Us</Button>
</PageHero>

<section class="bg-cream-50 py-20 lg:py-24">
	<Container>
		<div class="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
			<div use:reveal>
				<SectionHeading
					title="Banking should feel personal."
					description="We started BMU with a simple idea: banking should feel personal, and good advice should not require an appointment three weeks out."
				/>
				<div class="mt-6 space-y-4 text-base leading-7 text-muted">
					<p>
						That idea still shapes how we work. Our bankers live in the communities they serve. They
						know the local market, the small business down the street, and the family saving for a
						first home.
					</p>
					<p>
						We pair that local judgment with modern tools, so you can deposit a check from your
						kitchen table and still call a person when something does not look right.
					</p>
				</div>

				<div class="mt-8 grid max-w-md grid-cols-2 gap-4">
					<div class="rounded-card border border-line bg-cream-100 p-5">
						<p class="font-serif text-3xl text-navy-900">42,000+</p>
						<p class="mt-1 text-xs tracking-[0.12em] text-muted uppercase">Members</p>
					</div>
					<div class="rounded-card border border-line bg-cream-100 p-5">
						<p class="font-serif text-3xl text-navy-900">{site.founded}</p>
						<p class="mt-1 text-xs tracking-[0.12em] text-muted uppercase">Founded</p>
					</div>
				</div>
			</div>

			<div class="relative" use:reveal={{ delay: 100 }}>
				<div class="absolute -inset-3 rounded-[1.75rem] border border-gold-500/25"></div>
				<img
					src="/images/about-office.jpg"
					alt="BMU bankers working together in an open office"
					class="relative aspect-[4/3] w-full rounded-2xl object-cover"
					loading="lazy"
				/>
			</div>
		</div>
	</Container>
</section>

<section class="bg-cream-100 py-20 lg:py-24">
	<Container>
		<div use:reveal>
			<SectionHeading
				title="Values you can see in the work."
				description="These are not wall posters. They shape how we lend, how we hire, and how we show up in the community."
			/>
		</div>
		<div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each values as value, index (value.title)}
				<div use:reveal={{ delay: index * 70 }}>
					<FeatureCard
						icon={value.icon}
						title={value.title}
						description={value.description}
						tone="light"
					/>
				</div>
			{/each}
		</div>
	</Container>
</section>

<section class="bg-cream-50 py-20 lg:py-24">
	<Container>
		<div use:reveal>
			<SectionHeading
				title="Built slowly, on purpose."
				description="BMU has grown by doing right by members, one relationship at a time."
			/>
		</div>

		<div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each milestones as milestone, index (milestone.year)}
				<div
					use:reveal={{ delay: index * 70 }}
					class="rounded-card border border-line bg-cream-50 p-6"
				>
					<p class="font-serif text-3xl text-gold-600">{milestone.year}</p>
					<h3 class="mt-4 text-lg text-navy-900">{milestone.title}</h3>
					<p class="mt-2 text-sm leading-6 text-muted">{milestone.description}</p>
				</div>
			{/each}
		</div>
	</Container>
</section>

<section id="leadership" class="scroll-mt-28 bg-cream-100 py-20 lg:py-24">
	<Container>
		<div use:reveal>
			<SectionHeading
				title="People who answer the phone."
				description="Our leadership team is based in Sacramento and stays close to the work, the members, and the community."
			/>
		</div>

		<div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each leaders as leader, index (leader.name)}
				<div
					use:reveal={{ delay: index * 70 }}
					class="rounded-card border border-line bg-cream-50 p-6"
				>
					<span
						class="flex h-16 w-16 items-center justify-center rounded-full bg-navy-900 font-serif text-xl text-gold-500"
					>
						{leader.initials}
					</span>
					<h3 class="mt-5 text-lg text-navy-900">{leader.name}</h3>
					<p class="mt-1 text-xs font-semibold tracking-[0.08em] text-gold-700 uppercase">
						{leader.role}
					</p>
					<p class="mt-3 text-sm leading-6 text-muted">{leader.bio}</p>
				</div>
			{/each}
		</div>
	</Container>
</section>

<section class="bg-cream-50 py-20 lg:py-24">
	<Container>
		<div class="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
			<div class="relative" use:reveal>
				<div class="absolute -inset-3 rounded-[1.75rem] border border-gold-500/25"></div>
				<img
					src="/images/community-support.jpg"
					alt="A BMU financial literacy webinar on a laptop"
					class="relative aspect-[4/3] w-full rounded-2xl object-cover"
					loading="lazy"
				/>
			</div>

			<div use:reveal={{ delay: 100 }}>
				<SectionHeading
					title="A bank that shows up."
					description="The BMU Community Fund supports financial literacy, first-time homebuyer programs, and small business owners across California."
				/>
				<ul class="mt-6 space-y-3">
					{#each ['Free financial literacy workshops', 'Down payment assistance for first-time buyers', 'Microgrants for neighborhood small businesses'] as item (item)}
						<li class="flex items-start gap-2.5 text-sm text-navy-800">
							<Icon name="check" size={17} class="mt-0.5 shrink-0 text-gold-600" />
							<span>{item}</span>
						</li>
					{/each}
				</ul>
				<Button href="/contact" variant="outline-dark" size="md" class="mt-8">
					Ask About Community Programs
				</Button>
			</div>
		</div>
	</Container>
</section>

<CtaBand
	title="Ready to join a bank that knows your name?"
	description="Open an account online in minutes, or stop by the Sacramento flagship and meet the team."
	primaryLabel="Open an Account"
	secondaryLabel="Find a Branch"
	secondaryHref="/contact#visit"
/>
