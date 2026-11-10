<script lang="ts">
	interface Props {
		page: number;
		pageCount: number;
		count: number;
		pageSize: number;
		prevHref: string;
		nextHref: string;
	}

	let { page, pageCount, count, pageSize, prevHref, nextHref }: Props = $props();

	const start = $derived(count === 0 ? 0 : (page - 1) * pageSize + 1);
	const end = $derived(Math.min(count, page * pageSize));
</script>

<div
	class="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
>
	<p class="text-xs text-muted">Showing {start}–{end} of {count}</p>
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<div class="flex items-center gap-2">
		{#if page > 1}
			<a
				href={prevHref}
				class="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-gold-500/50 hover:bg-cream-100"
			>
				Previous
			</a>
		{:else}
			<span
				class="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted opacity-40"
			>
				Previous
			</span>
		{/if}
		<span class="text-xs text-muted">Page {page} of {pageCount}</span>
		{#if page < pageCount}
			<a
				href={nextHref}
				class="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-gold-500/50 hover:bg-cream-100"
			>
				Next
			</a>
		{:else}
			<span
				class="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted opacity-40"
			>
				Next
			</span>
		{/if}
	</div>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
</div>
