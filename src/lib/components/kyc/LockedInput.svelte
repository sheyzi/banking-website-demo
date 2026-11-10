<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { lockedControlClass } from '#lib/components/ui/control';

	interface Props {
		id: string;
		value: string;
		type?: 'text' | 'email';
	}

	let { id, value, type = 'text' }: Props = $props();
</script>

<div class="relative">
	<input {id} {type} {value} class={lockedControlClass} readonly aria-readonly="true" />
	<span class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted/70">
		<Icon name="lock" size={14} />
	</span>
</div>
