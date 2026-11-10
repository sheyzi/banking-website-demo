<script lang="ts">
	import { resolve } from '$app/paths';
	import { reveal } from '#lib/actions/reveal';
	import CtaBand from '#lib/components/marketing/CtaBand.svelte';
	import FaqList from '#lib/components/marketing/FaqList.svelte';
	import FeatureCard from '#lib/components/marketing/FeatureCard.svelte';
	import PageHero from '#lib/components/marketing/PageHero.svelte';
	import ProductCard from '#lib/components/marketing/ProductCard.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Container from '#lib/components/ui/Container.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte';
	import type { Service } from '#lib/data/services';
	import { getSiteContact } from '#lib/site-contact';
	import { replaceSiteContactTokens } from '#lib/utils/site-contact';

	interface Props {
		service: Service;
	}

	let { service }: Props = $props();

	const contact = getSiteContact();
	const isWealth = $derived(service.slug === 'wealth');
	const displayFaqs = $derived(
		service.faqs.map((faq) => ({
			...faq,
			answer: replaceSiteContactTokens(faq.answer, contact)
		}))
	);
</script>

<Seo title={`${service.title} | BMU Bank`} description={service.tagline} image={service.image} />

<PageHero
	title={service.title}
	description={service.tagline}
	image={service.image}
	imageAlt={service.imageAlt}
>
	<Button href="/register" variant="gold" size="lg">Open an Account</Button>
	<Button href="/contact" variant="outline-light" size="lg">Talk to a Banker</Button>
</PageHero>

<section class="bg-cream-100 py-20 lg:py-24">
	<Container>
		<div use:reveal>
			<SectionHeading title="Built around the way you bank." description={service.intro} />
		</div>
		<div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each service.benefits as benefit, index (benefit.title)}
				<div use:reveal={{ delay: index * 70 }}>
					<FeatureCard
						icon={benefit.icon}
						title={benefit.title}
						description={benefit.description}
						tone="light"
					/>
				</div>
			{/each}
		</div>
	</Container>
</section>

<section class="bg-cream-50 py-20 lg:py-24">
	<Container>
		<div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
			<div use:reveal>
				<SectionHeading
					title="A clear place to start."
					description="Every account comes with local support, digital tools, and terms written in plain language."
				/>
			</div>
			<a
				href={resolve('contact')}
				class="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-700"
			>
				Compare with a banker
				<Icon name="arrow-right" size={16} />
			</a>
		</div>

		<div class="mt-10 grid gap-5 md:grid-cols-2">
			{#each service.products as product, index (product.name)}
				<div use:reveal={{ delay: index * 70 }}>
					<ProductCard
						{product}
						ctaLabel={isWealth ? 'Talk to an Advisor' : 'Open an Account'}
						ctaHref={isWealth ? 'contact' : 'register'}
					/>
				</div>
			{/each}
		</div>

		<p class="mt-8 text-xs leading-5 text-muted">
			Rates shown are effective November 9, 2026. APY assumes interest remains on deposit. APR and
			fees depend on credit approval and the terms of your account. Terms and conditions apply.
		</p>
	</Container>
</section>

<section class="bg-cream-100 py-20 lg:py-24">
	<Container>
		<div class="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
			<div use:reveal>
				<SectionHeading
					title="The details that matter."
					description="If you do not see your question here, a local banker can help."
				/>

				<div class="mt-8 rounded-card border border-line bg-cream-50 p-5">
					<p class="text-sm font-semibold text-navy-900">Talk with a banker</p>
					<a
						rel="external"
						href={contact.phone.href}
						class="mt-2 flex items-center gap-2 text-sm text-muted hover:text-navy-900"
					>
						<Icon name="phone" size={16} class="text-gold-600" />
						{contact.phone.display}
					</a>
					<a
						rel="external"
						href={contact.email.href}
						class="mt-2 flex items-center gap-2 text-sm text-muted hover:text-navy-900"
					>
						<Icon name="mail" size={16} class="text-gold-600" />
						{contact.email.display}
					</a>
				</div>
			</div>

			<div use:reveal={{ delay: 100 }}>
				<FaqList faqs={displayFaqs} />
			</div>
		</div>
	</Container>
</section>

<CtaBand title={service.ctaTitle} description={service.ctaDescription} />
