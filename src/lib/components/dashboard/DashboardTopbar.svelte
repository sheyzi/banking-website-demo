<script lang="ts">
	import { resolve } from '$app/paths';
	import type { User } from '@supabase/supabase-js';
	import { toast } from 'svelte-sonner';
	import Logo from '#lib/components/brand/Logo.svelte';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Profile } from '#lib/types';
	import { getInitials } from '#lib/utils/format';

	interface Props {
		title: string;
		subtitle: string;
		user: User;
		profile: Profile | null;
	}

	let { title, subtitle, user, profile }: Props = $props();

	const displayName = $derived(
		profile?.full_name ?? user.user_metadata?.full_name ?? user.email ?? 'BMU member'
	);
	const initials = $derived(getInitials(displayName));

	function showNotifications() {
		toast.custom(BmuToast, {
			componentProps: {
				title: 'No new notifications.',
				description: 'You are all caught up.'
			},
			duration: 3500
		});
	}
</script>

<header class="sticky top-0 z-30 border-b border-cream-50/10 bg-navy-950">
	<div class="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
		<div class="flex min-w-0 items-center gap-3">
			<a href={resolve('dashboard')} class="lg:hidden" aria-label="BMU dashboard">
				<Logo tone="light" size="sm" showWordmark={false} />
			</a>
			<div class="hidden min-w-0 lg:block">
				<p class="truncate font-serif text-2xl text-cream-50">{title}</p>
				<p class="mt-0.5 truncate text-sm text-cream-100/50">{subtitle}</p>
			</div>
			<p class="truncate font-serif text-xl text-cream-50 lg:hidden">{title}</p>
		</div>

		<div class="flex shrink-0 items-center gap-1.5 sm:gap-3">
			<button
				type="button"
				class="relative flex h-10 w-10 items-center justify-center rounded-lg text-cream-100/70 transition hover:bg-cream-50/10 hover:text-gold-500"
				aria-label="Notifications"
				onclick={showNotifications}
			>
				<Icon name="bell" size={19} />
				<span class="absolute top-2 right-2.5 h-1.5 w-1.5 rounded-full bg-gold-500"></span>
			</button>

			<a
				href={resolve('dashboard/settings')}
				class="hidden h-10 w-10 items-center justify-center rounded-lg text-cream-100/70 transition hover:bg-cream-50/10 hover:text-gold-500 sm:flex"
				aria-label="Settings"
			>
				<Icon name="settings" size={19} />
			</a>

			<details class="group relative">
				<summary
					class="flex cursor-pointer list-none items-center gap-2.5 rounded-lg p-1.5 transition hover:bg-cream-50/5 sm:pr-2.5 [&::-webkit-details-marker]:hidden"
				>
					<span
						class="flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-xs font-semibold text-navy-950"
					>
						{initials}
					</span>
					<span class="hidden text-left sm:block">
						<span class="block max-w-36 truncate text-sm font-semibold text-cream-50">
							{displayName}
						</span>
						<span class="block max-w-44 truncate text-xs text-cream-100/50">{user.email}</span>
					</span>
					<Icon
						name="chevron-down"
						size={14}
						class="hidden text-cream-100/40 transition group-open:rotate-180 sm:block"
					/>
				</summary>

				<div
					class="absolute top-full right-0 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-cream-50 p-1.5 text-navy-900 shadow-soft"
				>
					<div class="border-b border-line px-3 py-2.5">
						<p class="truncate text-sm font-semibold">{displayName}</p>
						<p class="mt-0.5 truncate text-xs text-muted">{user.email}</p>
					</div>
					<a
						href={resolve('dashboard/settings')}
						class="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-cream-100"
					>
						<Icon name="user" size={16} class="text-gold-600" />
						Profile settings
					</a>
					<form method="POST" action="/logout">
						<button
							type="submit"
							class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-700 transition hover:bg-red-50"
						>
							<Icon name="log-out" size={16} />
							Sign out
						</button>
					</form>
				</div>
			</details>
		</div>
	</div>
</header>
