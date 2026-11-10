<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';

	type Variant = 'primary' | 'gold' | 'outline-light' | 'outline-dark' | 'ghost';
	type Size = 'sm' | 'md' | 'lg';

	interface Props {
		href?: string;
		variant?: Variant;
		size?: Size;
		type?: 'button' | 'submit' | 'reset';
		form?: string;
		class?: string;
		disabled?: boolean;
		onclick?: (event: MouseEvent) => void;
		children: Snippet;
	}

	let {
		href,
		variant = 'primary',
		size = 'md',
		type = 'button',
		form,
		class: className = '',
		disabled = false,
		onclick,
		children
	}: Props = $props();

	const base =
		'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold tracking-[-0.01em] transition duration-200 disabled:cursor-not-allowed disabled:opacity-50';

	const variants = {
		primary: 'bg-navy-900 text-cream-50 hover:bg-navy-800',
		gold: 'bg-gold-500 text-navy-950 hover:bg-gold-500/90',
		'outline-light':
			'border border-cream-50/35 text-cream-50 hover:border-cream-50/70 hover:bg-cream-50/10',
		'outline-dark':
			'border border-navy-900/20 text-navy-900 hover:border-navy-900/45 hover:bg-navy-900/5',
		ghost: 'text-navy-900 hover:bg-navy-900/5'
	};

	const sizes = {
		sm: 'px-4 py-2 text-sm',
		md: 'px-5 py-2.5 text-sm',
		lg: 'px-6 py-3.5 text-base'
	};

	const classes = $derived(`${base} ${variants[variant]} ${sizes[size]} ${className}`);
	const resolvePath = resolve as (path: string) => string;
	const resolvedHref = $derived(
		href ? (href.startsWith('/') ? resolvePath(href.slice(1)) : href) : undefined
	);
</script>

{#if resolvedHref}
	<a href={resolvedHref} class={classes} {onclick}>
		{@render children()}
	</a>
{:else}
	<button {type} {form} {disabled} class={classes} {onclick}>
		{@render children()}
	</button>
{/if}
