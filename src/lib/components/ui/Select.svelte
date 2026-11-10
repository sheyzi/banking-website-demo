<script lang="ts">
	import { onDestroy, tick } from 'svelte';
	import { clickOutside } from '#lib/actions/clickOutside';
	import Icon from './Icon.svelte';

	export interface SelectOption {
		value: string;
		label: string;
	}

	interface Props {
		value?: string;
		options: SelectOption[];
		name?: string;
		id?: string;
		placeholder?: string;
		ariaLabel?: string;
		ariaDescribedby?: string;
		invalid?: boolean;
		class?: string;
	}

	let {
		value = $bindable(''),
		options,
		name,
		id,
		placeholder = 'Select an option',
		ariaLabel,
		ariaDescribedby,
		invalid = false,
		class: className = ''
	}: Props = $props();

	const autoId = $props.id();
	const triggerId = $derived(id ?? autoId);
	const listboxId = `${autoId}-listbox`;

	let open = $state(false);
	let activeIndex = $state(-1);
	let search = '';
	let searchTimer: ReturnType<typeof setTimeout> | undefined;

	const selectedOption = $derived(options.find((option) => option.value === value) ?? null);
	const selectedIndex = $derived(options.findIndex((option) => option.value === value));

	function optionId(index: number) {
		return `${autoId}-option-${index}`;
	}

	function openList() {
		open = true;
		activeIndex = selectedIndex >= 0 ? selectedIndex : 0;
	}

	function selectOption(option: SelectOption) {
		value = option.value;
		open = false;
		activeIndex = options.findIndex((item) => item.value === option.value);
	}

	function typeahead(character: string) {
		search += character.toLowerCase();
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => {
			search = '';
		}, 500);

		const match = options.findIndex((option) => option.label.toLowerCase().startsWith(search));

		if (match >= 0) {
			activeIndex = match;
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!open) {
			if (
				event.key === 'ArrowDown' ||
				event.key === 'ArrowUp' ||
				event.key === 'Enter' ||
				event.key === ' '
			) {
				event.preventDefault();
				openList();
				return;
			}

			if (event.key.length === 1) {
				openList();
				typeahead(event.key);
			}

			return;
		}

		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				activeIndex = Math.min(activeIndex + 1, options.length - 1);
				break;
			case 'ArrowUp':
				event.preventDefault();
				activeIndex = Math.max(activeIndex - 1, 0);
				break;
			case 'Home':
				event.preventDefault();
				activeIndex = 0;
				break;
			case 'End':
				event.preventDefault();
				activeIndex = options.length - 1;
				break;
			case 'Enter':
			case ' ':
				event.preventDefault();
				if (options[activeIndex]) {
					selectOption(options[activeIndex]);
				}
				break;
			case 'Escape':
				event.preventDefault();
				open = false;
				break;
			case 'Tab':
				open = false;
				break;
			default:
				if (event.key.length === 1) {
					event.preventDefault();
					typeahead(event.key);
				}
		}
	}

	$effect(() => {
		if (!open || activeIndex < 0) return;

		const index = activeIndex;
		tick().then(() => {
			document.getElementById(optionId(index))?.scrollIntoView({ block: 'nearest' });
		});
	});

	onDestroy(() => {
		clearTimeout(searchTimer);
	});
</script>

<div class="relative {className}" use:clickOutside={() => (open = false)}>
	{#if name}
		<input type="hidden" {name} {value} />
	{/if}

	<button
		type="button"
		id={triggerId}
		class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white px-4 py-3 text-left text-sm shadow-sm transition focus:outline-none {invalid
			? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
			: open
				? 'border-navy-700 ring-2 ring-navy-700/15'
				: 'border-line focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15'}"
		role="combobox"
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-controls={listboxId}
		aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
		aria-label={ariaLabel}
		aria-describedby={ariaDescribedby}
		onclick={() => (open ? (open = false) : openList())}
		onkeydown={handleKeydown}
	>
		<span class="min-w-0 truncate {selectedOption ? 'text-ink' : 'text-muted'}">
			{selectedOption?.label ?? placeholder}
		</span>
		<Icon
			name="chevron-down"
			size={16}
			class="shrink-0 text-muted transition-transform duration-200 {open ? 'rotate-180' : ''}"
		/>
	</button>

	{#if open}
		<ul
			id={listboxId}
			role="listbox"
			aria-label={ariaLabel ?? placeholder}
			class="absolute z-30 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-line bg-cream-50 py-1 shadow-soft"
		>
			{#each options as option, index (option.value)}
				<li
					id={optionId(index)}
					role="option"
					tabindex="-1"
					aria-selected={option.value === value}
					class="flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-sm transition {index ===
					activeIndex
						? 'bg-cream-100 text-navy-900'
						: 'text-navy-800'} {option.value === value ? 'font-semibold' : ''}"
					onclick={() => selectOption(option)}
					onkeydown={(event) => {
						if (event.key === 'Enter' || event.key === ' ') {
							event.preventDefault();
							selectOption(option);
						}
					}}
					onmouseenter={() => (activeIndex = index)}
				>
					<span class="truncate">{option.label}</span>
					{#if option.value === value}
						<Icon name="check" size={16} class="shrink-0 text-gold-600" />
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>
