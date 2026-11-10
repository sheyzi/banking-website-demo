<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { depositProof } from '#lib/data/deposit';
	import { formatFileSize } from '#lib/utils/format';

	export type ProofUploadState = 'idle' | 'uploading' | 'uploaded' | 'error';

	interface Props {
		status: ProofUploadState;
		fileName: string;
		fileSize: number;
		error: string;
		onfile: (event: Event) => void;
		onremove: () => void;
	}

	let { status, fileName, fileSize, error, onfile, onremove }: Props = $props();

	let input: HTMLInputElement | undefined = $state();

	function remove() {
		if (input) input.value = '';
		onremove();
	}
</script>

<div class="mt-3">
	{#if status === 'uploaded'}
		<div
			class="flex min-w-0 items-center gap-3 rounded-lg border border-sage-500/30 bg-sage-100/60 px-3.5 py-3"
		>
			<span
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream-50 text-sage-700"
			>
				<Icon name="file-text" size={16} />
			</span>
			<div class="min-w-0 flex-1">
				<p class="truncate text-xs font-semibold text-navy-900">{fileName}</p>
				<p class="mt-0.5 text-[0.68rem] text-sage-700">
					Proof uploaded{fileSize ? ` · ${formatFileSize(fileSize)}` : ''}
				</p>
			</div>
			<button
				type="button"
				class="shrink-0 cursor-pointer text-xs font-semibold text-navy-900 transition hover:text-red-700"
				onclick={remove}
			>
				Remove
			</button>
		</div>
	{:else}
		<label
			class="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-line bg-cream-100/50 px-4 py-6 text-center transition focus-within:ring-2 focus-within:ring-gold-500/30 hover:border-gold-500/60 hover:bg-gold-100/20"
		>
			<input
				bind:this={input}
				type="file"
				class="sr-only"
				accept={depositProof.accept}
				onchange={onfile}
			/>
			{#if status === 'uploading'}
				<span
					class="h-5 w-5 animate-spin rounded-full border-2 border-gold-500 border-t-transparent"
				></span>
				<span class="mt-3 text-sm font-semibold text-navy-900">Uploading your proof...</span>
				<span class="mt-1 text-[0.68rem] text-muted">This only takes a moment.</span>
			{:else}
				<span class="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-500">
					<Icon name="upload" size={17} />
				</span>
				<span class="mt-3 text-sm font-semibold text-navy-900">
					{status === 'error' ? 'Choose another file' : 'Upload payment proof'}
				</span>
				<span class="mt-1 text-xs text-muted">PNG, JPG, or PDF up to 10 MB</span>
				<span class="mt-1 text-[0.68rem] text-muted/70">Click the box to choose a file</span>
			{/if}
		</label>
	{/if}

	{#if error}
		<p class="mt-2 text-xs leading-5 text-red-700" role="alert">{error}</p>
	{/if}
</div>
