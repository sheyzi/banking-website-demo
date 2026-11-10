<script lang="ts">
	import LegalPage from '#lib/components/marketing/LegalPage.svelte';
	import { policies } from '#lib/data/legal';

	const policy = policies.privacy;
</script>

<LegalPage {policy} />
