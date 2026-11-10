<script lang="ts">
	import TransferPage from '#lib/components/transfers/TransferPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<TransferPage
	scope="international"
	kyc={data.kyc}
	summary={data.summary}
	beneficiaries={data.beneficiaries}
	selectedBeneficiary={data.selectedBeneficiary}
	remainingDailyCents={data.remainingDailyCents}
/>
