<script lang="ts">
	import { resolve } from '$app/paths';
	import Logo from '#lib/components/brand/Logo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { AdminProfile } from '#lib/types';
	import { getInitials } from '#lib/utils/format';

	interface Props {
		title: string;
		subtitle: string;
		admin: AdminProfile;
		email: string;
		pendingTotal: number;
	}

	let { title, subtitle, admin, email, pendingTotal }: Props = $props();

	const displayName = $derived(admin.full_name ?? 'BMU Admin');
	const initials = $derived(getInitials(displayName));
</script>

<header class="sticky top-0 z-30 border-b border-line bg-cream-50/95 backdrop-blur-md">
	<div class="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
		<div class="flex min-w-0 items-center gap-3">
			<a href={resolve('admin')} class="lg:hidden" aria-label="BMU admin console">
				<Logo tone="dark" size="sm" showWordmark={false} />
			</a>
			<div class="min-w-0">
				<div class="flex items-center gap-2">
					<p class="truncate font-serif text-lg text-navy-900 sm:text-xl">{title}</p>
					<span
						class="hidden rounded-full border border-gold-500/40 bg-gold-100 px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.12em] text-gold-700 uppercase sm:inline-flex"
					>
						Admin
					</span>
				</div>
				<p class="hidden truncate text-xs text-muted sm:block">{subtitle}</p>
			</div>
		</div>

		<div class="flex shrink-0 items-center gap-2 sm:gap-3">
			{#if pendingTotal > 0}
				<a
					href={resolve('admin')}
					class="hidden items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1.5 text-[0.68rem] font-semibold text-gold-700 transition hover:bg-gold-100/70 sm:inline-flex"
				>
					<span class="h-1.5 w-1.5 rounded-full bg-gold-600"></span>
					{pendingTotal} pending
				</a>
			{/if}

			<details class="group relative">
				<summary
					class="flex cursor-pointer list-none items-center gap-2.5 rounded-lg p-1.5 transition hover:bg-cream-100 [&::-webkit-details-marker]:hidden"
				>
					<span
						class="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-gold-500"
					>
						{initials}
					</span>
					<span class="hidden text-left sm:block">
						<span class="block max-w-36 truncate text-sm font-semibold text-navy-900">
							{displayName}
						</span>
						<span class="block max-w-44 truncate text-xs text-muted">{email}</span>
					</span>
					<Icon
						name="chevron-down"
						size={14}
						class="hidden text-muted transition group-open:rotate-180 sm:block"
					/>
				</summary>

				<div
					class="absolute top-full right-0 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-cream-50 p-1.5 text-navy-900 shadow-soft"
				>
					<div class="border-b border-line px-3 py-2.5">
						<p class="truncate text-sm font-semibold">{displayName}</p>
						<p class="mt-0.5 truncate text-xs text-muted">{email}</p>
						<p class="mt-1.5 text-[0.6rem] font-semibold tracking-[0.12em] text-gold-700 uppercase">
							Administrator
						</p>
					</div>
					<a
						href={resolve('admin/settings/contact')}
						class="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-cream-100"
					>
						<Icon name="mail" size={16} class="text-gold-600" />
						Contact details
					</a>
					<a
						href={resolve('admin/settings')}
						class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-cream-100"
					>
						<Icon name="settings" size={16} class="text-gold-600" />
						Deposit settings
					</a>
					<a
						href={resolve('')}
						class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-cream-100"
					>
						<Icon name="globe" size={16} class="text-gold-600" />
						View public site
					</a>
					<form method="POST" action="/admin/logout">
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
