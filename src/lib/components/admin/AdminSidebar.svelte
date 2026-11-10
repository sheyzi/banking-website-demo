<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '#lib/components/brand/Logo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';
	import type { AdminCounts, AdminProfile } from '#lib/types';
	import { getInitials } from '#lib/utils/format';

	type AdminPath =
		| 'admin'
		| 'admin/kyc'
		| 'admin/deposits'
		| 'admin/transfers'
		| 'admin/members'
		| 'admin/settings'
		| 'admin/settings/contact';

	interface NavItem {
		label: string;
		href: AdminPath;
		icon: IconName;
		badge?: keyof Pick<
			AdminCounts,
			'pending_kyc_count' | 'pending_deposit_count' | 'pending_transfer_count'
		>;
	}

	interface NavSection {
		label: string;
		items: NavItem[];
	}

	interface Props {
		admin: AdminProfile;
		email: string;
		counts: AdminCounts;
	}

	let { admin, email, counts }: Props = $props();

	const sections: NavSection[] = [
		{
			label: 'Workspace',
			items: [
				{ label: 'Overview', href: 'admin', icon: 'layout-dashboard', badge: 'pending_kyc_count' },
				{ label: 'Members', href: 'admin/members', icon: 'users' }
			]
		},
		{
			label: 'Approvals',
			items: [
				{
					label: 'Identity verification',
					href: 'admin/kyc',
					icon: 'shield-check',
					badge: 'pending_kyc_count'
				},
				{
					label: 'Deposits',
					href: 'admin/deposits',
					icon: 'download',
					badge: 'pending_deposit_count'
				},
				{
					label: 'Transfers',
					href: 'admin/transfers',
					icon: 'send',
					badge: 'pending_transfer_count'
				}
			]
		},
		{
			label: 'Administration',
			items: [
				{ label: 'Contact details', href: 'admin/settings/contact', icon: 'mail' },
				{ label: 'Deposit settings', href: 'admin/settings', icon: 'settings' }
			]
		}
	];

	const displayName = $derived(admin.full_name ?? 'BMU Admin');
	const initials = $derived(getInitials(displayName));

	function isActive(href: AdminPath) {
		const target = `/${href}`;

		if (href === 'admin' || href === 'admin/settings') return page.url.pathname === target;

		return page.url.pathname === target || page.url.pathname.startsWith(`${target}/`);
	}

	function badgeCount(item: NavItem) {
		if (!item.badge) return 0;

		if (item.href === 'admin') {
			return (
				counts.pending_kyc_count + counts.pending_deposit_count + counts.pending_transfer_count
			);
		}

		return counts[item.badge];
	}
</script>

<aside
	class="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-cream-50/10 bg-navy-950 lg:flex"
>
	<div class="flex h-20 shrink-0 flex-col justify-center gap-2 border-b border-cream-50/10 px-6">
		<a href={resolve('admin')} aria-label="BMU admin console">
			<Logo tone="light" size="sm" />
		</a>
		<span
			class="inline-flex w-fit items-center gap-1.5 text-[0.58rem] font-semibold tracking-[0.18em] text-gold-500 uppercase"
		>
			<span class="h-1 w-1 rounded-full bg-gold-500"></span>
			Admin console
		</span>
	</div>

	<nav class="flex-1 overflow-y-auto px-4 py-6" aria-label="Admin console">
		<div class="space-y-7">
			{#each sections as section (section.label)}
				<div>
					<p class="px-3 text-[0.6rem] font-semibold tracking-[0.18em] text-gold-500/70 uppercase">
						{section.label}
					</p>
					<ul class="mt-2 space-y-1">
						{#each section.items as item (item.href)}
							{@const count = badgeCount(item)}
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
									<span class="min-w-0 flex-1 truncate">{item.label}</span>
									{#if count > 0}
										<span
											class="rounded-full bg-gold-500 px-1.5 py-0.5 text-[0.62rem] font-bold text-navy-950"
										>
											{count > 99 ? '99+' : count}
										</span>
									{/if}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>

		<div class="mt-8 rounded-xl border border-cream-50/10 bg-cream-50/5 p-3.5">
			<div class="flex items-center gap-2 text-gold-500">
				<Icon name="lock" size={14} />
				<p class="text-[0.62rem] font-semibold tracking-[0.12em] uppercase">Restricted area</p>
			</div>
			<p class="mt-2 text-xs leading-5 text-cream-100/55">
				Approvals and rejections are recorded against your admin account.
			</p>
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
					<p class="truncate text-xs text-cream-100/50">{email}</p>
				</div>
				<form method="POST" action="/admin/logout">
					<button
						type="submit"
						class="flex h-8 w-8 items-center justify-center rounded-lg text-cream-100/50 transition hover:bg-cream-50/10 hover:text-gold-500"
						aria-label="Sign out of the admin console"
					>
						<Icon name="log-out" size={16} />
					</button>
				</form>
			</div>
		</div>
	</div>
</aside>
