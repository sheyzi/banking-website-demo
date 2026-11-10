<script lang="ts">
	import { resolve } from '$app/paths';
	import { reveal } from '#lib/actions/reveal';
	import Seo from '#lib/components/seo/Seo.svelte';
	import ServiceCard from '#lib/components/marketing/ServiceCard.svelte';
	import RateCard from '#lib/components/marketing/RateCard.svelte';
	import TestimonialCard from '#lib/components/marketing/TestimonialCard.svelte';
	import TrustStrip from '#lib/components/marketing/TrustStrip.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Container from '#lib/components/ui/Container.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte';
	import { homeRates } from '#lib/data/rates';
	import { services } from '#lib/data/services';
	import { site, stats } from '#lib/data/site';
	import { getSiteContact } from '#lib/site-contact';
	import { testimonials } from '#lib/data/testimonials';

	const contact = getSiteContact();

	const values = [
		{
			title: 'Competitive rates',
			description:
				'Better rates on savings, loans, and cards, designed to help your money go further.',
			icon: 'trending-up' as const
		},
		{
			title: 'Member-focused',
			description: 'We answer to our members, not shareholders. Your goals come first.',
			icon: 'users' as const
		},
		{
			title: 'Community committed',
			description:
				'We invest in the neighborhoods, schools, and small businesses that make California work.',
			icon: 'heart' as const
		}
	];

	const contactCards = [
		{
			title: 'Banking hours',
			icon: 'clock' as const,
			lines: [
				'Monday to Friday: 9:00 AM to 5:00 PM',
				'Saturday: 9:00 AM to 1:00 PM',
				'Sunday: Closed'
			]
		},
		{
			title: 'Phone banking',
			icon: 'phone' as const,
			lines: ['Available 24/7', contact.phone.display],
			href: contact.phone.href
		},
		{
			title: 'Email support',
			icon: 'mail' as const,
			lines: ['Response within 24 hours', contact.email.display],
			href: contact.email.href
		},
		{
			title: 'Visit us',
			icon: 'map-pin' as const,
			lines: [
				contact.address.line1,
				`${contact.address.city}, ${contact.address.state} ${contact.address.zip}`
			]
		}
	];
</script>

<Seo
	title="BMU Bank | Banking built around you"
	description="BMU is a modern community bank in Sacramento, California. Local bankers, competitive rates, and digital tools for personal, business, lending, card, and wealth needs."
/>

<section
	class="relative flex min-h-[92svh] items-center overflow-hidden bg-navy-950 pt-28 pb-16 text-cream-50 sm:pt-32 sm:pb-20"
>
	<img
		src="/images/hero-banking.jpg"
		alt="A BMU member holding her debit card and phone"
		class="absolute inset-0 h-full w-full object-cover object-[62%_center]"
		loading="eager"
		fetchpriority="high"
	/>
	<div class="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/80 to-navy-950/20"></div>
	<div
		class="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-navy-950/15"
	></div>

	<Container class="relative">
		<div class="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
			<div class="max-w-2xl">
				<h1 class="text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-7xl">
					Banking built
					<span class="block text-gold-500 italic">around you.</span>
				</h1>
				<p class="mt-6 max-w-xl text-base leading-7 text-cream-100/80 sm:text-lg sm:leading-8">
					A community bank for people who want a real relationship with their money. Local bankers,
					modern tools, and rates that work harder for you.
				</p>

				<div class="mt-8 flex flex-wrap gap-3">
					<Button href="/register" variant="gold" size="lg">Open an Account</Button>
					<Button href={resolve('personal-banking')} variant="outline-light" size="lg">
						Explore Services
					</Button>
				</div>

				<div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-cream-100/60">
					<span class="flex items-center gap-1.5">
						<Icon name="shield-check" size={15} class="text-gold-500" />
						{site.memberFdic}
					</span>
					<span>{site.equalHousing}</span>
					<span>42,000+ members</span>
				</div>
			</div>

			<div class="lg:pl-8">
				<div
					class="rounded-2xl border border-cream-50/20 bg-cream-50 p-6 text-navy-900 shadow-soft sm:p-7"
				>
					<div class="flex items-start justify-between gap-4">
						<div>
							<p class="text-base font-semibold text-navy-900">Today's rates</p>
							<p class="mt-1 text-xs text-muted">Effective November 9, 2026</p>
						</div>
						<span
							class="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
						>
							<Icon name="trending-up" size={19} />
						</span>
					</div>

					<dl class="mt-5 divide-y divide-line border-y border-line">
						{#each homeRates.slice(0, 3) as rate (rate.label)}
							<div class="flex items-center justify-between gap-4 py-3.5">
								<dt>
									<span class="block text-sm font-medium text-navy-900">{rate.label}</span>
									<span class="mt-0.5 block text-xs text-muted">{rate.unit}</span>
								</dt>
								<dd class="font-serif text-2xl text-navy-900">{rate.rate}</dd>
							</div>
						{/each}
					</dl>

					<a
						href={resolve('personal-banking')}
						class="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-700"
					>
						View all rates
						<Icon name="arrow-right" size={16} />
					</a>
				</div>

				<div
					class="mt-4 flex items-center gap-3 rounded-xl border border-cream-50/15 bg-navy-950/55 px-4 py-3 backdrop-blur-sm"
				>
					<div class="flex gap-0.5 text-gold-500" aria-hidden="true">
						{#each [1, 2, 3, 4, 5] as star (star)}
							<Icon name="star" size={13} />
						{/each}
					</div>
					<p class="text-xs text-cream-100/75">
						<span class="font-semibold text-cream-50">4.8 out of 5</span> from 1,200+ member reviews
					</p>
				</div>
			</div>
		</div>
	</Container>
</section>

<TrustStrip />

<section class="border-b border-line bg-cream-50 py-12 sm:py-14">
	<Container>
		<dl class="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-4">
			{#each stats as stat, index (stat.label)}
				<div use:reveal={{ delay: index * 60 }}>
					<dt class="text-[0.62rem] font-semibold tracking-[0.16em] text-muted uppercase">
						{stat.label}
					</dt>
					<dd class="mt-2 font-serif text-3xl text-navy-900 sm:text-4xl">{stat.value}</dd>
				</div>
			{/each}
		</dl>
	</Container>
</section>

<section class="bg-cream-100 py-20 lg:py-24">
	<Container>
		<div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
			<div use:reveal>
				<SectionHeading
					title="How can we help you today?"
					description="Five ways to bank with BMU, each with a local team behind it."
				/>
			</div>
			<Button href="/contact" variant="outline-dark" size="sm">Talk to a Banker</Button>
		</div>

		<div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each services as service, index (service.slug)}
				<div use:reveal={{ delay: index * 60 }}>
					<ServiceCard {service} />
				</div>
			{/each}

			<div use:reveal={{ delay: 300 }}>
				<a
					href={resolve('about')}
					class="group flex h-full flex-col rounded-card border border-navy-900/10 bg-navy-900 p-6 text-cream-50 transition duration-300 hover:-translate-y-1 hover:bg-navy-800 hover:shadow-card"
				>
					<span
						class="flex h-11 w-11 items-center justify-center rounded-lg bg-gold-500 text-navy-950"
					>
						<Icon name="users" size={21} />
					</span>
					<h3 class="mt-5 text-xl">About BMU</h3>
					<p class="mt-2 flex-1 text-sm leading-6 text-cream-100/70">
						A local bank with a long memory and a clear plan for what comes next.
					</p>
					<span class="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-500">
						Meet BMU
						<Icon name="arrow-right" size={16} class="transition group-hover:translate-x-0.5" />
					</span>
				</a>
			</div>
		</div>
	</Container>
</section>

<section class="relative overflow-hidden bg-navy-950 py-20 text-cream-50 lg:py-24">
	<div
		class="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-gold-500/10 blur-3xl"
	></div>
	<Container class="relative">
		<div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
			<div use:reveal>
				<SectionHeading
					tone="light"
					title="Rates that help your money grow."
					description="Competitive rates on savings, certificates, loans, and cards, with no fine print games."
				/>
			</div>
			<p class="text-xs tracking-[0.08em] text-cream-100/50 uppercase">
				Effective November 9, 2026
			</p>
		</div>

		<div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each homeRates as rate, index (rate.label)}
				<div use:reveal={{ delay: index * 70 }}>
					<RateCard {rate} featured={index === 0} />
				</div>
			{/each}
		</div>

		<p class="mt-8 max-w-3xl text-xs leading-5 text-cream-100/40">
			*Annual Percentage Yield. Rates are effective November 9, 2026, and subject to change. APY
			assumes interest remains on deposit. APR and fees depend on credit approval and the terms of
			your account. Terms and conditions apply.
		</p>
	</Container>
</section>

<section class="bg-cream-50 py-20 lg:py-24">
	<Container>
		<div class="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
			<div class="relative" use:reveal>
				<div class="absolute -inset-3 rounded-[1.75rem] border border-gold-500/30"></div>
				<img
					src="/images/offer-digital.jpg"
					alt="A BMU member banking from his laptop"
					class="relative aspect-[4/3] w-full rounded-2xl object-cover"
					loading="lazy"
				/>
				<div
					class="absolute -right-3 -bottom-6 rotate-2 rounded-xl bg-gold-500 px-6 py-4 text-navy-950 shadow-soft sm:-right-5"
				>
					<p class="font-serif text-4xl leading-none">$200</p>
					<p class="mt-1 text-[0.6rem] font-semibold tracking-[0.14em] uppercase">Welcome offer</p>
				</div>
			</div>

			<div use:reveal={{ delay: 100 }}>
				<h2 class="text-3xl leading-tight text-navy-900 sm:text-4xl">
					A little extra to get you started.
				</h2>
				<p class="mt-5 text-base leading-7 text-muted">
					Open a new BMU Everyday Checking account and complete qualifying direct deposits within 60
					days. We will add $200 to your account once the requirements are met.
				</p>

				<ul class="mt-6 space-y-3">
					{#each ['No minimum balance required', 'Free online and mobile banking', '24/7 customer support', 'No monthly maintenance fee'] as item (item)}
						<li class="flex items-start gap-2.5 text-sm text-navy-800">
							<Icon name="check" size={17} class="mt-0.5 shrink-0 text-gold-600" />
							<span>{item}</span>
						</li>
					{/each}
				</ul>

				<div class="mt-8 flex flex-wrap gap-3">
					<Button href="/register" variant="primary" size="lg">Open an Account</Button>
					<Button href="/contact" variant="outline-dark" size="lg">Ask a Banker</Button>
				</div>

				<p class="mt-5 text-xs leading-5 text-muted">
					Offer available to new checking members. Qualifying direct deposits of $1,000 or more must
					post within 60 days. One offer per member. Terms apply.
				</p>
			</div>
		</div>
	</Container>
</section>

<section class="bg-cream-100 py-20 lg:py-24">
	<Container>
		<div class="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
			<div use:reveal>
				<SectionHeading
					title="Building strength together."
					description="BMU is a full-service community bank built to support every step of your financial life. We combine local judgment with modern tools, so banking feels personal again."
				/>

				<div class="mt-8 space-y-6">
					{#each values as value (value.title)}
						<div class="flex gap-4">
							<span
								class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
							>
								<Icon name={value.icon} size={19} />
							</span>
							<div>
								<h3 class="text-lg text-navy-900">{value.title}</h3>
								<p class="mt-1 text-sm leading-6 text-muted">{value.description}</p>
							</div>
						</div>
					{/each}
				</div>

				<Button href={resolve('about')} variant="outline-dark" size="md" class="mt-8"
					>More about BMU</Button
				>
			</div>

			<div class="relative" use:reveal={{ delay: 100 }}>
				<img
					src="/images/personal-banking.jpg"
					alt="A BMU member enjoying coffee while managing her accounts"
					class="aspect-[4/5] w-full rounded-2xl object-cover"
					loading="lazy"
				/>

				<div
					class="absolute -bottom-6 -left-4 hidden w-56 rounded-xl border border-line bg-cream-50 p-5 shadow-soft sm:block"
				>
					<div class="flex gap-0.5 text-gold-500" aria-hidden="true">
						{#each [1, 2, 3, 4, 5] as star (star)}
							<Icon name="star" size={13} />
						{/each}
					</div>
					<p class="mt-3 font-serif text-2xl text-navy-900">4.8/5</p>
					<p class="mt-1 text-xs text-muted">from 1,200+ member reviews</p>
				</div>

				<div
					class="absolute -top-5 -right-3 hidden rounded-xl bg-navy-900 px-5 py-4 text-cream-50 shadow-soft sm:block"
				>
					<p class="font-serif text-2xl">Est. 1998</p>
					<p class="mt-1 text-[0.58rem] tracking-[0.16em] text-gold-500 uppercase">
						Local ever since
					</p>
				</div>
			</div>
		</div>
	</Container>
</section>

<section class="bg-cream-50 py-20 lg:py-24">
	<Container>
		<div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
			<div use:reveal>
				<SectionHeading
					title="Hear from our members."
					description="The best measure of a bank is how its members feel about it."
				/>
			</div>
			<div class="flex items-center gap-3">
				<div class="flex gap-0.5 text-gold-500" aria-hidden="true">
					{#each [1, 2, 3, 4, 5] as star (star)}
						<Icon name="star" size={16} />
					{/each}
				</div>
				<p class="text-sm font-semibold text-navy-900">4.8 out of 5</p>
			</div>
		</div>

		<div class="mt-10 grid gap-5 md:grid-cols-3">
			{#each testimonials as testimonial, index (testimonial.name)}
				<div use:reveal={{ delay: index * 80 }}>
					<TestimonialCard {testimonial} />
				</div>
			{/each}
		</div>
	</Container>
</section>

<section class="bg-cream-100 py-20 lg:py-24">
	<Container>
		<div class="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
			<div use:reveal>
				<SectionHeading
					title="We are here when you need us."
					description="Stop by the Sacramento flagship, call us any time, or send a message. A real person will answer."
				/>
				<Button href="/contact" variant="primary" size="md" class="mt-6">Contact BMU</Button>
			</div>

			<div class="grid gap-4 sm:grid-cols-2">
				{#each contactCards as card, index (card.title)}
					<div
						use:reveal={{ delay: index * 60 }}
						class="rounded-card border border-line bg-cream-50 p-5"
					>
						<span
							class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
						>
							<Icon name={card.icon} size={17} />
						</span>
						<h3 class="mt-4 text-lg text-navy-900">{card.title}</h3>
						<div class="mt-2 space-y-1 text-sm leading-6 text-muted">
							{#each card.lines as line (line)}
								{#if card.href && line === contact.phone.display}
									<a rel="external" href={contact.phone.href} class="hover:text-navy-900">{line}</a>
								{:else if card.href && line === contact.email.display}
									<a rel="external" href={contact.email.href} class="hover:text-navy-900">{line}</a>
								{:else}
									<p>{line}</p>
								{/if}
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</div>
	</Container>
</section>
