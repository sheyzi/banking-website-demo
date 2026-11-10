<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { BeneficiaryScope } from '#lib/types';
	import { formatCents } from '#lib/utils/format';

	interface Props {
		scope: BeneficiaryScope;
		availableCents: number;
		remainingDailyCents: number;
		dailyCents: number;
		feeCents: number;
	}

	let { scope, availableCents, remainingDailyCents, dailyCents, feeCents }: Props = $props();
</script>

<div class="rounded-xl border border-line bg-cream-100/60 px-4 py-4 sm:px-5">
	<dl class="grid grid-cols-2 gap-4 sm:grid-cols-4">
		<div class="flex items-center gap-2.5">
			<span
				class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-gold-500"
			>
				<Icon name="wallet" size={15} />
			</span>
			<div class="min-w-0">
				<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">
					Available
				</dt>
				<dd class="mt-0.5 text-sm font-semibold text-navy-900">{formatCents(availableCents)}</dd>
			</div>
		</div>

		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">Fee</dt>
			<dd class="mt-0.5 text-sm font-semibold text-navy-900">
				{feeCents === 0 ? 'Free' : formatCents(feeCents)}
			</dd>
		</div>

		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">
				Daily limit remaining
			</dt>
			<dd class="mt-0.5 text-sm font-semibold text-navy-900">
				{formatCents(remainingDailyCents)}
			</dd>
		</div>

		<div>
			<dt class="text-[0.6rem] font-semibold tracking-[0.12em] text-muted uppercase">Processing</dt>
			<dd class="mt-0.5 text-sm font-semibold text-gold-700">Pending review</dd>
		</div>
	</dl>

	<div
		class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted"
	>
		<span>
			{scope === 'local' ? 'Sending to another U.S. bank.' : 'Sending a SWIFT wire abroad.'}
		</span>
		<span>Holds count toward the {formatCents(dailyCents)} daily limit.</span>
	</div>
</div>
