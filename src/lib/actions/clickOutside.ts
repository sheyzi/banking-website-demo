export function clickOutside(node: HTMLElement, handler: () => void) {
	const listener = (event: MouseEvent) => {
		if (event.target instanceof Node && !node.contains(event.target)) {
			handler();
		}
	};

	document.addEventListener('click', listener, true);

	return {
		update(nextHandler: () => void) {
			handler = nextHandler;
		},
		destroy() {
			document.removeEventListener('click', listener, true);
		}
	};
}
