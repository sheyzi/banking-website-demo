<script lang="ts">
	import { resolve } from '$app/paths';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';
	import type { AdminRecentReview } from '#lib/types';
	import { formatCents, formatDateTime } from '#lib/utils/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const pendingTotal = $derived(
		data.counts.pending_kyc_count +
			data.counts.pending_deposit_count +
			data.counts.pending_transfer_count
	);

	const firstName = $derived(
		(data.admin.full_name ?? 'Admin').split(' ').filter(Boolean)[0] ?? 'Admin'
	);

	const queues: {
		label: string;
		href: string;
		icon: IconName;
		count: number;
		value: string;
		detail: string;
	}[] = $derived([
		{
			label: 'Identity verification',
			href: resolve('admin/kyc'),
			icon: 'shield-check',
			count: data.counts.pending_kyc_count,
			value: String(data.counts.pending_kyc_count),
			detail:
				data.counts.pending_kyc_count === 0
					? 'Queue clear'
					: `${data.counts.pending_kyc_count === 1 ? 'Application' : 'Applications'} awaiting document review`
		},
		{
			label: 'Deposits',
			href: resolve('admin/deposits'),
			icon: 'download',
			count: data.counts.pending_deposit_count,
			value: formatCents(data.counts.pending_deposit_cents),
			detail:
				data.counts.pending_deposit_count === 0
					? 'Queue clear'
					: `${data.counts.pending_deposit_count} ${data.counts.pending_deposit_count === 1 ? 'deposit' : 'deposits'} awaiting credit`
		},
		{
			label: 'Transfers',
			href: resolve('admin/transfers'),
			icon: 'send',
			count: data.counts.pending_transfer_count,
			value: formatCents(data.counts.pending_transfer_cents),
			detail:
				data.counts.pending_transfer_count === 0
					? 'Queue clear'
					: `${data.counts.pending_transfer_count} ${data.counts.pending_transfer_count === 1 ? 'transfer' : 'transfers'} with funds on hold`
		}
	]);

	const kindLabels: Record<AdminRecentReview['kind'], string> = {
		kyc: 'KYC',
		deposit: 'Deposit',
		transfer: 'Transfer'
	};

	function decisionLabel(review: AdminRecentReview) {
		if (review.status === 'approved' || review.status === 'completed') return 'Approved';
		if (review.status === 'rejected' || review.status === 'failed') return 'Rejected';
		return review.status;
	}

	function decisionTone(review: AdminRecentReview) {
		return review.status === 'approved' || review.status === 'completed'
			? 'bg-sage-100 text-sage-700'
			: 'bg-red-50 text-red-700';
	}
</script>

<Seo
	title="Operations Overview | BMU Admin"
	description="Manage members and review KYC applications, deposits, and transfers."
	noindex
/>

<div class="mx-auto w-full max-w-7xl">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<p class="text-[0.62rem] font-semibold tracking-[0.14em] text-gold-700 uppercase">
				{firstName}'s desk
			</p>
			<h1 class="mt-1 text-2xl text-navy-900 sm:text-3xl">Members and approvals</h1>
			<p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
				Start with the member directory. Identity checks, deposits, and transfers sit right behind
				it.
			</p>
		</div>
		<span
			class="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-cream-100 px-3 py-1.5 text-[0.65rem] font-semibold text-muted"
		>
			<Icon name="clock" size={13} class="text-gold-600" />
			{data.today}
		</span>
	</div>

	<section class="mt-5 grid gap-3 lg:grid-cols-[1.35fr_1fr]">
		<a
			href={resolve('admin/members')}
			class="group relative overflow-hidden rounded-card bg-navy-950 p-5 text-cream-50 shadow-soft transition hover:-translate-y-0.5 sm:p-6"
		>
			<div
				class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_12%,rgba(198,161,91,0.22),transparent_42%)]"
			></div>
			<div class="relative flex items-start justify-between gap-4">
				<div>
					<span
						class="inline-flex items-center gap-1.5 rounded-full border border-gold-500/35 bg-gold-500/10 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.12em] text-gold-500 uppercase"
					>
						<span class="h-1 w-1 rounded-full bg-gold-500"></span>
						Member directory
					</span>
					<p class="mt-5 font-serif text-4xl leading-none text-cream-50 sm:text-5xl">
						{data.memberStats.total}
					</p>
					<p class="mt-1.5 text-sm text-cream-100/60">
						{data.memberStats.total === 1 ? 'Total account' : 'Total accounts'}
					</p>
				</div>
				<span
					class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cream-50/10 text-gold-500 transition group-hover:bg-gold-500 group-hover:text-navy-950"
				>
					<Icon name="users" size={24} />
				</span>
			</div>

			<div class="relative mt-5 grid grid-cols-3 gap-3 border-t border-cream-50/10 pt-4">
				<div>
					<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-cream-100/45 uppercase">
						Verified
					</p>
					<p class="mt-1 text-lg font-semibold text-cream-50">{data.memberStats.verified}</p>
				</div>
				<div>
					<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-cream-100/45 uppercase">
						Pending KYC
					</p>
					<p class="mt-1 text-lg font-semibold text-cream-50">{data.memberStats.pending}</p>
				</div>
				<div>
					<p class="text-[0.58rem] font-semibold tracking-[0.1em] text-cream-100/45 uppercase">
						Admins
					</p>
					<p class="mt-1 text-lg font-semibold text-cream-50">{data.memberStats.admins}</p>
				</div>
			</div>

			<span
				class="relative mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-500 transition group-hover:text-cream-50"
			>
				Manage members
				<Icon name="arrow-right" size={13} />
			</span>
		</a>

		<div class="rounded-card border border-line bg-cream-50 p-5 shadow-card">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-start gap-3">
					<span
						class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg {pendingTotal > 0
							? 'bg-gold-100 text-gold-700'
							: 'bg-sage-100 text-sage-700'}"
					>
						<Icon name={pendingTotal > 0 ? 'clock' : 'check-circle'} size={18} />
					</span>
					<div>
						<p class="text-[0.62rem] font-semibold tracking-[0.12em] text-muted uppercase">
							Pending approvals
						</p>
						<p class="mt-1 font-serif text-2xl text-navy-900">{pendingTotal}</p>
					</div>
				</div>
				<span
					class="rounded-full px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.06em] uppercase {pendingTotal >
					0
						? 'bg-gold-100 text-gold-700'
						: 'bg-sage-100 text-sage-700'}"
				>
					{pendingTotal > 0 ? 'Needs review' : 'All clear'}
				</span>
			</div>

			<div class="mt-4 space-y-2">
				<a
					href={resolve('admin/kyc')}
					class="flex items-center justify-between gap-3 rounded-lg bg-cream-100/70 px-3 py-2 text-xs font-medium text-navy-900 transition hover:bg-cream-100"
				>
					<span>Identity verification</span>
					<span class="rounded-full bg-cream-50 px-2 py-0.5 font-semibold text-muted">
						{data.counts.pending_kyc_count}
					</span>
				</a>
				<a
					href={resolve('admin/deposits')}
					class="flex items-center justify-between gap-3 rounded-lg bg-cream-100/70 px-3 py-2 text-xs font-medium text-navy-900 transition hover:bg-cream-100"
				>
					<span>Deposits</span>
					<span class="rounded-full bg-cream-50 px-2 py-0.5 font-semibold text-muted">
						{data.counts.pending_deposit_count}
					</span>
				</a>
				<a
					href={resolve('admin/transfers')}
					class="flex items-center justify-between gap-3 rounded-lg bg-cream-100/70 px-3 py-2 text-xs font-medium text-navy-900 transition hover:bg-cream-100"
				>
					<span>Transfers</span>
					<span class="rounded-full bg-cream-50 px-2 py-0.5 font-semibold text-muted">
						{data.counts.pending_transfer_count}
					</span>
				</a>
			</div>

			<a
				href="#queues"
				class="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 transition hover:text-navy-900"
			>
				View approval queues
				<Icon name="arrow-right" size={12} />
			</a>
		</div>
	</section>

	<section id="queues" class="mt-5 scroll-mt-24">
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<div class="grid gap-3 md:grid-cols-3">
			{#each queues as queue (queue.label)}
				<a
					href={queue.href}
					class="group rounded-card border border-line bg-cream-50 p-5 shadow-card transition hover:-translate-y-0.5 hover:border-gold-500/50 hover:shadow-soft"
				>
					<div class="flex items-center justify-between gap-3">
						<span
							class="flex h-10 w-10 items-center justify-center rounded-lg {queue.count > 0
								? 'bg-navy-900 text-gold-500'
								: 'bg-cream-100 text-muted'} transition group-hover:bg-navy-900 group-hover:text-gold-500"
						>
							<Icon name={queue.icon} size={18} />
						</span>
						{#if queue.count > 0}
							<span
								class="rounded-full bg-gold-100 px-2 py-0.5 text-[0.6rem] font-bold tracking-[0.06em] text-gold-700 uppercase"
							>
								{queue.count} pending
							</span>
						{:else}
							<span
								class="rounded-full bg-sage-100 px-2 py-0.5 text-[0.6rem] font-bold tracking-[0.06em] text-sage-700 uppercase"
							>
								Clear
							</span>
						{/if}
					</div>
					<p class="mt-4 text-[0.62rem] font-semibold tracking-[0.12em] text-muted uppercase">
						{queue.label}
					</p>
					<p class="mt-1 font-serif text-2xl text-navy-900">{queue.value}</p>
					<p class="mt-1 text-xs leading-5 text-muted">{queue.detail}</p>
					<span
						class="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 transition group-hover:text-navy-900"
					>
						Open queue
						<Icon name="arrow-right" size={13} />
					</span>
				</a>
			{/each}
		</div>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</section>

	<section class="mt-5 overflow-hidden rounded-card border border-line bg-cream-50 shadow-card">
		<div
			class="flex flex-col gap-2 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
		>
			<div>
				<h2 class="text-lg text-navy-900">Recently reviewed</h2>
				<p class="mt-0.5 text-xs text-muted">The latest decisions across all three queues.</p>
			</div>
			<span
				class="inline-flex w-fit items-center gap-1.5 text-[0.62rem] font-semibold tracking-[0.08em] text-muted uppercase"
			>
				<span class="h-1.5 w-1.5 rounded-full bg-sage-500"></span>
				Audit trail
			</span>
		</div>

		{#if data.recentError}
			<div class="px-5 py-8 text-center text-sm text-muted">
				Recent decisions could not be loaded. Refresh the page to try again.
			</div>
		{:else if data.reviews.length === 0}
			<div class="px-5 py-12 text-center">
				<span
					class="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted"
				>
					<Icon name="receipt" size={20} />
				</span>
				<p class="mt-3 text-sm font-semibold text-navy-900">No decisions yet</p>
				<p class="mx-auto mt-1 max-w-md text-xs leading-5 text-muted">
					Once you approve or reject an item, the decision will appear here with the reviewer and
					timestamp.
				</p>
			</div>
		{:else}
			<div class="hidden overflow-x-auto lg:block">
				<table class="w-full min-w-[54rem] text-left text-sm">
					<thead>
						<tr
							class="border-b border-line bg-cream-100/60 text-[0.62rem] tracking-[0.12em] text-muted uppercase"
						>
							<th class="px-4 py-3 font-semibold">Item</th>
							<th class="px-4 py-3 font-semibold">Reference</th>
							<th class="px-4 py-3 font-semibold">Decision</th>
							<th class="px-4 py-3 font-semibold">Reviewer</th>
							<th class="px-4 py-3 font-semibold">Reviewed</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-line">
						{#each data.reviews as review (review.id)}
							<tr class="transition hover:bg-cream-100/60">
								<td class="px-4 py-3.5">
									<div class="flex items-center gap-2.5">
										<span
											class="rounded-full bg-cream-100 px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.06em] text-navy-800 uppercase"
										>
											{kindLabels[review.kind]}
										</span>
										<div class="min-w-0">
											<p class="truncate text-sm font-medium text-navy-900">
												{review.member_name ?? 'BMU member'}
											</p>
											<p class="text-[0.68rem] text-muted">
												{review.account_number
													? `Account ${review.account_number}`
													: 'No account on file'}
											</p>
										</div>
									</div>
								</td>
								<td class="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-muted">
									{review.reference ?? 'KYC application'}
								</td>
								<td class="px-4 py-3.5">
									<span
										class="rounded-full px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.06em] uppercase {decisionTone(
											review
										)}"
									>
										{decisionLabel(review)}
									</span>
									{#if review.note}
										<p class="mt-1 max-w-xs truncate text-[0.68rem] text-muted" title={review.note}>
											{review.note}
										</p>
									{/if}
								</td>
								<td class="px-4 py-3.5 text-xs text-navy-900">
									{review.reviewer_name ?? 'Legacy settlement'}
								</td>
								<td class="px-4 py-3.5 text-xs whitespace-nowrap text-muted">
									{review.reviewed_at ? formatDateTime(review.reviewed_at) : 'Not recorded'}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<ul class="divide-y divide-line lg:hidden">
				{#each data.reviews as review (review.id)}
					<li class="p-4">
						<div class="flex items-start justify-between gap-3">
							<div class="min-w-0">
								<div class="flex flex-wrap items-center gap-2">
									<span
										class="rounded-full bg-cream-100 px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.06em] text-navy-800 uppercase"
									>
										{kindLabels[review.kind]}
									</span>
									<span
										class="rounded-full px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.06em] uppercase {decisionTone(
											review
										)}"
									>
										{decisionLabel(review)}
									</span>
								</div>
								<p class="mt-2 truncate text-sm font-semibold text-navy-900">
									{review.member_name ?? 'BMU member'}
								</p>
								<p class="mt-0.5 font-mono text-[0.68rem] text-muted">
									{review.reference ?? 'KYC application'}
								</p>
							</div>
						</div>
						<div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.68rem] text-muted">
							<span>{review.reviewer_name ?? 'Legacy settlement'}</span>
							<span>{review.reviewed_at ? formatDateTime(review.reviewed_at) : 'Not recorded'}</span
							>
						</div>
						{#if review.note}
							<p class="mt-2 rounded-lg bg-cream-100 px-3 py-2 text-xs leading-5 text-muted">
								{review.note}
							</p>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<p class="mt-4 text-xs leading-5 text-muted">
		Approvals and rejections are stored with the reviewer, timestamp, and note. Rejected
		transactions show the review note to the member.
	</p>
</div>
