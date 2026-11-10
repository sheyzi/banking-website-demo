<script lang="ts">
	import { toast } from 'svelte-sonner';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { copyText } from '#lib/utils/clipboard';
	import { formatCents } from '#lib/utils/format';

	interface Props {
		bankName: string;
		accountHolder: string;
		routingNumber: string;
		accountNumber: string;
		amountCents: number;
		memo: string;
		instructions: string;
	}

	let {
		bankName,
		accountHolder,
		routingNumber,
		accountNumber,
		amountCents,
		memo,
		instructions
	}: Props = $props();

	const rows = $derived([
		{ label: 'Bank', value: bankName, copy: false },
		{ label: 'Account holder', value: accountHolder, copy: false },
		{ label: 'Routing number', value: routingNumber, copy: true },
		{ label: 'Account number', value: accountNumber, copy: true },
		{ label: 'Amount', value: formatCents(amountCents), copy: false },
		{ label: 'Memo', value: memo, copy: true }
	]);

	async function copy(value: string, label: string) {
		const copied = await copyText(value);

		toast.custom(BmuToast, {
			componentProps: {
				title: copied ? `${label} copied.` : 'Could not copy.',
				description: copied ? value : 'Select the detail and copy it manually.'
			},
			duration: 3000
		});
	}
</script>

<section>
	<div class="flex items-start justify-between gap-3">
		<div>
			<h3 class="text-lg text-navy-900">Transfer instructions</h3>
			<p class="mt-1 text-sm leading-6 text-muted">
				Send an ACH transfer from your bank using these details.
			</p>
		</div>
		<span
			class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
		>
			<Icon name="landmark" size={17} />
		</span>
	</div>

	<dl class="mt-5 divide-y divide-line">
		{#each rows as row (row.label)}
			<div class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
				<dt class="shrink-0 text-xs text-muted">{row.label}</dt>
				<dd class="flex min-w-0 items-center gap-2">
					<span class="truncate font-mono text-sm font-medium text-navy-900">{row.value}</span>
					{#if row.copy}
						<button
							type="button"
							class="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-cream-200 hover:text-navy-900"
							aria-label={`Copy ${row.label}`}
							onclick={() => copy(row.value, row.label)}
						>
							<Icon name="copy" size={14} />
						</button>
					{/if}
				</dd>
			</div>
		{/each}
	</dl>

	<div
		class="mt-4 rounded-lg border border-gold-500/30 bg-gold-100/40 px-3.5 py-3 text-xs leading-5 text-navy-800"
	>
		{instructions}
	</div>
</section>
