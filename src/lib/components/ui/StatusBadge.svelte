<script lang="ts">
	import type { TransactionStatus } from '#lib/types';

	interface Props {
		status: TransactionStatus;
	}

	let { status }: Props = $props();

	const styles: Record<TransactionStatus, string> = {
		pending: 'bg-gold-100 text-gold-700',
		completed: 'bg-sage-100 text-sage-700',
		failed: 'bg-red-50 text-red-700'
	};

	const labels: Record<TransactionStatus, string> = {
		pending: 'Pending',
		completed: 'Completed',
		failed: 'Failed'
	};
</script>

<span
	class="inline-flex items-center rounded-full px-2 py-0.5 text-[0.6rem] font-semibold tracking-[0.06em] uppercase {styles[
		status
	]}"
>
	{labels[status]}
</span>
