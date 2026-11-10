<script lang="ts">
	import type { IconName } from './icon-types';

	interface IconShape {
		paths: string[];
		circles?: [number, number, number][];
		filled?: boolean;
	}

	const icons: Record<IconName, IconShape> = {
		'arrow-right': { paths: ['M5 12h14', 'm13 6 6 6-6 6'] },
		'arrow-up-right': { paths: ['M7 17 17 7', 'M7 7h10v10'] },
		'chevron-down': { paths: ['m6 9 6 6 6-6'] },
		menu: { paths: ['M4 7h16', 'M4 12h16', 'M4 17h16'] },
		x: { paths: ['M6 6l12 12', 'M18 6 6 18'] },
		check: { paths: ['m5 12 4 4L19 6'] },
		'check-circle': {
			paths: ['M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Z', 'm8.5 12 2.5 2.5 4.5-4.5']
		},
		star: {
			paths: ['m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9L12 3Z'],
			filled: true
		},
		wallet: {
			paths: ['M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z', 'M3 10h18'],
			circles: [[17, 14.5, 1]]
		},
		landmark: {
			paths: [
				'M3 21h18',
				'M5 21V10',
				'M9 21V10',
				'M15 21V10',
				'M19 21V10',
				'M3 10l9-6 9 6',
				'M4 10h16'
			]
		},
		'credit-card': { paths: ['M3 6h18v12H3z', 'M3 10h18', 'M7 15h3'] },
		'trending-up': { paths: ['m3 17 6-6 4 4 8-8', 'M15 7h6v6'] },
		'trending-down': { paths: ['m3 7 6 6 4-4 8 8', 'M21 17h-6v-6'] },
		coins: {
			paths: [
				'M12 8c-4.4 0-8-1.3-8-3s3.6-3 8-3 8 1.3 8 3-3.6 3-8 3Z',
				'M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5',
				'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'
			]
		},
		building: {
			paths: [
				'M4 21V7l8-4 8 4v14',
				'M9 21v-4h6v4',
				'M8 9h.01',
				'M12 9h.01',
				'M16 9h.01',
				'M8 13h.01',
				'M12 13h.01',
				'M16 13h.01'
			]
		},
		briefcase: { paths: ['M3 8h18v11H3z', 'M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2', 'M3 12h18'] },
		home: { paths: ['m3 11 9-8 9 8', 'M5 10v10h14V10', 'M9 20v-6h6v6'] },
		car: {
			paths: [
				'M5 17h14',
				'M6 17l-1.5-5.5A2 2 0 0 1 6.4 9h11.2a2 2 0 0 1 1.9 2.5L18 17',
				'M6 17v2',
				'M18 17v2',
				'M8 13h.01',
				'M16 13h.01'
			]
		},
		'graduation-cap': {
			paths: ['m2 9 10-5 10 5-10 5L2 9Z', 'M6 11v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4']
		},
		'shield-check': {
			paths: ['M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z', 'm9 12 2 2 4-4']
		},
		heart: {
			paths: [
				'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z'
			]
		},
		users: {
			paths: [
				'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
				'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
				'M22 21v-2a4 4 0 0 0-3-3.9',
				'M16 3.1a4 4 0 0 1 0 7.8'
			]
		},
		phone: {
			paths: [
				'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2Z'
			]
		},
		mail: { paths: ['M3 6h18v12H3z', 'm3 7 9 6 9-6'] },
		'map-pin': {
			paths: ['M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z'],
			circles: [[12, 10, 3]]
		},
		clock: { paths: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', 'M12 7v5l3 2'] },
		lock: { paths: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'] },
		sparkles: {
			paths: [
				'm12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z',
				'M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z'
			]
		},
		calculator: {
			paths: [
				'M6 3h12v18H6z',
				'M9 7h6',
				'M9 11h.01',
				'M12 11h.01',
				'M15 11h.01',
				'M9 15h.01',
				'M12 15h.01',
				'M15 15h.01',
				'M9 19h6'
			]
		},
		chart: { paths: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2'] },
		smartphone: { paths: ['M7 2h10v20H7z', 'M11 18h2'] },
		'file-text': { paths: ['M6 2h8l4 4v16H6z', 'M14 2v5h5', 'M9 13h6', 'M9 17h6'] },
		'layout-dashboard': {
			paths: ['M3 3h7v7H3z', 'M14 3h7v4h-7z', 'M14 10h7v11h-7z', 'M3 14h7v7H3z']
		},
		send: { paths: ['m22 2-7 20-4-9-9-4Z', 'M22 2 11 13'] },
		globe: {
			paths: [
				'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
				'M3 12h18',
				'M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z'
			]
		},
		download: { paths: ['M12 3v12', 'm7 10 5 5 5-5', 'M5 21h14'] },
		settings: {
			paths: [
				'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
				'M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z'
			]
		},
		'help-circle': {
			paths: [
				'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
				'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4',
				'M12 17h.01'
			]
		},
		bell: { paths: ['M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9', 'M10 21h4'] },
		copy: { paths: ['M8 8h12v12H8z', 'M16 8V4H4v12h4'] },
		user: { paths: ['M20 21a8 8 0 0 0-16 0', 'M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'] },
		'log-out': { paths: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'm16 17 5-5-5-5', 'M21 12H9'] },
		'chevron-right': { paths: ['m9 6 6 6-6 6'] },
		'arrow-down-left': { paths: ['M17 7 7 17', 'M17 17H7V7'] },
		receipt: {
			paths: ['M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3Z', 'M9 8h6', 'M9 12h6', 'M9 16h4']
		},
		plus: { paths: ['M12 5v14', 'M5 12h14'] },
		'arrow-left': { paths: ['M19 12H5', 'm12 19-7-7 7-7'] },
		'alert-triangle': {
			paths: [
				'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
				'M12 9v4',
				'M12 17h.01'
			]
		},
		upload: { paths: ['M12 16V4', 'm7 9 5-5 5 5', 'M5 20h14'] },
		hash: { paths: ['M4 9h16', 'M4 15h16', 'M10 3 8 21', 'M16 3l-2 18'] },
		'refresh-cw': {
			paths: [
				'M21 12a9 9 0 0 1-9 9 9 9 0 0 1-6.7-2.8L3 16',
				'M3 21v-5h5',
				'M3 12a9 9 0 0 1 9-9 9 9 0 0 1 6.7 2.8L21 8',
				'M21 3v5h-5'
			]
		},
		'trash-2': {
			paths: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6', 'M10 11v6', 'M14 11v6']
		},
		eye: {
			paths: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z'],
			circles: [[12, 12, 3]]
		},
		'eye-off': {
			paths: [
				'm3 3 18 18',
				'M10.6 10.6a2 2 0 0 0 2.8 2.8',
				'M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1',
				'M6.6 6.6C3.7 8.6 2 12 2 12s3.5 7 10 7a10.4 10.4 0 0 0 5.4-1.6'
			]
		},
		bookmark: { paths: ['M6 3h12v18l-6-4-6 4V3Z'] },
		search: { paths: ['m21 21-4.3-4.3'], circles: [[11, 11, 7]] }
	};

	interface Props {
		name: IconName;
		size?: number;
		strokeWidth?: number;
		class?: string;
		label?: string;
	}

	let { name, size = 24, strokeWidth = 1.7, class: className = '', label }: Props = $props();
	const icon = $derived(icons[name]);
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width={strokeWidth}
	stroke-linecap="round"
	stroke-linejoin="round"
	class={className}
	aria-hidden={label ? undefined : 'true'}
	aria-label={label}
	role={label ? 'img' : undefined}
>
	{#each icon.paths as d (d)}
		<path
			{d}
			fill={icon.filled ? 'currentColor' : 'none'}
			stroke={icon.filled ? 'none' : 'currentColor'}
		/>
	{/each}
	{#each icon.circles ?? [] as [cx, cy, r] (cx)}
		<circle {cx} {cy} {r} />
	{/each}
</svg>
