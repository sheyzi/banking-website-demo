<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { User } from '@supabase/supabase-js';
	import Logo from '#lib/components/brand/Logo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';
	import type { KycSummary, Profile } from '#lib/types';
	import { getInitials } from '#lib/utils/format';

	type DashboardPath =
		| 'dashboard'
		| 'dashboard/transactions'
		| 'dashboard/transfers'
		| 'dashboard/transfers/local'
		| 'dashboard/transfers/international'
		| 'dashboard/deposit'
		| 'dashboard/kyc'
		| 'dashboard/settings'
		| 'dashboard/settings/password'
		| 'dashboard/settings/pin'
		| 'dashboard/support';

	interface NavItem {
		label: string;
		href: DashboardPath;
		icon: IconName;
	}

	interface NavSection {
		label: string;
		items: NavItem[];
	}

	interface Props {
		user: User;
		profile: Profile | null;
		kyc: KycSummary;
	}

	let { user, profile, kyc }: Props = $props();

	const sections: NavSection[] = [
		{
			label: 'Main',
			items: [
				{ label: 'Dashboard', href: 'dashboard', icon: 'layout-dashboard' },
				{ label: 'Transactions', href: 'dashboard/transactions', icon: 'chart' }
			]
		},
		{
			label: 'Transfers',
			items: [
				{ label: 'Local Transfer', href: 'dashboard/transfers/local', icon: 'send' },
				{ label: 'International', href: 'dashboard/transfers/international', icon: 'globe' },
				{ label: 'Deposit', href: 'dashboard/deposit', icon: 'download' }
			]
		},
		{
			label: 'Account',
			items: [
				{ label: 'Identity Verification', href: 'dashboard/kyc', icon: 'shield-check' },
				{ label: 'Settings', href: 'dashboard/settings', icon: 'settings' },
				{ label: 'Support', href: 'dashboard/support', icon: 'help-circle' }
			]
		}
	];

	const displayName = $derived(
		profile?.full_name ?? user.user_metadata?.full_name ?? user.email ?? 'BMU member'
	);
	const initials = $derived(getInitials(displayName));

	function isActive(href: DashboardPath) {
		const target = `/${href}`;

		if (href === 'dashboard') return page.url.pathname === target;

		return page.url.pathname === target || page.url.pathname.startsWith(`${target}/`);
	}
</script>

<aside
	class="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-cream-50/10 bg-navy-950 lg:flex"
>
	<div class="flex h-20 shrink-0 items-center border-b border-cream-50/10 px-6">
		<a href={resolve('dashboard')} aria-label="BMU dashboard">
			<Logo tone="light" size="sm" />
		</a>
	</div>

	<nav class="flex-1 overflow-y-auto px-4 py-6" aria-label="Dashboard">
		<div class="space-y-7">
			{#each sections as section (section.label)}
				<div>
					<p class="px-3 text-[0.6rem] font-semibold tracking-[0.18em] text-gold-500/70 uppercase">
						{section.label}
					</p>
					<ul class="mt-2 space-y-1">
						{#each section.items as item (item.href)}
							<li>
								<a
									href={resolve(item.href)}
									aria-current={isActive(item.href) ? 'page' : undefined}
									class="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition {isActive(
										item.href
									)
										? 'bg-cream-50/10 text-cream-50'
										: 'text-cream-100/60 hover:bg-cream-50/5 hover:text-cream-50'}"
								>
									<Icon
										name={item.icon}
										size={18}
										class="{isActive(item.href)
											? 'text-gold-500'
											: 'text-cream-100/45 group-hover:text-gold-500'} transition"
									/>
									{item.label}
									{#if item.href === 'dashboard/kyc' && kyc.status !== 'approved'}
										<span
											class="ml-auto h-1.5 w-1.5 rounded-full {kyc.status === 'rejected'
												? 'bg-red-500'
												: 'bg-gold-500'}"
											aria-hidden="true"
										></span>
									{/if}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	</nav>

	<div class="shrink-0 border-t border-cream-50/10 p-4">
		<div class="rounded-xl border border-cream-50/10 bg-cream-50/5 p-3">
			<div class="flex items-center gap-3">
				<span
					class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-500 text-sm font-semibold text-navy-950"
				>
					{initials}
				</span>
				<div class="min-w-0 flex-1">
					<p class="truncate text-sm font-semibold text-cream-50">{displayName}</p>
					<p class="truncate text-xs text-cream-100/50">{user.email}</p>
				</div>
				<form method="POST" action="/logout">
					<button
						type="submit"
						class="flex h-8 w-8 items-center justify-center rounded-lg text-cream-100/50 transition hover:bg-cream-50/10 hover:text-gold-500"
						aria-label="Sign out"
					>
						<Icon name="log-out" size={16} />
					</button>
				</form>
			</div>
		</div>
	</div>
</aside>
