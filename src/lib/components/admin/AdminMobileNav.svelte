<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';
	import type { AdminCounts } from '#lib/types';

	type AdminTabPath =
		'admin' | 'admin/kyc' | 'admin/deposits' | 'admin/transfers' | 'admin/members';

	interface Tab {
		label: string;
		href: AdminTabPath;
		icon: IconName;
		badge?: keyof Pick<
			AdminCounts,
			'pending_kyc_count' | 'pending_deposit_count' | 'pending_transfer_count'
		>;
	}

	interface Props {
		counts: AdminCounts;
	}

	let { counts }: Props = $props();

	const tabs: Tab[] = [
		{ label: 'Overview', href: 'admin', icon: 'layout-dashboard', badge: 'pending_kyc_count' },
		{ label: 'KYC', href: 'admin/kyc', icon: 'shield-check', badge: 'pending_kyc_count' },
		{ label: 'Deposits', href: 'admin/deposits', icon: 'download', badge: 'pending_deposit_count' },
		{ label: 'Transfers', href: 'admin/transfers', icon: 'send', badge: 'pending_transfer_count' },
		{ label: 'Members', href: 'admin/members', icon: 'users' }
	];

	function countFor(tab: Tab) {
		if (tab.href === 'admin') {
			return (
				counts.pending_kyc_count + counts.pending_deposit_count + counts.pending_transfer_count
			);
		}

		return tab.badge ? counts[tab.badge] : 0;
	}

	function isActive(href: AdminTabPath) {
		const target = `/${href}`;

		if (href === 'admin') return page.url.pathname === target;

		return page.url.pathname === target || page.url.pathname.startsWith(`${target}/`);
	}
</script>

<nav
	class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
	aria-label="Admin console"
>
	<div class="grid grid-cols-5">
		{#each tabs as tab (tab.href)}
			{@const count = countFor(tab)}
			<a
				href={resolve(tab.href)}
				aria-current={isActive(tab.href) ? 'page' : undefined}
				class="relative flex flex-col items-center gap-1 px-1 py-2.5 text-[0.62rem] font-semibold transition {isActive(
					tab.href
				)
					? 'text-gold-700'
					: 'text-muted hover:text-navy-900'}"
			>
				<span
					class="relative flex h-8 w-8 items-center justify-center rounded-lg transition {isActive(
						tab.href
					)
						? 'bg-navy-900 text-gold-500'
						: 'text-muted'}"
				>
					<Icon name={tab.icon} size={18} />
					{#if count > 0}
						<span
							class="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-500 px-1 text-[0.55rem] font-bold text-navy-950"
						>
							{count > 9 ? '9+' : count}
						</span>
					{/if}
				</span>
				{tab.label}
			</a>
		{/each}
	</div>
</nav>
