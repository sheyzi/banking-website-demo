<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { kycDocument } from '#lib/data/kyc';
	import { getSupabaseBrowserClient } from '#lib/supabase/client';

	interface Props {
		label: string;
		hint: string;
		userId: string;
		path: string;
		fileName: string;
		error?: string;
		onchange: (path: string, fileName: string) => void;
		onremove: () => void;
	}

	let { label, hint, userId, path, fileName, error, onchange, onremove }: Props = $props();

	let input: HTMLInputElement | undefined = $state();
	let uploading = $state(false);
	let uploadError = $state('');

	function extensionFor(file: File) {
		if (file.type === 'application/pdf') return 'pdf';
		if (file.type === 'image/png') return 'png';
		return 'jpg';
	}

	async function uploadFile(file: File) {
		uploadError = '';

		if (!(kycDocument.acceptedTypes as readonly string[]).includes(file.type)) {
			uploadError = 'Choose a PNG, JPG, or PDF file.';
			return;
		}

		if (file.size > kycDocument.maxBytes) {
			uploadError = 'The file must be 10 MB or smaller.';
			return;
		}

		uploading = true;

		try {
			const supabase = getSupabaseBrowserClient();
			const pathName = `${userId}/${crypto.randomUUID()}.${extensionFor(file)}`;
			const { error: uploadFailure } = await supabase.storage
				.from(kycDocument.bucket)
				.upload(pathName, file, {
					cacheControl: '3600',
					contentType: file.type,
					upsert: false
				});

			if (uploadFailure) {
				console.error(uploadFailure);
				uploadError = 'We could not upload this document. Try again.';
				return;
			}

			onchange(pathName, file.name);
		} catch (uploadFailure) {
			console.error(uploadFailure);
			uploadError = 'We could not upload this document. Try again.';
		} finally {
			uploading = false;
			if (input) input.value = '';
		}
	}

	function handleInput(event: Event) {
		const element = event.currentTarget as HTMLInputElement;
		const file = element.files?.[0];
		if (file) void uploadFile(file);
	}

	function handleDrop(event: DragEvent) {
		event.preventDefault();
		const file = event.dataTransfer?.files?.[0];
		if (file) void uploadFile(file);
	}

	function remove() {
		uploadError = '';
		if (input) input.value = '';
		onremove();
	}
</script>

<div>
	<p class="text-sm font-medium text-navy-900">{label} <span class="text-gold-700">*</span></p>
	<p class="mt-1 text-xs leading-5 text-muted">{hint}</p>

	<input
		bind:this={input}
		type="file"
		accept={kycDocument.accept}
		class="sr-only"
		onchange={handleInput}
	/>

	{#if path}
		<div
			class="mt-2 flex items-center gap-3 rounded-lg border border-sage-500/30 bg-sage-100/60 px-3.5 py-3"
		>
			<span
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream-50 text-sage-700"
			>
				<Icon name="file-text" size={16} />
			</span>
			<div class="min-w-0 flex-1">
				<p class="truncate text-xs font-semibold text-navy-900">
					{fileName || 'Document uploaded'}
				</p>
				<p class="mt-0.5 text-[0.68rem] text-sage-700">Uploaded</p>
			</div>
			<button
				type="button"
				class="shrink-0 cursor-pointer text-xs font-semibold text-navy-900 transition hover:text-gold-700"
				onclick={() => input?.click()}
			>
				Replace
			</button>
			<button
				type="button"
				class="shrink-0 cursor-pointer text-xs font-semibold text-muted transition hover:text-red-700"
				onclick={remove}
			>
				Remove
			</button>
		</div>
	{:else if uploading}
		<div
			class="mt-2 flex min-h-28 flex-col items-center justify-center rounded-xl border border-dashed border-line bg-cream-100/50 px-4 py-6 text-center"
		>
			<span class="h-6 w-6 animate-spin rounded-full border-2 border-gold-500 border-t-transparent"
			></span>
			<p class="mt-2 text-xs font-semibold text-navy-900">Uploading document...</p>
		</div>
	{:else}
		<button
			type="button"
			class="mt-2 flex min-h-28 w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-line bg-cream-100/50 px-4 py-6 text-center transition hover:border-gold-500/60 hover:bg-gold-100/20"
			onclick={() => input?.click()}
			ondragover={(event) => event.preventDefault()}
			ondrop={handleDrop}
		>
			<span class="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-500">
				<Icon name="upload" size={18} />
			</span>
			<span class="mt-2 text-xs font-semibold text-navy-900">Click to upload or drag and drop</span>
			<span class="mt-1 text-[0.68rem] text-muted">PNG, JPG, or PDF up to 10 MB</span>
		</button>
	{/if}

	{#if error}
		<p class="mt-2 text-xs text-red-700" role="alert">{error}</p>
	{/if}
	{#if uploadError}
		<p class="mt-2 text-xs text-red-700" role="alert">{uploadError}</p>
	{/if}
</div>
