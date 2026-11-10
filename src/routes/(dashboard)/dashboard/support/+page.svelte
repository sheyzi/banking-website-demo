<script lang="ts">
	import { resolve } from '$app/paths';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { getSiteContact } from '#lib/site-contact';

	const contact = getSiteContact();
</script>

<Seo
	title="Support | BMU Bank"
	description="Get help with your BMU account, profile, and security."
	noindex
/>

<div class="mx-auto max-w-5xl">
	<div class="mb-6">
		<h1 class="text-2xl text-navy-900 sm:text-3xl">We are here to help.</h1>
		<p class="mt-1 text-sm leading-6 text-muted">
			Reach a BMU banker by phone or email, or manage common requests yourself.
		</p>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<a
			rel="external"
			href={contact.phone.href}
			class="rounded-card border border-line bg-cream-50 p-5 shadow-card transition hover:border-gold-500/50"
		>
			<span class="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-500">
				<Icon name="phone" size={18} />
			</span>
			<h2 class="mt-4 text-lg text-navy-900">Phone banking</h2>
			<p class="mt-1 text-sm text-muted">Available 24/7 for account and fraud support.</p>
			<p class="mt-3 text-sm font-semibold text-navy-900">{contact.phone.display}</p>
		</a>

		<a
			rel="external"
			href={contact.email.href}
			class="rounded-card border border-line bg-cream-50 p-5 shadow-card transition hover:border-gold-500/50"
		>
			<span class="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-500">
				<Icon name="mail" size={18} />
			</span>
			<h2 class="mt-4 text-lg text-navy-900">Email support</h2>
			<p class="mt-1 text-sm text-muted">We reply within one business day.</p>
			<p class="mt-3 text-sm font-semibold break-all text-navy-900">{contact.email.display}</p>
		</a>

		<div class="rounded-card border border-line bg-cream-50 p-5 shadow-card">
			<span class="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-500">
				<Icon name="clock" size={18} />
			</span>
			<h2 class="mt-4 text-lg text-navy-900">Branch hours</h2>
			<div class="mt-1 space-y-1 text-sm text-muted">
				{#each contact.hours as entry (entry.days)}
					<p>{entry.days}: {entry.hours}</p>
				{/each}
			</div>
		</div>

		<div class="rounded-card border border-line bg-cream-50 p-5 shadow-card">
			<span class="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-500">
				<Icon name="map-pin" size={18} />
			</span>
			<h2 class="mt-4 text-lg text-navy-900">Visit us</h2>
			<p class="mt-1 text-sm leading-6 text-muted">
				{contact.address.line1}, {contact.address.line2}<br />
				{contact.address.city}, {contact.address.state}
				{contact.address.zip}
			</p>
		</div>
	</div>

	<div class="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
		<section class="rounded-card border border-line bg-cream-50 p-5 shadow-card sm:p-6">
			<h2 class="text-lg text-navy-900">Common requests</h2>
			<div class="mt-4 divide-y divide-line">
				<a
					href={resolve('dashboard/settings')}
					class="flex items-center justify-between gap-3 py-3 text-sm font-medium text-navy-900 first:pt-0 last:pb-0 hover:text-gold-700"
				>
					<span class="flex items-center gap-2.5">
						<Icon name="user" size={16} class="text-gold-600" />
						Update profile and address
					</span>
					<Icon name="chevron-right" size={15} class="text-muted" />
				</a>
				<a
					href={resolve('dashboard/settings/password')}
					class="flex items-center justify-between gap-3 py-3 text-sm font-medium text-navy-900 hover:text-gold-700"
				>
					<span class="flex items-center gap-2.5">
						<Icon name="lock" size={16} class="text-gold-600" />
						Change password
					</span>
					<Icon name="chevron-right" size={15} class="text-muted" />
				</a>
				<a
					href={resolve('dashboard/settings/pin')}
					class="flex items-center justify-between gap-3 py-3 text-sm font-medium text-navy-900 hover:text-gold-700"
				>
					<span class="flex items-center gap-2.5">
						<Icon name="shield-check" size={16} class="text-gold-600" />
						Change transaction PIN
					</span>
					<Icon name="chevron-right" size={15} class="text-muted" />
				</a>
				<a
					rel="external"
					href={contact.phone.href}
					class="flex items-center justify-between gap-3 py-3 text-sm font-medium text-navy-900 last:pb-0 hover:text-gold-700"
				>
					<span class="flex items-center gap-2.5">
						<Icon name="receipt" size={16} class="text-gold-600" />
						Report fraud or a lost card
					</span>
					<Icon name="chevron-right" size={15} class="text-muted" />
				</a>
			</div>
		</section>

		<div class="space-y-4">
			<section class="rounded-card border border-gold-500/30 bg-gold-100/40 p-5 sm:p-6">
				<div class="flex items-start gap-3">
					<span
						class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
					>
						<Icon name="shield-check" size={17} />
					</span>
					<div>
						<h2 class="text-lg text-navy-900">Security reminder</h2>
						<p class="mt-1 text-sm leading-6 text-muted">
							BMU will never ask for your password, PIN, or full Social Security number by email or
							text.
						</p>
					</div>
				</div>
			</section>

			<section class="rounded-card border border-line bg-cream-50 p-5 shadow-card sm:p-6">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg text-navy-900">Live chat</h2>
					<span
						class="rounded-full bg-cream-100 px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.1em] text-muted uppercase"
					>
						Coming next
					</span>
				</div>
				<p class="mt-2 text-sm leading-6 text-muted">
					Secure chat is in the next support release. For now, call us any time.
				</p>
				<Button href={contact.phone.href} variant="primary" size="sm" class="mt-4">
					<Icon name="phone" size={15} />
					Call {contact.phone.display}
				</Button>
			</section>
		</div>
	</div>
</div>
