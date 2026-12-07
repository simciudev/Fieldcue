import type { APIRoute } from 'astro';
import { SITE } from '../site';

export const GET: APIRoute = ({ url }) => {
	const origin = SITE.url || url.origin;
	return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
