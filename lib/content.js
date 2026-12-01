// Reading and cleaning content. Mirrors inc/content.php and inc/editor.php in the theme,
// so a file exported here imports cleanly into WordPress.
import sanitizeHtml from 'sanitize-html';
import { SCHEMA, ICONS } from './schema.js';

const ALLOWED = {
	allowedTags: ['strong', 'b', 'em', 'i', 'br', 'span', 'a'],
	allowedAttributes: { span: ['class'], a: ['href', 'target', 'rel'] },
	allowedSchemes: ['http', 'https', 'mailto', 'tel'],
	disallowedTagsMode: 'discard',
};

export function kses(v) {
	return sanitizeHtml(String(v ?? ''), ALLOWED);
}

/** Same clean-up as smc_clean_html() in the theme. */
export function cleanHtml(v) {
	let s = typeof v === 'string' ? v : '';
	s = s.replace(/<(div|p)[^>]*>/gi, '<br>').replace(/<\/(div|p)>/gi, '');
	s = s.replace(/(<br\s*\/?>\s*)+$/i, '').replace(/^(\s*<br\s*\/?>)+/i, '');
	s = s.replace(/ /g, '&nbsp;');
	return kses(s).trim();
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
					else row[field] = ICONS.includes(raw) ? raw : 'plus';
				}
				items.push(row);
			}
			if (items.length) out[key] = items;
		}
	}
	return out;
}
