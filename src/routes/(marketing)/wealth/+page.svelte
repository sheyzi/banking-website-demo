<script lang="ts">
	import ServicePage from '#lib/components/marketing/ServicePage.svelte';
	import { getService } from '#lib/data/services';

	const service = getService('wealth')!;
</script>

<ServicePage {service} />
