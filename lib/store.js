// Where the site content and uploaded photos live.
//
// On Vercel: Vercel Blob (connect a Blob store to the project; Vercel then provides
// BLOB_READ_WRITE_TOKEN automatically). Each save writes a new content file, so the
// newest file is the current version and older ones are the undo history.
// On your own computer (no token): files in ./.data, for testing with dev-server.mjs.
import { promises as fs } from 'node:fs';
import path from 'node:path';

const KEEP = 16; // current version + 15 undo steps
const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
const onVercel = !!process.env.VERCEL;
const LOCAL_DIR = path.join(process.cwd(), '.data');

export class StorageError extends Error {}

function stamp() {
	return String(Date.now()).padStart(15, '0') + '-' + Math.random().toString(36).slice(2, 8);
}

async function blob() {
	return import('@vercel/blob');
}

/* ---------- versions ---------- */

async function listVersions() {
	if (useBlob) {
		const { list } = await blob();
		let out = [], cursor;
		do {
			const r = await list({ prefix: 'content/', cursor, limit: 1000 });
			out = out.concat(r.blobs.map((b) => ({ id: b.pathname, url: b.url })));
			cursor = r.hasMore ? r.cursor : undefined;
		} while (cursor);
		return out.sort((a, b) => (a.id < b.id ? 1 : -1)); // newest first
	}
	if (onVercel) return [];
	const dir = path.join(LOCAL_DIR, 'content');
	const files = await fs.readdir(dir).catch(() => []);
	return files.filter((f) => f.endsWith('.json')).sort().reverse().map((f) => ({ id: f, file: path.join(dir, f) }));
}

async function readVersion(v) {
	if (v.url) {
		const r = await fetch(v.url, { cache: 'no-store' });
		if (!r.ok) throw new StorageError('Could not read the saved content (' + r.status + ').');
		return r.json();
	}
	return JSON.parse(await fs.readFile(v.file, 'utf8'));
}

async function removeVersions(vs) {
	if (!vs.length) return;
	if (useBlob) {
		const { del } = await blob();
		await del(vs.map((v) => v.url));
		return;
	}
	await Promise.all(vs.map((v) => fs.unlink(v.file).catch(() => {})));
}

function requireWritable() {
	if (!useBlob && onVercel) {
		throw new StorageError('Saving is not set up yet: in Vercel, open this project → Storage → create a Blob store and connect it, then redeploy.');
	}
}

/** The current content (only the keys that have been edited) and how many undo steps exist. */
export async function loadContent() {
	const vs = await listVersions();
	if (!vs.length) return { data: {}, history: 0 };
	return { data: await readVersion(vs[0]), history: vs.length };
}

export async function saveContent(data) {
	requireWritable();
	const body = JSON.stringify(data);
	const name = 'content/' + stamp() + '.json';
	if (useBlob) {
		const { put } = await blob();
		await put(name, body, { access: 'public', contentType: 'application/json', addRandomSuffix: false, cacheControlMaxAge: 60 });
	} else {
		await fs.mkdir(path.join(LOCAL_DIR, 'content'), { recursive: true });
		await fs.writeFile(path.join(LOCAL_DIR, name), body);
	}
	const vs = await listVersions();
	await removeVersions(vs.slice(KEEP));
}

/** Throw away the newest version (the last save). */
export async function undoLast() {
	requireWritable();
	const vs = await listVersions();
	if (!vs.length) throw new StorageError('There is no earlier version to go back to.');
	await removeVersions([vs[0]]);
}

/* ---------- photos ---------- */

export async function saveImage(bytes, contentType, ext) {
	requireWritable();
	const name = 'uploads/' + stamp() + '.' + ext;
	if (useBlob) {
		const { put } = await blob();
		const r = await put(name, bytes, { access: 'public', contentType, addRandomSuffix: false });
		return r.url;
	}
	await fs.mkdir(path.join(LOCAL_DIR, 'uploads'), { recursive: true });
	await fs.writeFile(path.join(LOCAL_DIR, name), Buffer.from(bytes));
	return '/' + name;
}
