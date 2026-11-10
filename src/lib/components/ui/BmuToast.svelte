<script lang="ts">
	import Icon from './Icon.svelte';

	interface Props {
		title: string;
		description?: string;
		closeToast?: () => void;
	}

	let { title, description, closeToast }: Props = $props();
</script>

<div
	class="relative w-full overflow-hidden rounded-2xl border border-line bg-cream-50 p-4 shadow-soft"
>
	<div
		class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold-500 via-gold-500/60 to-transparent"
	></div>

	<div class="flex items-start gap-3 pt-1">
		<span
			class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-gold-500"
		>
			<Icon name="check" size={20} strokeWidth={2.2} />
		</span>

		<div class="min-w-0 flex-1">
			<p class="font-serif text-base leading-snug text-navy-900">{title}</p>
			{#if description}
				<p class="mt-1 text-sm leading-5 text-muted">{description}</p>
			{/if}
		</div>

		<button
			type="button"
			class="-mt-1 -mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-cream-100 hover:text-navy-900"
			aria-label="Close notification"
			onclick={closeToast}
		>
			<Icon name="x" size={16} />
		</button>
	</div>
</div>
