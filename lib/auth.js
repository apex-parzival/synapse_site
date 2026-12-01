// One staff account, set in Vercel → Settings → Environment Variables:
//   STAFF_USER      (optional, defaults to "staff")
//   STAFF_PASSWORD  (required to enable Staff login)
//   SESSION_SECRET  (optional; any long random text. Changing it signs everyone out.)
import crypto from 'node:crypto';

const COOKIE = 'smc_session';

export function staffUser() {
	return (process.env.STAFF_USER || 'staff').trim();
}

export function loginConfigured() {
	return !!process.env.STAFF_PASSWORD;
}

function secret() {
	return process.env.SESSION_SECRET || crypto.createHash('sha256').update('smc-demo|' + staffUser() + '|' + (process.env.STAFF_PASSWORD || '')).digest('hex');
}

const sign = (s) => crypto.createHmac('sha256', secret()).update(s).digest('base64url');

function same(a, b) {
	const x = crypto.createHash('sha256').update(String(a)).digest();
	const y = crypto.createHash('sha256').update(String(b)).digest();
	return crypto.timingSafeEqual(x, y);
}

export function checkCredentials(user, pass) {
	if (!loginConfigured()) return false;
	const okUser = same((user || '').trim().toLowerCase(), staffUser().toLowerCase());
	const okPass = same(pass || '', process.env.STAFF_PASSWORD);
	return okUser && okPass;
}

export function cookies(req) {
	const out = {};
	(req.headers.get('cookie') || '').split(';').forEach((p) => {
		const i = p.indexOf('=');
		if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
	});
	return out;
}

/** The signed-in session token, or null. */
export function session(req) {
	if (!loginConfigured()) return null;
	const tok = cookies(req)[COOKIE];
	if (!tok || tok.indexOf('.') < 0) return null;
	const [body, sig] = tok.split('.');
	if (!same(sig, sign(body))) return null;
	try {
		const p = JSON.parse(Buffer.from(body, 'base64url').toString());
		if (!p.exp || p.exp < Date.now()) return null;
		return tok;
	} catch {
		return null;
	}
}

export function csrfFor(tok) {
	return sign('csrf|' + tok).slice(0, 32);
}

export function checkCsrf(req, value) {
	const tok = session(req);
	return !!tok && !!value && same(value, csrfFor(tok));
}

function secureFlag(req) {
	return new URL(req.url).protocol === 'https:' ? '; Secure' : '';
}

export function loginCookie(req, remember) {
	const days = remember ? 30 : 1;
	const body = Buffer.from(JSON.stringify({ u: staffUser(), exp: Date.now() + days * 864e5 })).toString('base64url');
	const tok = body + '.' + sign(body);
	return `${COOKIE}=${tok}; Path=/; HttpOnly; SameSite=Lax${secureFlag(req)}` + (remember ? `; Max-Age=${days * 86400}` : '');
}

export function logoutCookie(req) {
	return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax${secureFlag(req)}; Max-Age=0`;
}

/** Only allow redirects back to a page on this site. */
export function safeRedirect(v) {
	return typeof v === 'string' && /^\/(?!\/)[A-Za-z0-9\-._~/?#=&%]*$/.test(v) ? v : '/';
}
