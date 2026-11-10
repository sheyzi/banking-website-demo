<script lang="ts">
	import { page } from '$app/state';
	import AdminMobileNav from '#lib/components/admin/AdminMobileNav.svelte';
	import AdminSidebar from '#lib/components/admin/AdminSidebar.svelte';
	import AdminTopbar from '#lib/components/admin/AdminTopbar.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const pendingTotal = $derived(
		data.counts.pending_kyc_count +
			data.counts.pending_deposit_count +
			data.counts.pending_transfer_count
	);

	const header = $derived.by(() => {
		const path = page.url.pathname;

		if (path === '/admin') {
			return {
				title: 'Approvals overview',
				subtitle: 'Everything waiting on a banker decision'
			};
		}

		if (path.startsWith('/admin/kyc/')) {
			return { title: 'KYC review', subtitle: 'Application details and uploaded documents' };
		}

		if (path.startsWith('/admin/deposits/')) {
			return { title: 'Deposit review', subtitle: 'Payment details and proof' };
		}

		if (path.startsWith('/admin/transfers/')) {
			return { title: 'Transfer review', subtitle: 'Beneficiary details and held funds' };
		}

		if (path.startsWith('/admin/kyc')) {
			return {
				title: 'Identity verification',
				subtitle: 'Review KYC applications before transfers unlock'
			};
		}

		if (path.startsWith('/admin/deposits')) {
			return { title: 'Deposits', subtitle: 'Confirm incoming deposits and payment proofs' };
		}

		if (path.startsWith('/admin/transfers')) {
			return { title: 'Transfers', subtitle: 'Release or return outgoing transfer holds' };
		}

		if (path.startsWith('/admin/members/')) {
			return { title: 'Member details', subtitle: 'Profile, balances, and account access' };
		}

		if (path.startsWith('/admin/members')) {
			return { title: 'Members', subtitle: 'Search accounts and manage member access' };
		}

		if (path.startsWith('/admin/settings/contact')) {
			return { title: 'Contact details', subtitle: 'Email, phone, and mailing address' };
		}

		if (path.startsWith('/admin/settings')) {
			return { title: 'Deposit settings', subtitle: 'Bank details, wallets, and live rates' };
		}

		return { title: 'Admin console', subtitle: 'BMU Bank operations' };
	});
</script>

<a
	href="#admin-main"
	class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream-50"
>
	Skip to content
</a>

<div class="min-h-screen bg-cream-50 lg:pl-64">
	<AdminSidebar admin={data.admin} email={data.adminEmail} counts={data.counts} />

	<div class="flex min-h-screen flex-col">
		<AdminTopbar
			title={header.title}
			subtitle={header.subtitle}
			admin={data.admin}
			email={data.adminEmail}
			{pendingTotal}
		/>

		<main id="admin-main" class="flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-10">
			{#if data.countsError}
				<div
					class="mx-auto mb-4 flex max-w-7xl items-start gap-2.5 rounded-lg border border-gold-500/40 bg-gold-100/60 px-4 py-3 text-sm text-gold-700"
					role="status"
				>
					<Icon name="alert-triangle" size={16} class="mt-0.5 shrink-0" />
					<p>Live pending counts are unavailable right now. Queue pages still show their items.</p>
				</div>
			{/if}

			{@render children()}
		</main>
	</div>

	<AdminMobileNav counts={data.counts} />
</div>
