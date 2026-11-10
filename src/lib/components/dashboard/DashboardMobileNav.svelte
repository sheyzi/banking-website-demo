<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';

	type MobilePath =
		| 'dashboard/transactions'
		| 'dashboard/transfers'
		| 'dashboard'
		| 'dashboard/deposit'
		| 'dashboard/settings';

	interface Tab {
		label: string;
		href: MobilePath;
		icon: IconName;
	}

	const tabs: Tab[] = [
		{ label: 'Activity', href: 'dashboard/transactions', icon: 'chart' },
		{ label: 'Transfer', href: 'dashboard/transfers', icon: 'send' },
		{ label: 'Home', href: 'dashboard', icon: 'layout-dashboard' },
		{ label: 'Deposit', href: 'dashboard/deposit', icon: 'download' },
		{ label: 'Profile', href: 'dashboard/settings', icon: 'user' }
	];

	function isActive(href: MobilePath) {
		const target = `/${href}`;

		if (href === 'dashboard') return page.url.pathname === target;

		return page.url.pathname === target || page.url.pathname.startsWith(`${target}/`);
	}
</script>

<nav
	class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
	aria-label="Mobile dashboard"
>
	<div class="grid grid-cols-5">
		{#each tabs as tab (tab.href)}
			<a
				href={resolve(tab.href)}
				aria-current={isActive(tab.href) ? 'page' : undefined}
				class="flex flex-col items-center gap-1 px-1 py-2.5 text-[0.62rem] font-semibold transition {isActive(
					tab.href
				)
					? 'text-gold-700'
					: 'text-muted hover:text-navy-900'}"
			>
				<span
					class="flex h-8 w-8 items-center justify-center rounded-lg transition {isActive(tab.href)
						? 'bg-navy-900 text-gold-500'
						: 'text-muted'}"
				>
					<Icon name={tab.icon} size={18} />
				</span>
				{tab.label}
			</a>
		{/each}
	</div>
</nav>
