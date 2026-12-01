// "Export content": downloads everything staff have changed, for importing into the
// WordPress theme (Appearance → Synapse content → Import) after approval.
import { session } from '../lib/auth.js';
import { loadContent } from '../lib/store.js';

export async function GET(req) {
	if (!session(req)) return new Response('Please log in first.', { status: 403 });
	let data;
	try {
		({ data } = await loadContent());
	} catch (err) {
		return new Response('Could not read the content: ' + (err && err.message ? err.message : String(err)), { status: 500 });
	}
	const body = JSON.stringify({ format: 'synapse-content', version: 1, exported: new Date().toISOString(), content: data }, null, 2);
	const day = new Date().toISOString().slice(0, 10);
	return new Response(body, {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Content-Disposition': `attachment; filename="synapse-content-${day}.json"`,
			'Cache-Control': 'no-store',
		},
	});
}
