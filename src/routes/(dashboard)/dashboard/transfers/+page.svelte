<script lang="ts">
	import { resolve } from '$app/paths';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icon-types';

	const options: {
		label: string;
		description: string;
		href: 'dashboard/transfers/local' | 'dashboard/transfers/international' | 'dashboard/deposit';
		icon: IconName;
	}[] = [
		{
			label: 'Local Transfer',
			description: 'Send money to another U.S. bank account.',
			href: 'dashboard/transfers/local',
			icon: 'send'
		},
		{
			label: 'International',
			description: 'Send a SWIFT wire to a bank abroad.',
			href: 'dashboard/transfers/international',
			icon: 'globe'
		},
		{
			label: 'Deposit',
			description: 'Add money by bank transfer, USDT, or Bitcoin.',
			href: 'dashboard/deposit',
			icon: 'download'
		}
	];
</script>

<Seo title="Transfers | BMU Bank" description="Move money with BMU." noindex />

<div class="mx-auto max-w-5xl">
	<div class="mb-6">
		<h1 class="text-2xl text-navy-900 sm:text-3xl">Move money</h1>
		<p class="mt-1 text-sm leading-6 text-muted">
			Choose where the money is going. Local transfers, international wires, and deposits are live.
		</p>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each options as option (option.href)}
			<a
				href={resolve(option.href)}
				class="group flex h-full flex-col rounded-card border border-line bg-cream-50 p-6 shadow-card transition hover:-translate-y-1 hover:border-gold-500/50"
			>
				<span
					class="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-gold-500"
				>
					<Icon name={option.icon} size={20} />
				</span>
				<h2 class="mt-5 text-xl text-navy-900">{option.label}</h2>
				<p class="mt-2 flex-1 text-sm leading-6 text-muted">{option.description}</p>
				<span class="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900">
					View option
					<Icon
						name="arrow-right"
						size={15}
						class="text-gold-600 transition group-hover:translate-x-0.5"
					/>
				</span>
			</a>
		{/each}
	</div>

	<div
		class="mt-6 rounded-card border border-dashed border-line bg-cream-100/60 p-5 text-sm leading-6 text-muted"
	>
		<p class="font-semibold text-navy-900">Everything is connected to the account ledger.</p>
		<p class="mt-1">
			Pending deposits and transfers are held until a banker reviews them. Beneficiaries and
			scheduling are next.
		</p>
	</div>
</div>
