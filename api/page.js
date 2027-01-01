// Renders the Home, About us and Gallery pages with the current content.
import { render } from '../lib/render.js';
import { loadContent } from '../lib/store.js';
import { session, csrfFor, staffUser } from '../lib/auth.js';
import { ICONS } from '../lib/schema.js';

export async function GET(req) {
	const url = new URL(req.url);
	const p = url.searchParams.get('p');
	const page = p === 'about' || p === 'gallery' ? p : 'home';
	const tok = session(req);
	let content = { data: {}, history: 0 };
	let note = '';
	try {
		content = await loadContent();
	} catch (err) {
		note = '<!-- content could not be loaded: showing defaults -->';
		console.error(err);
	}
	const html = render(page, content.data, {
		siteUrl: url.origin + '/',
		editing: !!tok,
		signedIn: !!tok,
		editorConfig: tok
			? {
				ajax: '/api/save',
				nonce: csrfFor(tok),
				icons: ICONS,
				canUndo: content.history > 0,
				placeholder: '/assets/img/placeholder.svg',
				logo: (() => { const v = content.data['brand.logo']; return v && /^(https?:)?\/\//.test(v) ? v : '/assets/' + (v || 'img/logo.png'); })(),
				logout: '/logout',
				user: staffUser(),
			}
			: null,
	});
	return new Response(html + note, {
		headers: {
			'Content-Type': 'text/html; charset=utf-8',
			'Cache-Control': 'no-store',
			'X-Robots-Tag': 'noindex, nofollow',
		},
	});
}
