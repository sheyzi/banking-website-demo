<script lang="ts">
	import { resolve } from '$app/paths';
	import Logo from '#lib/components/brand/Logo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Container from '#lib/components/ui/Container.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { footerColumns } from '#lib/data/navigation';
	import { site } from '#lib/data/site';
	import { getSiteContact } from '#lib/site-contact';

	const contact = getSiteContact();
	const year = 2026;
</script>

<footer class="bg-navy-950 text-cream-100">
	<div class="h-px w-full bg-gradient-to-r from-transparent via-gold-500/60 to-transparent"></div>

	<Container class="py-16 lg:py-20">
		<div class="grid gap-12 lg:grid-cols-[1.4fr_2.6fr]">
			<div class="max-w-sm">
				<a href={resolve('')} aria-label="BMU Bank home">
					<Logo tone="light" size="md" />
				</a>
				<p class="mt-6 text-sm leading-6 text-cream-100/70">
					A modern community bank in Sacramento, California. Personal, business, lending, card, and
					wealth services built around you.
				</p>

				<div class="mt-7 space-y-3 text-sm">
					<a
						rel="external"
						href={contact.phone.href}
						class="flex items-center gap-3 text-cream-100/85 hover:text-gold-500"
					>
						<Icon name="phone" size={17} class="text-gold-500" />
						<span>{contact.phone.display}</span>
					</a>
					<a
						rel="external"
						href={contact.email.href}
						class="flex items-center gap-3 text-cream-100/85 hover:text-gold-500"
					>
						<Icon name="mail" size={17} class="text-gold-500" />
						<span>{contact.email.display}</span>
					</a>
					<p class="flex items-start gap-3 text-cream-100/70">
						<Icon name="map-pin" size={17} class="mt-0.5 shrink-0 text-gold-500" />
						<span>
							{contact.address.line1}, {contact.address.line2}<br />
							{contact.address.city}, {contact.address.state}
							{contact.address.zip}
						</span>
					</p>
				</div>

				<div class="mt-8">
					<Button href="/register" variant="gold" size="sm">Open an Account</Button>
				</div>
			</div>

			<div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
				{#each footerColumns as column (column.title)}
					<div>
						<h2 class="text-[0.68rem] font-semibold tracking-[0.18em] text-gold-500 uppercase">
							{column.title}
						</h2>
						<ul class="mt-4 space-y-2.5">
							{#each column.links as link (link.href)}
								<li>
									<a
										href={resolve(link.href)}
										class="text-sm text-cream-100/70 transition hover:text-cream-50"
									>
										{link.label}
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</div>

		<div class="mt-14 border-t border-cream-50/10 pt-7">
			<div
				class="flex flex-col gap-5 text-xs text-cream-100/55 lg:flex-row lg:items-center lg:justify-between"
			>
				<p>© {year} BMU Bank. All rights reserved.</p>
				<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
					<span>{site.memberFdic}</span>
					<span class="text-gold-500/50" aria-hidden="true">•</span>
					<span>{site.equalHousing}</span>
					<span class="text-gold-500/50" aria-hidden="true">•</span>
					<span>Routing # {site.routingNumber}</span>
				</div>
				<a
					href="#top"
					class="inline-flex items-center gap-1.5 text-cream-100/70 hover:text-gold-500"
				>
					Back to top
					<Icon name="arrow-up-right" size={14} />
				</a>
			</div>
		</div>
	</Container>
</footer>
