<script lang="ts">
	import type { AdminQueueTab } from '#lib/types';

	interface Props {
		base: string;
		tab: AdminQueueTab;
		q: string;
		pendingCount: number;
		reviewedCount: number;
	}

	let { base, tab, q, pendingCount, reviewedCount }: Props = $props();

	function href(next: AdminQueueTab) {
		const params: string[] = [];

		if (next === 'reviewed') params.push('tab=reviewed');
		if (q) params.push(`q=${encodeURIComponent(q)}`);

		return params.length ? `${base}?${params.join('&')}` : base;
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<div class="flex flex-wrap items-center gap-1 rounded-xl border border-line bg-cream-100/70 p-1">
	<a
		href={href('pending')}
		aria-current={tab === 'pending' ? 'page' : undefined}
		class="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition {tab ===
		'pending'
			? 'bg-cream-50 text-navy-900 shadow-sm'
			: 'text-muted hover:text-navy-900'}"
	>
		Pending
		<span
			class="rounded-full px-1.5 py-0.5 text-[0.62rem] font-bold {tab === 'pending'
				? 'bg-gold-100 text-gold-700'
				: 'bg-cream-200 text-muted'}"
		>
			{pendingCount}
		</span>
	</a>
	<a
		href={href('reviewed')}
		aria-current={tab === 'reviewed' ? 'page' : undefined}
		class="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition {tab ===
		'reviewed'
			? 'bg-cream-50 text-navy-900 shadow-sm'
			: 'text-muted hover:text-navy-900'}"
	>
		Reviewed
		<span
			class="rounded-full px-1.5 py-0.5 text-[0.62rem] font-bold {tab === 'reviewed'
				? 'bg-navy-100 text-navy-800'
				: 'bg-cream-200 text-muted'}"
		>
			{reviewedCount}
		</span>
	</a>
</div>
<!-- eslint-enable svelte/no-navigation-without-resolve -->
