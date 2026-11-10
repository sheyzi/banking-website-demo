<script lang="ts">
	import { page } from '$app/state';
	import DashboardMobileNav from '#lib/components/dashboard/DashboardMobileNav.svelte';
	import DashboardSidebar from '#lib/components/dashboard/DashboardSidebar.svelte';
	import DashboardTopbar from '#lib/components/dashboard/DashboardTopbar.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const titles: Record<string, string> = {
		'/dashboard': 'Dashboard',
		'/dashboard/transactions': 'Transactions',
		'/dashboard/transfers': 'Transfers',
		'/dashboard/transfers/local': 'Local Transfer',
		'/dashboard/transfers/international': 'International',
		'/dashboard/deposit': 'Deposit',
		'/dashboard/kyc': 'Identity Verification',
		'/dashboard/settings': 'Settings',
		'/dashboard/settings/password': 'Password Settings',
		'/dashboard/settings/pin': 'Transaction PIN',
		'/dashboard/support': 'Support'
	};

	const firstName = $derived(
		(data.profile?.full_name ?? data.user?.user_metadata?.full_name ?? '')
			.split(' ')
			.filter(Boolean)[0] ?? 'there'
	);
	const title = $derived(titles[page.url.pathname] ?? 'Dashboard');
	const subtitle = $derived(
		page.url.pathname === '/dashboard'
			? `Welcome back, ${firstName}`
			: page.url.pathname.startsWith('/dashboard/settings')
				? 'Manage your profile and security settings'
				: page.url.pathname === '/dashboard/support'
					? 'We are here to help'
					: page.url.pathname === '/dashboard/deposit'
						? 'Fund your account and track pending deposits'
						: page.url.pathname === '/dashboard/transactions'
							? 'Review every completed and pending transaction'
							: page.url.pathname === '/dashboard/transfers/local'
								? 'Send money to another U.S. bank'
								: page.url.pathname === '/dashboard/transfers/international'
									? 'Send a SWIFT wire abroad'
									: page.url.pathname === '/dashboard/transfers'
										? 'Move money with BMU'
										: page.url.pathname === '/dashboard/kyc'
											? 'Verify your identity to unlock transfers'
											: 'Your BMU account at a glance'
	);
</script>

{#if data.user}
	<a
		href="#dashboard-main"
		class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream-50"
	>
		Skip to content
	</a>

	<div class="min-h-screen bg-cream-50 lg:pl-64">
		<DashboardSidebar user={data.user} profile={data.profile} kyc={data.kyc} />

		<div class="flex min-h-screen flex-col">
			<DashboardTopbar {title} {subtitle} user={data.user} profile={data.profile} />

			<main id="dashboard-main" class="flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-10">
				{@render children()}
			</main>
		</div>

		<DashboardMobileNav />
	</div>
{/if}
