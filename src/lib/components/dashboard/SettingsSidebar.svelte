<script lang="ts">
	import { resolve } from '$app/paths';
	import type { User } from '@supabase/supabase-js';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';
	import type { Profile } from '#lib/types';
	import { getInitials } from '#lib/utils/format';

	type SettingsSection = 'profile' | 'password' | 'pin';

	interface Props {
		user: User;
		profile: Profile | null;
		active: SettingsSection;
	}

	let { user, profile, active }: Props = $props();

	const displayName = $derived(
		profile?.full_name ?? user.user_metadata?.full_name ?? user.email ?? 'BMU member'
	);
	const initials = $derived(getInitials(displayName));
	const accountNumber = $derived(profile?.account_number ?? 'Not assigned');

	const items: {
		label: string;
		href: 'dashboard/settings' | 'dashboard/settings/password' | 'dashboard/settings/pin';
		icon: IconName;
		section: SettingsSection;
	}[] = [
		{
			label: 'Profile Information',
			href: 'dashboard/settings',
			icon: 'user',
			section: 'profile'
		},
		{
			label: 'Password Settings',
			href: 'dashboard/settings/password',
			icon: 'lock',
			section: 'password'
		},
		{
			label: 'Transaction PIN',
			href: 'dashboard/settings/pin',
			icon: 'shield-check',
			section: 'pin'
		}
	];
</script>

<div class="space-y-4">
	<div class="overflow-hidden rounded-card border border-line bg-cream-50 shadow-card">
		<div
			class="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 px-6 py-7 text-center"
		>
			<div
				class="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-gold-500/20 blur-2xl"
			></div>
			<div class="relative">
				<span
					class="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold-500/40 bg-gold-500 font-serif text-xl text-navy-950"
				>
					{initials}
				</span>
				<p class="mt-4 text-lg font-semibold text-cream-50">{displayName}</p>
				<p class="mt-1 font-mono text-xs tracking-[0.06em] text-cream-100/55">
					Account #{accountNumber}
				</p>
			</div>
		</div>

		<nav class="p-2" aria-label="Settings">
			<ul class="space-y-1">
				{#each items as item (item.section)}
					<li>
						<a
							href={resolve(item.href)}
							aria-current={active === item.section ? 'page' : undefined}
							class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition {active ===
							item.section
								? 'bg-navy-900 text-cream-50'
								: 'text-navy-800 hover:bg-cream-100'}"
						>
							<Icon
								name={item.icon}
								size={17}
								class={active === item.section ? 'text-gold-500' : 'text-muted'}
							/>
							{item.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	</div>

	<div class="rounded-card border border-line bg-cream-100 p-5">
		<div class="flex items-start gap-3">
			<span
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
			>
				<Icon name="help-circle" size={17} />
			</span>
			<div>
				<p class="text-sm font-semibold text-navy-900">Need assistance?</p>
				<p class="mt-1 text-xs leading-5 text-muted">
					A BMU banker can help with your profile or security settings.
				</p>
				<a
					href={resolve('dashboard/support')}
					class="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold-700 hover:text-navy-900"
				>
					Contact support
					<Icon name="arrow-right" size={13} />
				</a>
			</div>
		</div>
	</div>
</div>
