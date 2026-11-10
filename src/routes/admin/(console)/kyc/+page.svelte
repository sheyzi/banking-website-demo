<script lang="ts">
	import { resolve } from '$app/paths';
	import AdminPagination from '#lib/components/admin/AdminPagination.svelte';
	import AdminQueueSearch from '#lib/components/admin/AdminQueueSearch.svelte';
	import AdminQueueTabs from '#lib/components/admin/AdminQueueTabs.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { kycStatusTone } from '#lib/utils/admin';
	import { buildAdminQueueUrl, buildAdminResetUrl } from '#lib/utils/admin';
	import { formatDateTime } from '#lib/utils/format';
	import { kycDocumentTypeLabel } from '#lib/utils/kyc';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const base = resolve('admin/kyc');
</script>

<Seo
	title="KYC Queue | BMU Admin"
	description="Review identity verification applications waiting for approval."
	noindex
/>

<div class="mx-auto w-full max-w-7xl">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-2xl text-navy-900 sm:text-3xl">Identity verification</h1>
			<p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
				Review submitted details and identity documents. Approving an application unlocks local and
				international transfers for that member.
			</p>
		</div>
		<span
			class="inline-flex w-fit items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1.5 text-[0.65rem] font-semibold text-gold-700"
		>
			<Icon name="shield-check" size={13} />
			{data.counts.pending_kyc_count} pending
		</span>
	</div>

	{#if data.done === 'approved'}
		<div
			class="mt-4 flex items-start gap-2.5 rounded-lg border border-sage-500/30 bg-sage-100/70 px-4 py-3 text-sm text-sage-700"
			role="status"
		>
			<Icon name="check-circle" size={17} class="mt-0.5 shrink-0" />
			<p>Identity verification approved. The member can now send transfers.</p>
		</div>
	{:else if data.done === 'rejected'}
		<div
			class="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
			role="status"
		>
			<Icon name="alert-triangle" size={17} class="mt-0.5 shrink-0" />
			<p>
				The application was rejected. The member will see your reason and can update and resubmit.
			</p>
		</div>
	{/if}

	<div class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<AdminQueueTabs
			{base}
			tab={data.filters.tab}
			q={data.filters.q}
			pendingCount={data.counts.pending_kyc_count}
			reviewedCount={data.reviewedCount}
		/>
	</div>

	<div class="mt-3">
		<AdminQueueSearch
			action={base}
			tab={data.filters.tab}
			q={data.filters.q}
			placeholder="Search name, email, or account"
			resetHref={buildAdminResetUrl(base, data.filters.tab)}
		/>
	</div>

	<section class="mt-4 overflow-hidden rounded-card border border-line bg-cream-50 shadow-card">
		{#if data.applications.length === 0}
			<div class="px-6 py-14 text-center">
				<span
					class="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line text-muted"
				>
					<Icon name={data.filters.q ? 'search' : 'shield-check'} size={22} />
				</span>
				<p class="mt-3 text-sm font-semibold text-navy-900">
					{data.filters.q
						? 'No applications match this search.'
						: data.filters.tab === 'pending'
							? 'No applications waiting for review.'
							: 'No reviewed applications yet.'}
				</p>
				<p class="mx-auto mt-1 max-w-md text-xs leading-5 text-muted">
					{data.filters.q
						? 'Try a different name, email address, or account number.'
						: data.filters.tab === 'pending'
							? 'New KYC submissions will appear here for review.'
							: 'Approved and rejected applications will appear here.'}
				</p>
				{#if data.filters.q}
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={buildAdminResetUrl(base, data.filters.tab)}
						class="mt-4 inline-flex text-sm font-semibold text-gold-700 transition hover:text-navy-900"
					>
						Reset search
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/if}
			</div>
		{:else}
			<div class="hidden overflow-x-auto lg:block">
				<table class="w-full min-w-[60rem] text-left text-sm">
					<thead>
						<tr
							class="border-b border-line bg-cream-100/60 text-[0.62rem] tracking-[0.12em] text-muted uppercase"
						>
							<th class="px-4 py-3 font-semibold">Applicant</th>
							<th class="px-4 py-3 font-semibold">Account</th>
							<th class="px-4 py-3 font-semibold">
								{data.filters.tab === 'pending' ? 'Submitted' : 'Reviewed'}
							</th>
							<th class="px-4 py-3 font-semibold">Document</th>
							<th class="px-4 py-3 font-semibold">Result</th>
							<th class="px-4 py-3 font-semibold">Reviewer</th>
							<th class="px-4 py-3 text-right font-semibold">Open</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-line">
						{#each data.applications as application (application.id)}
							<tr class="group transition hover:bg-cream-100/60">
								<td class="px-4 py-3.5">
									<div class="flex items-center gap-2.5">
										<span
											class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[0.68rem] font-semibold text-gold-500"
										>
											{(application.full_name ?? application.member?.full_name ?? 'BM')
												.split(' ')
												.filter(Boolean)
												.map((part) => part[0])
												.slice(0, 2)
												.join('')
												.toUpperCase()}
										</span>
										<div class="min-w-0">
											<p class="truncate text-sm font-medium text-navy-900">
												{application.full_name ?? application.member?.full_name ?? 'BMU member'}
											</p>
											<p class="truncate text-xs text-muted">
												{application.email ?? 'Email not provided'}
											</p>
										</div>
									</div>
								</td>
								<td class="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-muted">
									{application.member?.account_number ?? 'Not available'}
								</td>
								<td class="px-4 py-3.5 text-xs whitespace-nowrap text-muted">
									{data.filters.tab === 'pending'
										? application.submitted_at
											? formatDateTime(application.submitted_at)
											: 'Not submitted'
										: application.reviewed_at
											? formatDateTime(application.reviewed_at)
											: 'Not recorded'}
								</td>
								<td class="px-4 py-3.5 text-xs whitespace-nowrap text-navy-900">
									{kycDocumentTypeLabel(application.document_type)}
								</td>
								<td class="px-4 py-3.5">
									<span
										class="rounded-full px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.06em] uppercase {kycStatusTone(
											application.status
										)}"
									>
										{application.status === 'approved'
											? 'Approved'
											: application.status === 'rejected'
												? 'Rejected'
												: 'Under review'}
									</span>
									{#if application.rejection_reason}
										<p
											class="mt-1 max-w-[16rem] truncate text-[0.68rem] text-muted"
											title={application.rejection_reason}
										>
											{application.rejection_reason}
										</p>
									{/if}
								</td>
								<td class="px-4 py-3.5 text-xs text-navy-900">
									{application.reviewer_name ?? 'Not reviewed'}
								</td>
								<td class="px-4 py-3.5 text-right">
									<a
										href={resolve(`admin/kyc/${application.user_id}`)}
										class="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-navy-900 transition group-hover:border-gold-500/50 group-hover:bg-cream-50"
									>
										{data.filters.tab === 'pending' ? 'Review' : 'View'}
										<Icon name="chevron-right" size={12} />
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<ul class="divide-y divide-line lg:hidden">
				{#each data.applications as application (application.id)}
					<li>
						<a
							href={resolve(`admin/kyc/${application.user_id}`)}
							class="block p-4 transition hover:bg-cream-100/60"
						>
							<div class="flex items-start justify-between gap-3">
								<div class="min-w-0">
									<p class="truncate text-sm font-semibold text-navy-900">
										{application.full_name ?? application.member?.full_name ?? 'BMU member'}
									</p>
									<p class="truncate text-xs text-muted">
										{application.email ?? 'Email not provided'}
									</p>
								</div>
								<span
									class="shrink-0 rounded-full px-2 py-0.5 text-[0.56rem] font-semibold tracking-[0.06em] uppercase {kycStatusTone(
										application.status
									)}"
								>
									{application.status === 'approved'
										? 'Approved'
										: application.status === 'rejected'
											? 'Rejected'
											: 'Pending'}
								</span>
							</div>
							<div
								class="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.68rem] text-muted"
							>
								<span class="font-mono">{application.member?.account_number ?? 'No account'}</span>
								<span aria-hidden="true">·</span>
								<span>{kycDocumentTypeLabel(application.document_type)}</span>
								<span aria-hidden="true">·</span>
								<span>
									{data.filters.tab === 'pending'
										? application.submitted_at
											? formatDateTime(application.submitted_at)
											: 'Not submitted'
										: application.reviewed_at
											? formatDateTime(application.reviewed_at)
											: 'Not recorded'}
								</span>
							</div>
							{#if application.rejection_reason}
								<p class="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs leading-5 text-red-800">
									{application.rejection_reason}
								</p>
							{/if}
						</a>
					</li>
				{/each}
			</ul>

			<AdminPagination
				page={data.filters.page}
				pageCount={data.pageCount}
				count={data.count}
				pageSize={data.pageSize}
				prevHref={buildAdminQueueUrl(base, data.filters, data.filters.page - 1)}
				nextHref={buildAdminQueueUrl(base, data.filters, data.filters.page + 1)}
			/>
		{/if}
	</section>
</div>
