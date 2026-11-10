<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { internationalMethods } from '#lib/data/transfers';
</script>

<section class="mt-5">
	<div class="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h2 class="text-lg text-navy-900">Select Transfer Method</h2>
			<p class="mt-1 text-xs text-muted">
				Wire Transfer is available now. The other methods are coming next.
			</p>
		</div>
	</div>

	<div class="grid gap-3 sm:grid-cols-2">
		{#each internationalMethods as method (method.id)}
			<button
				type="button"
				class="flex items-start gap-3 rounded-xl border p-4 text-left transition {method.available
					? 'cursor-pointer border-gold-500 bg-gold-100/30 ring-1 ring-gold-500'
					: 'cursor-not-allowed border-line bg-cream-50 opacity-60'}"
				disabled={!method.available}
				aria-pressed={method.available ? true : undefined}
			>
				<span
					class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg {method.available
						? 'bg-navy-900 text-gold-500'
						: 'bg-cream-100 text-muted'}"
				>
					<Icon name={method.icon} size={18} />
				</span>
				<span class="min-w-0 flex-1">
					<span class="flex items-center justify-between gap-2">
						<span class="text-sm font-semibold text-navy-900">{method.label}</span>
						{#if method.available}
							<span
								class="flex h-5 w-5 items-center justify-center rounded-full bg-gold-500 text-navy-950"
							>
								<Icon name="check" size={12} />
							</span>
						{:else}
							<span
								class="rounded-full bg-cream-100 px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.08em] text-muted uppercase"
							>
								Coming next
							</span>
						{/if}
					</span>
					<span class="mt-1 block text-xs leading-5 text-muted">{method.description}</span>
				</span>
			</button>
		{/each}
	</div>
</section>
