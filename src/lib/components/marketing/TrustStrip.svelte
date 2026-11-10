<script lang="ts">
	import Container from '#lib/components/ui/Container.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { site } from '#lib/data/site';
	import { getSiteContact } from '#lib/site-contact';

	const contact = getSiteContact();
</script>

<section class="border-b border-line bg-cream-50">
	<Container>
		<dl class="grid sm:grid-cols-3">
			<div
				class="flex items-center gap-3.5 border-b border-line py-4 sm:border-r sm:border-b-0 sm:pr-5"
			>
				<Icon name="landmark" size={19} class="shrink-0 text-gold-600" />
				<div>
					<dt class="text-[0.62rem] font-semibold tracking-[0.16em] text-muted uppercase">
						Routing #
					</dt>
					<dd class="mt-0.5 text-sm font-semibold text-navy-900">{site.routingNumber}</dd>
				</div>
			</div>
			<div
				class="flex items-center gap-3.5 border-b border-line py-4 sm:border-r sm:border-b-0 sm:px-5"
			>
				<Icon name="clock" size={19} class="shrink-0 text-gold-600" />
				<div>
					<dt class="text-[0.62rem] font-semibold tracking-[0.16em] text-muted uppercase">
						Branch Hours
					</dt>
					<dd class="mt-0.5 text-sm font-semibold text-navy-900">Mon-Fri 9-5, Sat 9-1</dd>
				</div>
			</div>
			<div class="flex items-center gap-3.5 py-4 sm:pl-5">
				<Icon name="phone" size={19} class="shrink-0 text-gold-600" />
				<div>
					<dt class="text-[0.62rem] font-semibold tracking-[0.16em] text-muted uppercase">
						24/7 Support
					</dt>
					<dd class="mt-0.5 text-sm font-semibold text-navy-900">{contact.phone.display}</dd>
				</div>
			</div>
		</dl>
	</Container>
</section>
