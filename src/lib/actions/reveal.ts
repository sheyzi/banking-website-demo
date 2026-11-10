import type { Action } from 'svelte/action';

interface RevealOptions {
	delay?: number;
	threshold?: number;
}

export const reveal: Action<HTMLElement, RevealOptions | undefined> = (node, options = {}) => {
	if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
		return {};
	}

	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	if (reducedMotion) {
		return {};
	}

	node.classList.add('reveal');
	node.style.setProperty('--reveal-delay', `${options.delay ?? 0}ms`);

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					node.classList.add('is-visible');
					observer.disconnect();
					break;
				}
			}
		},
		{ threshold: options.threshold ?? 0.12, rootMargin: '0px 0px -40px 0px' }
	);

	observer.observe(node);

	return {
		destroy() {
			observer.disconnect();
		}
	};
};
