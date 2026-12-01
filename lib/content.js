// Reading and cleaning content. Mirrors inc/content.php and inc/editor.php in the theme,
// so a file exported here imports cleanly into WordPress.
import { SCHEMA, ICONS } from './schema.js';

/* ---------- HTML allow-list (same rules as the theme's wp_kses list) ----------
   Only <strong> <b> <em> <i> <br> <span class> <a href target rel> survive.
   Every tag is rebuilt from scratch, so nothing else can get through. */
const ALLOWED = {
	strong: [], b: [], em: [], i: [], br: [],
	span: ['class'],
	a: ['href', 'target', 'rel'],
};
const VOID = { br: true };
const ATTR_RE = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

const escText = (s) => s.replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => s.replace(/&(?![a-zA-Z0-9#]+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function decodeForCheck(s) {
	return s
		.replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
		.replace(/&#(\d+);?/g, (_, d) => String.fromCharCode(parseInt(d, 10)))
		.replace(/&colon;/gi, ':').replace(/&tab;|&newline;/gi, '')
		.replace(/[\u0000- \u007f-\u009f]+/g, '');
}

function safeHref(v) {
	const t = decodeForCheck(v).toLowerCase();
	if (/^(https?:|mailto:|tel:)/.test(t)) return true;
	if (/^[a-z][a-z0-9+.-]*:/.test(t)) return false; // any other scheme (javascript:, data:, ...)
	return true; // relative link or #anchor
}

function cleanTag(tag) {
	const m = /^<(\/)?([a-zA-Z][a-zA-Z0-9]*)([\s\S]*?)\/?\s*>$/.exec(tag);
	if (!m) return '';
	const closing = !!m[1];
	const name = m[2].toLowerCase();
	if (!ALLOWED[name]) return '';
	if (closing) return VOID[name] ? '' : `</${name}>`;
	let out = '<' + name;
	const allowed = ALLOWED[name];
	let a;
	ATTR_RE.lastIndex = 0;
	while ((a = ATTR_RE.exec(m[3]))) {
		const attr = a[1].toLowerCase();
		if (!allowed.includes(attr)) continue;
		const val = a[2] ?? a[3] ?? a[4] ?? '';
		if (attr === 'href' && !safeHref(val)) continue;
		if (attr === 'class' && !/^[\w\s-]*$/.test(val)) continue;
		if (attr === 'target' && !/^_(blank|self)$/.test(val)) continue;
		out += ` ${attr}="${escAttr(val)}"`;
	}
	return out + '>';
}

export function kses(v) {
	let s = String(v ?? '');
	s = s.replace(/<!--[\s\S]*?(-->|$)/g, '');
	s = s.replace(/<(script|style|iframe|object|embed|template|noscript|textarea|title|xmp)\b[\s\S]*?(<\/\1\s*>|$)/gi, '');
	let out = '';
	let last = 0;
	const TAG_RE = /<\/?[a-zA-Z][^<>]*>/g;
	let m;
	while ((m = TAG_RE.exec(s))) {
		out += escText(s.slice(last, m.index)) + cleanTag(m[0]);
		last = m.index + m[0].length;
	}
	return out + escText(s.slice(last));
}

/** Same clean-up as smc_clean_html() in the theme. */
export function cleanHtml(v) {
	let s = typeof v === 'string' ? v : '';
	s = s.replace(/<(div|p)[^>]*>/gi, '<br>').replace(/<\/(div|p)>/gi, '');
	s = s.replace(/(<br\s*\/?>\s*)+$/i, '').replace(/^(\s*<br\s*\/?>)+/i, '');
	s = s.replace(/ /g, '&nbsp;');
	return kses(s).trim();
}

/** A calendar date as YYYY-MM-DD, or '' if it isn't a real date (same as smc_clean_date()). */
export function cleanDate(v) {
	const s = typeof v === 'string' ? v.trim() : '';
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
	if (!m) return '';
	const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
	return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? s : '';
}

export function cleanImg(v) {
	const s = typeof v === 'string' ? v.trim() : '';
	if (/^img\/[A-Za-z0-9._-]+$/.test(s)) return s;
	if (/^\/uploads\/[A-Za-z0-9._-]+$/.test(s)) return s; // local testing only
	if (/^https:\/\//i.test(s)) {
		try { return new URL(s).href; } catch { return ''; }
	}
	return '';
}

/** Apply an edit payload ({key: value}) to the stored content, field by field. */
export function applyPayload(data, payload) {
	const out = { ...data };
	for (const [key, value] of Object.entries(payload || {})) {
		const def = SCHEMA[key];
		if (!def) continue;
		if (def.type === 'text') out[key] = cleanHtml(value);
		else if (def.type === 'image') {
			const img = cleanImg(value);
			if (img) out[key] = img;
		} else if (def.type === 'list' && Array.isArray(value)) {
			const items = [];
			for (const item of value.slice(0, 80)) {
				if (!item || typeof item !== 'object') continue;
				const row = {};
				for (const [field, ftype] of Object.entries(def.fields)) {
					const raw = item[field] ?? '';
					if (ftype === 'text') row[field] = cleanHtml(raw);
					else if (ftype === 'image') row[field] = cleanImg(raw);
					else if (ftype === 'flag') row[field] = raw === '1' || raw === true ? '1' : '';
					else if (ftype === 'date') row[field] = cleanDate(raw);
					else row[field] = ICONS.includes(raw) ? raw : 'plus';
				}
				items.push(row);
			}
			if (items.length) out[key] = items;
		}
	}
	return out;
}
