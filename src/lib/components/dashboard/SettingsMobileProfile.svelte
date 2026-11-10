<script lang="ts">
	import { resolve } from '$app/paths';
	import type { User } from '@supabase/supabase-js';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';
	import { kycStatusLabels } from '#lib/data/kyc';
	import type { KycSummary, Profile } from '#lib/types';
	import { getInitials } from '#lib/utils/format';

	interface Props {
		user: User;
		profile: Profile | null;
		kyc: KycSummary;
	}

	let { user, profile, kyc }: Props = $props();

	const displayName = $derived(
		profile?.full_name ?? user.user_metadata?.full_name ?? user.email ?? 'BMU member'
	);
	const initials = $derived(getInitials(displayName));
	const accountNumber = $derived(profile?.account_number ?? 'Not assigned');

	const links: {
		label: string;
		description: string;
		href:
			| 'dashboard/kyc'
			| 'dashboard/settings'
			| 'dashboard/settings/password'
			| 'dashboard/settings/pin';
		icon: IconName;
	}[] = $derived([
		{
			label: 'Identity Verification',
			description: kycStatusLabels[kyc.status],
			href: 'dashboard/kyc',
			icon: 'shield-check'
		},
		{
			label: 'Profile Information',
			description: 'Name, contact details, and address',
			href: 'dashboard/settings',
			icon: 'user'
		},
		{
			label: 'Password Settings',
			description: 'Update your sign-in password',
			href: 'dashboard/settings/password',
			icon: 'lock'
		},
		{
			label: 'Transaction PIN',
			description: 'Change your 6-digit PIN',
			href: 'dashboard/settings/pin',
			icon: 'shield-check'
		}
	]);
</script>

<div class="space-y-4 lg:hidden">
	<div
		class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 p-6 text-center text-cream-50 shadow-soft"
	>
		<div
			class="pointer-events-none absolute -top-14 -right-10 h-40 w-40 rounded-full bg-gold-500/20 blur-2xl"
		></div>
		<div class="relative">
			<span
				class="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold-500/40 bg-gold-500 font-serif text-xl text-navy-950"
			>
				{initials}
			</span>
			<p class="mt-4 text-xl font-semibold text-cream-50">{displayName}</p>
			<p class="mt-1 font-mono text-xs tracking-[0.06em] text-cream-100/55">
				Account #{accountNumber}
			</p>
		</div>
	</div>

	<div class="overflow-hidden rounded-card border border-line bg-cream-50 shadow-card">
		{#each links as link (link.href)}
			<a
				href={resolve(link.href)}
				class="flex items-center gap-3 border-b border-line px-4 py-3.5 transition last:border-b-0 hover:bg-cream-100"
			>
				<span
					class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream-100 text-navy-800"
				>
					<Icon name={link.icon} size={17} />
				</span>
				<span class="min-w-0 flex-1">
					<span class="block text-sm font-semibold text-navy-900">{link.label}</span>
					<span class="mt-0.5 block text-xs text-muted">{link.description}</span>
				</span>
				<Icon name="chevron-right" size={16} class="shrink-0 text-muted" />
			</a>
		{/each}
	</div>

	<div class="rounded-card border border-line bg-cream-100 p-4">
		<a
			href={resolve('dashboard/support')}
			class="flex items-center gap-3 text-sm font-semibold text-navy-900"
		>
			<span class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500">
				<Icon name="help-circle" size={17} />
			</span>
			<span class="flex-1">Need assistance?</span>
			<Icon name="chevron-right" size={16} class="text-muted" />
		</a>
	</div>

	<form method="POST" action="/logout">
		<button
			type="submit"
			class="flex w-full items-center justify-center gap-2 rounded-card border border-line bg-cream-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50"
		>
			<Icon name="log-out" size={16} />
			Sign Out
		</button>
	</form>
</div>
