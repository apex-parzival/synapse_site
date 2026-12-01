// Photo upload from the editor's "Change photo" button.
import { checkCsrf } from '../lib/auth.js';
import { saveImage, StorageError } from '../lib/store.js';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };
const MAX = 4 * 1024 * 1024;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function POST(req) {
	if (!checkCsrf(req, req.headers.get('x-smc-nonce'))) return json({ success: false, data: { message: 'Your sign-in has expired. Please log in again.' } }, 403);
	const type = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
	if (!TYPES[type]) return json({ success: false, data: { message: 'Please choose a JPG, PNG, WebP, GIF or AVIF image.' } }, 415);
	const bytes = new Uint8Array(await req.arrayBuffer());
	if (!bytes.length || bytes.length > MAX) return json({ success: false, data: { message: 'That photo is too large (max 4 MB).' } }, 413);
	try {
		const url = await saveImage(bytes, type, TYPES[type]);
		return json({ success: true, data: { url } });
	} catch (err) {
		console.error(err);
		return json({ success: false, data: { message: err instanceof StorageError ? err.message : 'Could not upload the photo: ' + (err && err.message ? err.message : String(err)) } }, 500);
	}
}
