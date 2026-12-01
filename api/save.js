// Save / undo, called by the on-page editor (same request format as the WordPress theme:
// FormData with action = smc_save | smc_undo, nonce, payload).
import { checkCsrf } from '../lib/auth.js';
import { applyPayload } from '../lib/content.js';
import { loadContent, saveContent, undoLast, StorageError } from '../lib/store.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const fail = (message, status) => json({ success: false, data: { message } }, status);

export async function POST(req) {
	try {
		let form;
		try { form = await req.formData(); } catch { return fail('Bad request.', 400); }
		if (!checkCsrf(req, String(form.get('nonce') || ''))) return fail('Your sign-in has expired. Please log in again.', 403);

		const action = form.get('action');
		if (action === 'smc_undo') {
			await undoLast();
			return json({ success: true, data: { message: 'Restored' } });
		}
		if (action !== 'smc_save') return fail('Unknown action.', 400);

		let payload;
		try { payload = JSON.parse(String(form.get('payload') || '')); } catch { payload = null; }
		if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return fail('Nothing to save.', 400);

		const { data } = await loadContent();
		const next = applyPayload(data, payload);
		if (JSON.stringify(next) !== JSON.stringify(data)) await saveContent(next);
		return json({ success: true, data: { message: 'Saved' } });
	} catch (err) {
		console.error(err);
		return fail(err instanceof StorageError ? err.message : 'Could not save: ' + (err && err.message ? err.message : String(err)), 500);
	}
}
