<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import BmuToast from '#lib/components/ui/BmuToast.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Beneficiary, BeneficiaryScope } from '#lib/types';
	import { getInitials } from '#lib/utils/format';
	import { maskIdentifier } from '#lib/utils/transfers';

	interface Props {
		scope: BeneficiaryScope;
		beneficiaries: Beneficiary[];
		selectedId: string | null;
		onselect: (beneficiary: Beneficiary) => void;
		onadd: () => void;
		ondeleted: (id: string) => void;
	}

	let { scope, beneficiaries, selectedId, onselect, onadd, ondeleted }: Props = $props();
</script>

<section class="mt-5 rounded-card border border-line bg-cream-50 p-4 shadow-card sm:p-5">
	<div class="flex items-center justify-between gap-3">
		<div>
			<h2 class="text-lg text-navy-900">Quick Transfer</h2>
			<p class="mt-1 text-xs text-muted">
				{scope === 'local'
					? 'Send to a saved U.S. bank beneficiary.'
					: 'Send to a saved international beneficiary.'}
			</p>
		</div>
		<button
			type="button"
			class="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-gold-700 transition hover:text-navy-900"
			onclick={() => invalidateAll()}
		>
			<Icon name="refresh-cw" size={13} />
			Refresh
		</button>
	</div>

	<div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
		<button
			type="button"
			class="flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-line bg-cream-100/40 p-4 text-center transition hover:border-gold-500/60 hover:bg-gold-100/20"
			onclick={onadd}
		>
			<span
				class="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-cream-50 text-navy-800"
			>
				<Icon name="plus" size={17} />
			</span>
			<span class="mt-2 text-xs font-semibold text-navy-900">Add New</span>
			<span class="mt-0.5 text-[0.68rem] text-muted">Save a beneficiary</span>
		</button>

		{#if beneficiaries.length === 0}
			<div
				class="flex min-h-[112px] flex-col items-center justify-center rounded-xl border border-line bg-cream-100/60 p-4 text-center lg:col-span-2"
			>
				<span
					class="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted"
				>
					<Icon name="users" size={17} />
				</span>
				<p class="mt-2 text-sm font-medium text-navy-900">No saved beneficiaries yet</p>
				<p class="mt-1 text-xs text-muted">Add one to get started.</p>
			</div>
		{:else}
			{#each beneficiaries as beneficiary (beneficiary.id)}
				<div
					class="relative rounded-xl border p-3.5 transition {selectedId === beneficiary.id
						? 'border-gold-500 bg-gold-100/30 ring-1 ring-gold-500'
						: 'border-line bg-cream-50 hover:border-gold-500/40'}"
				>
					<button
						type="button"
						class="w-full cursor-pointer text-left"
						onclick={() => onselect(beneficiary)}
					>
						<div class="flex items-center gap-2.5 pr-6">
							<span
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-gold-500"
							>
								{getInitials(beneficiary.name)}
							</span>
							<div class="min-w-0 flex-1">
								<p class="truncate text-sm font-semibold text-navy-900">{beneficiary.name}</p>
								<p class="truncate text-xs text-muted">{beneficiary.bank_name}</p>
							</div>
						</div>
						<div class="mt-2.5 flex items-center justify-between gap-2 text-[0.68rem] text-muted">
							<span class="font-mono">{maskIdentifier(beneficiary.account_identifier)}</span>
							<span class="uppercase">{beneficiary.account_type}</span>
						</div>
					</button>

					<form
						method="POST"
						action="?/deleteBeneficiary"
						use:enhance={() => {
							return async ({ result, update }) => {
								if (result.type === 'success') {
									toast.custom(BmuToast, {
										componentProps: {
											title: 'Beneficiary removed.',
											description: `${beneficiary.name} is no longer in your saved list.`
										},
										duration: 3200
									});
									ondeleted(beneficiary.id);
									await invalidateAll();
								} else {
									await update();
								}
							};
						}}
						class="absolute top-2 right-2"
					>
						<input type="hidden" name="id" value={beneficiary.id} />
						<button
							type="submit"
							class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-red-50 hover:text-red-700"
							aria-label={`Remove ${beneficiary.name}`}
						>
							<Icon name="trash-2" size={13} />
						</button>
					</form>
				</div>
			{/each}
		{/if}
	</div>
</section>
