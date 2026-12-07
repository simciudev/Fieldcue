import type { APIRoute } from 'astro';
import { SITE } from '../site';

// Indexable pages. Add a path here when you add a page.
const PAGES = ['/'];

export const GET: APIRoute = ({ url }) => {
	const origin = SITE.url || url.origin;
	const urls = PAGES.map((p) => `  <url><loc>${new URL(p, origin).href}</loc></url>`).join('\n');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
	);
};
