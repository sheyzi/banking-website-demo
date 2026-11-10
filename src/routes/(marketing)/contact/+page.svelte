<script lang="ts">
	import { resolve } from '$app/paths';
	import { reveal } from '#lib/actions/reveal';
	import PageHero from '#lib/components/marketing/PageHero.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Container from '#lib/components/ui/Container.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { controlClass, controlErrorClass } from '#lib/components/ui/control';
	import { getSiteContact } from '#lib/site-contact';

	const contact = getSiteContact();

	type Errors = {
		name?: string;
		email?: string;
		phone?: string;
		reason?: string;
		message?: string;
	};

	let form = $state({
		name: '',
		email: '',
		phone: '',
		reason: '',
		message: ''
	});

	let errors = $state<Errors>({});
	let submitted = $state(false);

	const firstName = $derived(form.name.trim().split(' ')[0] || 'there');

	function validate() {
		const next: Errors = {};

		if (!form.name.trim()) next.name = 'Please enter your full name.';

		if (!form.email.trim()) {
			next.email = 'Please enter your email address.';
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
			next.email = 'Please enter a valid email address.';
		}

		if (form.phone && !/^[0-9+().\s-]{7,}$/.test(form.phone)) {
			next.phone = 'Please enter a valid phone number.';
		}

		if (!form.reason) next.reason = 'Please choose a reason for your message.';

		if (form.message.trim().length < 10) {
			next.message = 'Please tell us a little more so we can help.';
		}

		errors = next;
		return Object.keys(next).length === 0;
	}

	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();

		if (!validate()) return;

		submitted = true;
	}

	function resetForm() {
		form = { name: '', email: '', phone: '', reason: '', message: '' };
		errors = {};
		submitted = false;
	}

	const reasons = [
		'General question',
		'Personal banking',
		'Business banking',
		'Loans and credit',
		'Cards',
		'Wealth and retirement',
		'Report fraud',
		'Other'
	];

	const reasonOptions = reasons.map((reason) => ({ value: reason, label: reason }));
</script>

<Seo
	title="Contact BMU | We are here to help"
	description="Contact BMU by phone, email, or message. Visit the Sacramento flagship branch, get support, or report fraud. A real person will answer."
/>

<PageHero
	title="We are here to help."
	description="Questions about an account, a loan, or a business? Send a message or call us. A real person will answer."
>
	<Button href={contact.phone.href} variant="gold" size="lg">
		<Icon name="phone" size={18} />
		Call {contact.phone.display}
	</Button>
	<Button href={contact.email.href} variant="outline-light" size="lg">Email Support</Button>
</PageHero>

<section class="bg-cream-100 py-20 lg:py-24">
	<Container>
		<div class="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
			<div use:reveal>
				{#if submitted}
					<div
						class="rounded-card border border-gold-500/40 bg-cream-50 p-7 shadow-card sm:p-9"
						role="status"
						aria-live="polite"
					>
						<span
							class="flex h-12 w-12 items-center justify-center rounded-full bg-gold-100 text-gold-700"
						>
							<Icon name="check-circle" size={24} />
						</span>
						<h2 class="mt-5 text-3xl text-navy-900">Thanks, {firstName}.</h2>
						<p class="mt-3 text-base leading-7 text-muted">
							Your message is on its way. A BMU team member will reply within one business day.
						</p>
						<p class="mt-4 text-sm text-muted">
							Need help sooner? Call
							<a
								rel="external"
								href={contact.phone.href}
								class="font-semibold text-navy-900 hover:text-gold-700"
							>
								{contact.phone.display}
							</a>
							any time.
						</p>
						<Button variant="outline-dark" size="md" class="mt-7" onclick={resetForm}>
							Send Another Message
						</Button>
					</div>
				{:else}
					<form
						class="rounded-card border border-line bg-cream-50 p-6 shadow-card sm:p-8"
						onsubmit={handleSubmit}
						novalidate
					>
						<h2 class="text-2xl text-navy-900 sm:text-3xl">Send us a message</h2>
						<p class="mt-2 text-sm leading-6 text-muted">
							Tell us what you need. We reply within one business day, and faster if you call.
						</p>

						<div class="mt-7 grid gap-5 sm:grid-cols-2">
							<FormField label="Full name" for="name" required error={errors.name}>
								<input
									id="name"
									name="name"
									type="text"
									bind:value={form.name}
									class="{controlClass} {errors.name ? controlErrorClass : ''}"
									autocomplete="name"
									placeholder="Jordan Ellis"
									aria-invalid={errors.name ? 'true' : undefined}
									aria-describedby={errors.name ? 'name-error' : undefined}
								/>
							</FormField>

							<FormField label="Email address" for="email" required error={errors.email}>
								<input
									id="email"
									name="email"
									type="email"
									bind:value={form.email}
									class="{controlClass} {errors.email ? controlErrorClass : ''}"
									autocomplete="email"
									placeholder="jordan@example.com"
									aria-invalid={errors.email ? 'true' : undefined}
									aria-describedby={errors.email ? 'email-error' : undefined}
								/>
							</FormField>

							<FormField label="Phone number" for="phone" hint="Optional" error={errors.phone}>
								<input
									id="phone"
									name="phone"
									type="tel"
									bind:value={form.phone}
									class="{controlClass} {errors.phone ? controlErrorClass : ''}"
									autocomplete="tel"
									placeholder="(916) 555-0123"
									aria-invalid={errors.phone ? 'true' : undefined}
									aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
								/>
							</FormField>

							<FormField label="How can we help?" for="reason" required error={errors.reason}>
								<Select
									id="reason"
									name="reason"
									bind:value={form.reason}
									options={reasonOptions}
									placeholder="Choose a reason"
									ariaLabel="How can we help?"
									ariaDescribedby={errors.reason ? 'reason-error' : undefined}
									invalid={Boolean(errors.reason)}
								/>
							</FormField>

							<div class="sm:col-span-2">
								<FormField label="Message" for="message" required error={errors.message}>
									<textarea
										id="message"
										name="message"
										rows="5"
										bind:value={form.message}
										class="{controlClass} {errors.message ? controlErrorClass : ''}"
										placeholder="Tell us a little about what you need."
										aria-invalid={errors.message ? 'true' : undefined}
										aria-describedby={errors.message ? 'message-error' : undefined}></textarea>
								</FormField>
							</div>
						</div>

						<p class="mt-5 text-xs leading-5 text-muted">
							By sending a message, you agree to our
							<a
								href={resolve('privacy')}
								class="font-medium text-navy-900 underline decoration-gold-500 underline-offset-3"
							>
								Privacy Policy
							</a>. We will only use your details to respond.
						</p>

						<div class="mt-6 flex flex-wrap items-center gap-4">
							<Button type="submit" variant="primary" size="md">Send Message</Button>
							<p class="text-xs text-muted">We reply within one business day.</p>
						</div>
					</form>
				{/if}
			</div>

			<aside class="space-y-4" use:reveal={{ delay: 100 }}>
				<div class="rounded-card bg-navy-900 p-6 text-cream-50 sm:p-7">
					<h2 class="text-2xl">Get in touch</h2>
					<p class="mt-2 text-sm leading-6 text-cream-100/65">
						Have a question about your account or a service? Start here.
					</p>

					<div class="mt-6 space-y-5">
						<a rel="external" href={contact.phone.href} class="group flex items-start gap-3">
							<span
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream-50/10 text-gold-500"
							>
								<Icon name="phone" size={17} />
							</span>
							<span>
								<span class="block text-xs tracking-[0.12em] text-cream-100/45 uppercase"
									>Phone</span
								>
								<span
									class="mt-1 block text-sm font-semibold text-cream-50 group-hover:text-gold-500"
								>
									{contact.phone.display}
								</span>
								<span class="mt-0.5 block text-xs text-cream-100/55">Available 24/7</span>
							</span>
						</a>

						<a rel="external" href={contact.email.href} class="group flex items-start gap-3">
							<span
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream-50/10 text-gold-500"
							>
								<Icon name="mail" size={17} />
							</span>
							<span>
								<span class="block text-xs tracking-[0.12em] text-cream-100/45 uppercase"
									>Email</span
								>
								<span
									class="mt-1 block text-sm font-semibold text-cream-50 group-hover:text-gold-500"
								>
									{contact.email.display}
								</span>
								<span class="mt-0.5 block text-xs text-cream-100/55">Response within 24 hours</span>
							</span>
						</a>

						<div class="flex items-start gap-3">
							<span
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream-50/10 text-gold-500"
							>
								<Icon name="map-pin" size={17} />
							</span>
							<span>
								<span class="block text-xs tracking-[0.12em] text-cream-100/45 uppercase"
									>Visit</span
								>
								<span class="mt-1 block text-sm leading-6 text-cream-100/80">
									{contact.address.line1}, {contact.address.line2}<br />
									{contact.address.city}, {contact.address.state}
									{contact.address.zip}
								</span>
							</span>
						</div>
					</div>
				</div>

				<div class="rounded-card border border-line bg-cream-50 p-6">
					<h3 class="text-lg text-navy-900">Already a member?</h3>
					<p class="mt-2 text-sm leading-6 text-muted">
						Log in to send a secure message, check your accounts, or manage your card.
					</p>
					<Button href="/login" variant="outline-dark" size="sm" class="mt-5">
						Go to Online Banking
					</Button>
				</div>
			</aside>
		</div>
	</Container>
</section>

<section id="visit" class="scroll-mt-28 bg-cream-50 py-20 lg:py-24">
	<Container>
		<div class="grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
			<div use:reveal>
				<SectionHeading
					title="The Sacramento flagship."
					description="Stop by for help with an account, a loan question, or a conversation about what comes next."
				/>

				<div class="mt-8 grid gap-4 sm:grid-cols-2">
					<div class="rounded-card border border-line bg-cream-100 p-5">
						<Icon name="map-pin" size={19} class="text-gold-600" />
						<h3 class="mt-3 text-lg text-navy-900">Address</h3>
						<p class="mt-2 text-sm leading-6 text-muted">
							{contact.address.line1}, {contact.address.line2}<br />
							{contact.address.city}, {contact.address.state}
							{contact.address.zip}
						</p>
					</div>

					<div class="rounded-card border border-line bg-cream-100 p-5">
						<Icon name="clock" size={19} class="text-gold-600" />
						<h3 class="mt-3 text-lg text-navy-900">Hours</h3>
						<div class="mt-2 space-y-1 text-sm leading-6 text-muted">
							{#each contact.hours as entry (entry.days)}
								<p>{entry.days}: {entry.hours}</p>
							{/each}
						</div>
					</div>

					<div class="rounded-card border border-line bg-cream-100 p-5">
						<Icon name="landmark" size={19} class="text-gold-600" />
						<h3 class="mt-3 text-lg text-navy-900">ATM access</h3>
						<p class="mt-2 text-sm leading-6 text-muted">
							The lobby ATM is available 24/7. Drive-through ATM access is open during branch hours.
						</p>
					</div>

					<div class="rounded-card border border-line bg-cream-100 p-5">
						<Icon name="car" size={19} class="text-gold-600" />
						<h3 class="mt-3 text-lg text-navy-900">Parking</h3>
						<p class="mt-2 text-sm leading-6 text-muted">
							Free parking behind the building. The Sacramento Valley Station is a two-block walk.
						</p>
					</div>
				</div>
			</div>

			<div
				class="relative overflow-hidden rounded-3xl bg-navy-900 p-8 text-cream-50 shadow-soft sm:p-10"
				use:reveal={{ delay: 100 }}
			>
				<div
					class="pointer-events-none absolute -right-12 -bottom-12 h-48 w-48 rounded-full border border-gold-500/20"
				></div>
				<div
					class="pointer-events-none absolute -right-4 -bottom-4 h-32 w-32 rounded-full bg-gold-500/10 blur-2xl"
				></div>

				<h2 class="text-3xl leading-tight">Riverfront</h2>
				<p class="mt-3 text-sm leading-6 text-cream-100/70">
					Our home branch in the Riverfront district, two blocks from the Sacramento Valley Station.
				</p>

				<div class="mt-8 border-t border-cream-50/10 pt-6">
					<p class="text-xs tracking-[0.14em] text-cream-100/45 uppercase">Branch hours</p>
					<div class="mt-3 space-y-2 text-sm">
						{#each contact.hours as entry (entry.days)}
							<div class="flex items-center justify-between gap-4">
								<span class="text-cream-100/70">{entry.days}</span>
								<span class="font-medium text-cream-50">{entry.hours}</span>
							</div>
						{/each}
					</div>
				</div>

				<div class="mt-7">
					<a
						rel="external"
						href={contact.phone.href}
						class="inline-flex items-center gap-2 text-sm font-semibold text-gold-500 hover:text-gold-100"
					>
						<Icon name="phone" size={16} />
						Call the branch
					</a>
				</div>
			</div>
		</div>
	</Container>
</section>

<section id="security" class="scroll-mt-28 bg-cream-100 py-20 lg:py-24">
	<Container>
		<div class="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
			<div use:reveal>
				<SectionHeading
					title="If something looks wrong, call us."
					description="Fraud can happen to anyone. The sooner you tell us, the faster we can help protect your money."
				/>
				<a
					rel="external"
					href={contact.phone.href}
					class="mt-6 inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-3 text-sm font-semibold text-cream-50 hover:bg-navy-800"
				>
					<Icon name="phone" size={17} class="text-gold-500" />
					Call {contact.phone.display}
				</a>
			</div>

			<div class="grid gap-4 sm:grid-cols-2" use:reveal={{ delay: 100 }}>
				<div class="rounded-card border border-line bg-cream-50 p-5">
					<Icon name="shield-check" size={20} class="text-gold-600" />
					<h3 class="mt-3 text-lg text-navy-900">Report fraud</h3>
					<p class="mt-2 text-sm leading-6 text-muted">
						Call us any time. We can freeze your card, review recent activity, and start a claim.
					</p>
				</div>

				<div class="rounded-card border border-line bg-cream-50 p-5">
					<Icon name="lock" size={20} class="text-gold-600" />
					<h3 class="mt-3 text-lg text-navy-900">Lock your card</h3>
					<p class="mt-2 text-sm leading-6 text-muted">
						Use the BMU app to lock and unlock your card instantly, without waiting for business
						hours.
					</p>
				</div>

				<div class="rounded-card border border-line bg-cream-50 p-5">
					<Icon name="mail" size={20} class="text-gold-600" />
					<h3 class="mt-3 text-lg text-navy-900">Check the sender</h3>
					<p class="mt-2 text-sm leading-6 text-muted">
						BMU will never ask for your password, PIN, or full Social Security number by email or
						text.
					</p>
				</div>

				<div class="rounded-card border border-line bg-cream-50 p-5">
					<Icon name="users" size={20} class="text-gold-600" />
					<h3 class="mt-3 text-lg text-navy-900">Talk to a person</h3>
					<p class="mt-2 text-sm leading-6 text-muted">
						Our support team is available 24/7. You will reach a real person, not a phone tree.
					</p>
				</div>
			</div>
		</div>
	</Container>
</section>
