<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { AdminDocument } from '#lib/types';

	interface Props {
		document: AdminDocument;
	}

	let { document }: Props = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<article class="overflow-hidden rounded-xl border border-line bg-cream-50">
	{#if document.mime === 'image' && document.url}
		<a
			href={document.url}
			target="_blank"
			rel="noreferrer"
			class="group relative block h-40 overflow-hidden bg-cream-100"
		>
			<img
				src={document.url}
				alt={document.label}
				class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
				loading="lazy"
			/>
			<span
				class="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-navy-950/80 px-2 py-1 text-[0.6rem] font-semibold text-cream-50 backdrop-blur"
			>
				<Icon name="eye" size={11} />
				Preview
			</span>
		</a>
	{:else}
		<a
			href={document.url || undefined}
			target="_blank"
			rel="noreferrer"
			class="flex h-40 items-center justify-center bg-cream-100 transition hover:bg-cream-200"
			aria-label={document.url ? `Open ${document.label}` : `${document.label} unavailable`}
		>
			<span class="flex flex-col items-center gap-2 text-muted">
				<Icon name="file-text" size={26} />
				<span class="text-[0.62rem] font-semibold tracking-[0.1em] uppercase">
					{document.mime === 'pdf' ? 'PDF document' : 'Document'}
				</span>
			</span>
		</a>
	{/if}

	<div class="border-t border-line p-3">
		<p class="text-[0.6rem] font-semibold tracking-[0.1em] text-muted uppercase">
			{document.label}
		</p>
		<p class="mt-1 truncate text-xs font-medium text-navy-900" title={document.name}>
			{document.name}
		</p>
		<div class="mt-2.5 flex items-center gap-3 text-[0.68rem] font-semibold">
			{#if document.url}
				<a
					href={document.url}
					target="_blank"
					rel="noreferrer"
					class="inline-flex items-center gap-1 text-gold-700 transition hover:text-navy-900"
				>
					Open
					<Icon name="arrow-up-right" size={11} />
				</a>
			{:else}
				<span class="text-muted">Unavailable</span>
			{/if}
			{#if document.downloadUrl}
				<a
					href={document.downloadUrl}
					class="inline-flex items-center gap-1 text-navy-900 transition hover:text-gold-700"
				>
					<Icon name="download" size={11} />
					Download
				</a>
			{/if}
		</div>
	</div>
</article>
