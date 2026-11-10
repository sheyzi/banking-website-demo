<script lang="ts">
	import { resolve } from '$app/paths';
	import AdminPagination from '#lib/components/admin/AdminPagination.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { controlClass } from '#lib/components/ui/control';
	import type { AdminMemberRow } from '#lib/types';
	import { buildAdminMemberUrl } from '#lib/utils/admin';
	import { formatCents } from '#lib/utils/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const base = resolve('admin/members');
	const hasFilters = $derived(Boolean(data.filters.q || data.filters.kyc));
	const resetHref = $derived(buildAdminMemberUrl(base, { q: '', kyc: '' }));

	const kycLabels: Record<NonNullable<AdminMemberRow['kyc_status']>, string> = {
		approved: 'Verified',
		pending: 'Under review',
		rejected: 'Action needed',
		draft: 'In progress'
	};

	function kycLabel(status: AdminMemberRow['kyc_status']) {
		return status ? kycLabels[status] : 'Not started';
	}

	function kycTone(status: AdminMemberRow['kyc_status']) {
		if (status === 'approved') return 'bg-sage-100 text-sage-700';
		if (status === 'pending') return 'bg-gold-100 text-gold-700';
		if (status === 'rejected') return 'bg-red-50 text-red-700';

		return 'bg-cream-100 text-muted';
	}

	function formatJoined(value: string) {
		return new Intl.DateTimeFormat('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		}).format(new Date(value));
	}

	function initials(name: string | null) {
		return (name ?? 'BM')
			.split(' ')
			.filter(Boolean)
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	}
</script>

<Seo title="Members | BMU Admin" description="Search and manage BMU member accounts." noindex />

<div class="mx-auto w-full max-w-7xl">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-2xl text-navy-900 sm:text-3xl">Members</h1>
			<p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
				Find an account, review verification and balances, and manage contact details, admin access,
				and transaction PINs.
			</p>
		</div>
		<span
			class="inline-flex w-fit items-center gap-1.5 rounded-full bg-cream-100 px-3 py-1.5 text-[0.65rem] font-semibold text-muted"
		>
			<Icon name="users" size={13} class="text-gold-600" />
			{data.stats.total}
			{data.stats.total === 1 ? 'account' : 'accounts'}
		</span>
	</div>

	<div class="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card">
			<p class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">
				Total accounts
			</p>
			<p class="mt-2 font-serif text-2xl text-navy-900">{data.stats.total}</p>
			<p class="mt-0.5 text-[0.68rem] text-muted">Members and administrators</p>
		</div>
		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card">
			<p class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">Verified</p>
			<p class="mt-2 font-serif text-2xl text-sage-700">{data.stats.verified}</p>
			<p class="mt-0.5 text-[0.68rem] text-muted">KYC approved</p>
		</div>
		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card">
			<p class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">Pending KYC</p>
			<p class="mt-2 font-serif text-2xl text-gold-700">{data.stats.pending}</p>
			<p class="mt-0.5 text-[0.68rem] text-muted">Waiting for review</p>
		</div>
		<div class="rounded-card border border-line bg-cream-50 p-4 shadow-card">
			<p class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">
				Administrators
			</p>
			<p class="mt-2 font-serif text-2xl text-navy-900">{data.stats.admins}</p>
			<p class="mt-0.5 text-[0.68rem] text-muted">Console access</p>
		</div>
	</div>

	<form
		method="GET"
		action={base}
		class="mt-4 flex flex-col gap-2 rounded-card border border-line bg-cream-50 p-4 shadow-card sm:flex-row sm:items-center"
	>
		<label class="relative block w-full sm:max-w-md">
			<span class="sr-only">Search members</span>
			<span class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">
				<Icon name="search" size={15} />
			</span>
			<input
				type="search"
				name="q"
				value={data.filters.q}
				placeholder="Search name, email, or account number"
				class="{controlClass} py-2.5 pl-10 text-sm"
			/>
		</label>

		<label class="block sm:w-52">
			<span class="sr-only">Filter by verification</span>
			<select name="kyc" class="{controlClass} py-2.5 text-sm" value={data.filters.kyc}>
				<option value="">All verification</option>
				<option value="approved">Verified</option>
				<option value="pending">Under review</option>
				<option value="unverified">Needs attention</option>
			</select>
		</label>

		<button
			type="submit"
			class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-navy-800"
		>
			Search
		</button>
		{#if hasFilters}
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a
				href={resetHref}
				class="text-center text-sm font-semibold text-gold-700 transition hover:text-navy-900"
			>
				Reset
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{/if}
	</form>

	<section class="mt-4 overflow-hidden rounded-card border border-line bg-cream-50 shadow-card">
		{#if data.members.length === 0}
			<div class="px-6 py-14 text-center">
				<span
					class="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line text-muted"
				>
					<Icon name={hasFilters ? 'search' : 'users'} size={22} />
				</span>
				<p class="mt-3 text-sm font-semibold text-navy-900">
					{hasFilters ? 'No accounts match these filters.' : 'No member accounts yet.'}
				</p>
				<p class="mx-auto mt-1 max-w-md text-xs leading-5 text-muted">
					{hasFilters
						? 'Try a different name, email, account number, or verification status.'
						: 'New member accounts will appear here after registration.'}
				</p>
				{#if hasFilters}
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={resetHref}
						class="mt-4 inline-flex text-sm font-semibold text-gold-700 transition hover:text-navy-900"
					>
						Reset filters
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/if}
			</div>
		{:else}
			<div class="hidden overflow-x-auto lg:block">
				<table class="w-full min-w-[64rem] text-left text-sm">
					<thead>
						<tr
							class="border-b border-line bg-cream-100/60 text-[0.62rem] tracking-[0.12em] text-muted uppercase"
						>
							<th class="px-4 py-3 font-semibold">Member</th>
							<th class="px-4 py-3 font-semibold">Account</th>
							<th class="px-4 py-3 font-semibold">Verification</th>
							<th class="px-4 py-3 font-semibold">Role</th>
							<th class="px-4 py-3 text-right font-semibold">Available</th>
							<th class="px-4 py-3 font-semibold">Joined</th>
							<th class="px-4 py-3 text-right font-semibold">Open</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-line">
						{#each data.members as member (member.user_id)}
							<tr class="group transition hover:bg-cream-100/60">
								<td class="px-4 py-3.5">
									<div class="flex items-center gap-2.5">
										<span
											class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[0.65rem] font-semibold text-gold-500"
										>
											{initials(member.full_name)}
										</span>
										<div class="min-w-0">
											<p class="truncate text-sm font-medium text-navy-900">
												{member.full_name ?? 'BMU member'}
											</p>
											<p class="truncate text-xs text-muted">{member.email}</p>
										</div>
									</div>
								</td>
								<td class="px-4 py-3.5">
									<p class="font-mono text-xs whitespace-nowrap text-navy-900">
										{member.account_number}
									</p>
									<p class="text-[0.65rem] text-muted">
										{member.account_type ?? 'Account type not set'}
									</p>
								</td>
								<td class="px-4 py-3.5">
									<span
										class="rounded-full px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.06em] whitespace-nowrap uppercase {kycTone(
											member.kyc_status
										)}"
									>
										{kycLabel(member.kyc_status)}
									</span>
								</td>
								<td class="px-4 py-3.5">
									<span
										class="rounded-full px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.06em] whitespace-nowrap uppercase {member.role ===
										'admin'
											? 'bg-gold-100 text-gold-700'
											: 'bg-cream-100 text-muted'}"
									>
										{member.role === 'admin' ? 'Administrator' : 'Member'}
									</span>
								</td>
								<td
									class="px-4 py-3.5 text-right text-sm font-semibold whitespace-nowrap text-navy-900"
								>
									{formatCents(member.available_cents)}
								</td>
								<td class="px-4 py-3.5 text-xs whitespace-nowrap text-muted">
									{formatJoined(member.created_at)}
								</td>
								<td class="px-4 py-3.5 text-right">
									<a
										href={resolve(`admin/members/${member.user_id}`)}
										class="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-navy-900 transition group-hover:border-gold-500/50 group-hover:bg-cream-50"
									>
										Manage
										<Icon name="chevron-right" size={12} />
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<ul class="divide-y divide-line lg:hidden">
				{#each data.members as member (member.user_id)}
					<li>
						<a
							href={resolve(`admin/members/${member.user_id}`)}
							class="block p-4 transition hover:bg-cream-100/60"
						>
							<div class="flex items-start justify-between gap-3">
								<div class="min-w-0">
									<p class="truncate text-sm font-semibold text-navy-900">
										{member.full_name ?? 'BMU member'}
									</p>
									<p class="truncate text-xs text-muted">{member.email}</p>
								</div>
								<p class="shrink-0 text-sm font-semibold text-navy-900">
									{formatCents(member.available_cents)}
								</p>
							</div>
							<div class="mt-2.5 flex flex-wrap items-center gap-2 text-[0.68rem] text-muted">
								<span
									class="rounded-full px-2 py-0.5 text-[0.56rem] font-semibold tracking-[0.06em] uppercase {kycTone(
										member.kyc_status
									)}"
								>
									{kycLabel(member.kyc_status)}
								</span>
								{#if member.role === 'admin'}
									<span
										class="rounded-full bg-gold-100 px-2 py-0.5 text-[0.56rem] font-semibold tracking-[0.06em] text-gold-700 uppercase"
									>
										Admin
									</span>
								{/if}
								<span class="font-mono">{member.account_number}</span>
								<span aria-hidden="true">·</span>
								<span>{formatJoined(member.created_at)}</span>
							</div>
						</a>
					</li>
				{/each}
			</ul>

			<AdminPagination
				page={data.filters.page}
				pageCount={data.pageCount}
				count={data.count}
				pageSize={data.pageSize}
				prevHref={buildAdminMemberUrl(base, data.filters, data.filters.page - 1)}
				nextHref={buildAdminMemberUrl(base, data.filters, data.filters.page + 1)}
			/>
		{/if}
	</section>
</div>
