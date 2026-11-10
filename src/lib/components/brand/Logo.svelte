<script lang="ts">
	interface Props {
		tone?: 'dark' | 'light';
		size?: 'sm' | 'md' | 'lg';
		showWordmark?: boolean;
		class?: string;
	}

	let { tone = 'dark', size = 'md', showWordmark = true, class: className = '' }: Props = $props();

	const clipId = $props.id();

	const marks = {
		sm: 'h-8 w-8',
		md: 'h-10 w-10',
		lg: 'h-12 w-12'
	};

	const words = {
		sm: 'text-lg',
		md: 'text-xl',
		lg: 'text-2xl'
	};
</script>

<span
	class="inline-flex items-center gap-3 {className}"
	role={showWordmark ? undefined : 'img'}
	aria-label={showWordmark ? undefined : 'BMU Bank'}
>
	<svg viewBox="0 0 48 48" class="{marks[size]} shrink-0" aria-hidden="true">
		<defs>
			<clipPath id={clipId}>
				<path
					d="M14 10.5h11.8c5.3 0 9.1 3 9.1 7.8 0 3-1.6 5.3-4.3 6.7 3.6 1.3 5.8 4 5.8 7.6 0 5-4 8.4-9.8 8.4H14V10.5ZM20.3 16.4v5.7h5.3c2.2 0 3.7-1.1 3.7-2.9s-1.5-2.8-3.7-2.8h-5.3ZM20.3 27.4v6h6c2.4 0 4-1.2 4-3s-1.6-3-4-3h-6Z"
					fill-rule="evenodd"
				/>
			</clipPath>
		</defs>
		<rect width="48" height="48" rx="13" fill={tone === 'light' ? '#f7f5f0' : '#0a2540'} />
		<path
			d="M14 10.5h11.8c5.3 0 9.1 3 9.1 7.8 0 3-1.6 5.3-4.3 6.7 3.6 1.3 5.8 4 5.8 7.6 0 5-4 8.4-9.8 8.4H14V10.5ZM20.3 16.4v5.7h5.3c2.2 0 3.7-1.1 3.7-2.9s-1.5-2.8-3.7-2.8h-5.3ZM20.3 27.4v6h6c2.4 0 4-1.2 4-3s-1.6-3-4-3h-6Z"
			fill={tone === 'light' ? '#0a2540' : '#f7f5f0'}
			fill-rule="evenodd"
		/>
		<rect
			x="10"
			y="22.2"
			width="30"
			height="4.6"
			fill="#c6a15b"
			clip-path="url(#{clipId})"
			transform="rotate(-7 24 24.5)"
		/>
	</svg>

	{#if showWordmark}
		<span class="flex flex-col leading-none">
			<span
				class="{words[size]} font-sans font-semibold tracking-[0.16em] {tone === 'light'
					? 'text-cream-50'
					: 'text-navy-900'}"
			>
				BMU
			</span>
			<span
				class="mt-1 font-sans text-[0.55rem] font-semibold tracking-[0.36em] {tone === 'light'
					? 'text-gold-500'
					: 'text-gold-700'}"
			>
				BANK
			</span>
		</span>
	{/if}
</span>
