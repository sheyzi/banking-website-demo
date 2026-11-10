<script lang="ts">
	import PageHero from '#lib/components/marketing/PageHero.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Container from '#lib/components/ui/Container.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { LegalPolicy } from '#lib/data/legal';
	import { site } from '#lib/data/site';
	import { getSiteContact } from '#lib/site-contact';
	import { replaceSiteContactTokens } from '#lib/utils/site-contact';

	interface Props {
		policy: LegalPolicy;
	}

	let { policy }: Props = $props();

	const contact = getSiteContact();
	const displayPolicy = $derived({
		...policy,
		intro: replaceSiteContactTokens(policy.intro, contact),
		sections: policy.sections.map((section) => ({
			...section,
			paragraphs: section.paragraphs.map((paragraph) =>
				replaceSiteContactTokens(paragraph, contact)
			),
			bullets: section.bullets?.map((bullet) => replaceSiteContactTokens(bullet, contact))
		}))
	});
</script>

<Seo title={`${policy.title} | BMU Bank`} description={policy.description} />

<PageHero compact title={policy.title} description={policy.description} />

<section class="bg-cream-50 py-14 lg:py-20">
	<Container>
		<div class="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-16">
			<aside class="lg:sticky lg:top-28 lg:self-start">
				<nav
					aria-label="Table of contents"
					class="rounded-card border border-line bg-cream-100 p-5"
				>
					<p class="text-sm font-semibold text-navy-900">On this page</p>
					<ul class="mt-3 space-y-2">
						{#each displayPolicy.sections as section (section.id)}
							<li>
								<a
									href={`#${section.id}`}
									class="block text-sm leading-5 text-muted transition hover:text-navy-900"
								>
									{section.title}
								</a>
							</li>
						{/each}
					</ul>
				</nav>

				<div
					class="mt-4 rounded-card border border-line bg-cream-50 p-5 text-xs leading-5 text-muted"
				>
					<p class="font-semibold text-navy-900">Questions?</p>
					<p class="mt-2">
						Contact us at
						<a
							rel="external"
							href={contact.phone.href}
							class="font-medium text-navy-900 hover:text-gold-700"
						>
							{contact.phone.display}
						</a>
						or
						<a
							rel="external"
							href={contact.email.href}
							class="font-medium text-navy-900 hover:text-gold-700"
						>
							{contact.email.display}
						</a>.
					</p>
				</div>
			</aside>

			<div>
				<div
					class="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5 text-xs text-muted"
				>
					<span>Last updated: {site.legalUpdated}</span>
					<span class="rounded-full bg-cream-100 px-3 py-1 font-medium text-navy-800">
						Legal information
					</span>
				</div>

				<p class="mt-6 text-base leading-7 text-muted">{displayPolicy.intro}</p>

				<div class="legal-prose">
					{#each displayPolicy.sections as section (section.id)}
						<section id={section.id}>
							<h2>{section.title}</h2>
							{#each section.paragraphs as paragraph (paragraph)}
								<p>{paragraph}</p>
							{/each}
							{#if section.bullets}
								<ul>
									{#each section.bullets as bullet (bullet)}
										<li>{bullet}</li>
									{/each}
								</ul>
							{/if}
						</section>
					{/each}
				</div>

				<div class="mt-12 rounded-card border border-line bg-cream-100 p-6">
					<div class="flex items-start gap-3">
						<span
							class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
						>
							<Icon name="phone" size={18} />
						</span>
						<div>
							<h2 class="text-xl text-navy-900">Need help with this policy?</h2>
							<p class="mt-2 text-sm leading-6 text-muted">
								Call {contact.phone.display} any time, or email
								<a
									rel="external"
									href={contact.email.href}
									class="font-medium text-navy-900 hover:text-gold-700"
								>
									{contact.email.display}
								</a>.
							</p>
							<p class="mt-2 text-sm leading-6 text-muted">
								BMU Bank, {contact.address.line1}, {contact.address.line2}, {contact.address.city},
								{contact.address.state}
								{contact.address.zip}.
							</p>
						</div>
					</div>
				</div>

				<a
					href="#top"
					class="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-700"
				>
					Back to top
					<Icon name="arrow-up-right" size={15} />
				</a>
			</div>
		</div>
	</Container>
</section>
