import { services } from '#lib/data/services';
import { site } from '#lib/data/site';

export const prerender = true;

export function GET() {
	const paths = [
		'/',
		'/about',
		'/contact',
		...services.map((service) => `/${service.slug}`),
		'/privacy',
		'/terms',
		'/cookies',
		'/accessibility'
	];

	const urls = paths
		.map(
			(path) =>
				`<url><loc>${site.url}${path === '/' ? '' : path}</loc><changefreq>monthly</changefreq><priority>${path === '/' ? '1.0' : '0.7'}</priority></url>`
		)
		.join('');

	const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml'
		}
	});
}
