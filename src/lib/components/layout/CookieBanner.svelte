<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import Button from '#lib/components/ui/Button.svelte';

	const storageKey = 'bmu-cookie-consent';
	let visible = $state(false);

	onMount(() => {
		try {
			visible = !localStorage.getItem(storageKey);
		} catch {
			visible = false;
		}
	});

	function close(value: 'accepted' | 'dismissed') {
		try {
			localStorage.setItem(storageKey, value);
		} catch {
			// Storage may be unavailable in private browsing. The banner still closes.
		}
		visible = false;
	}
</script>

{#if visible}
	<div
		transition:fly={{ y: 20, duration: 260 }}
		class="fixed inset-x-3 bottom-3 z-40 sm:right-auto sm:left-3 sm:max-w-sm"
		role="region"
		aria-label="Cookie notice"
	>
		<div class="overflow-hidden rounded-xl border border-line bg-cream-50 shadow-soft">
			<div class="h-1 w-full bg-gradient-to-r from-gold-500 via-gold-500/60 to-transparent"></div>
			<div class="p-4">
				<p class="text-xs leading-5 text-muted">
					BMU uses essential cookies to keep the site secure and working. Read our
					<a
						href={resolve('cookies')}
						class="font-medium text-navy-900 underline decoration-gold-500 underline-offset-3"
					>
						Cookie Policy
					</a>.
				</p>
				<div class="mt-3 flex items-center justify-end gap-1.5">
					<Button variant="ghost" size="sm" onclick={() => close('dismissed')}>Dismiss</Button>
					<Button variant="primary" size="sm" onclick={() => close('accepted')}>Accept</Button>
				</div>
			</div>
		</div>
	</div>
{/if}
