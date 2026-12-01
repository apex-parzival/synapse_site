// Run the site on your own computer:  STAFF_PASSWORD=yourpassword node dev-server.mjs
// Then open http://localhost:3000. Content and photos are stored in ./.data.
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.PORT || 3000);
const ROOT = process.cwd();
const config = JSON.parse(await fs.readFile(path.join(ROOT, 'vercel.json'), 'utf8'));
const TYPES = { '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.webp': 'image/webp', '.gif': 'image/gif', '.txt': 'text/plain', '.json': 'application/json' };

async function serveFile(file, res) {
	try {
		const buf = await fs.readFile(file);
		res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
		res.end(buf);
		return true;
	} catch {
		return false;
	}
}

http.createServer(async (req, res) => {
	try {
		let url = new URL(req.url, `http://localhost:${PORT}`);
		const rw = config.rewrites.find((r) => r.source === url.pathname);
		if (rw) url = new URL(rw.destination, url);

		if (url.pathname.startsWith('/api/')) {
			const name = url.pathname.slice(5).replace(/[^a-z-]/g, '');
			const mod = await import(path.join(ROOT, 'api', name + '.js').replace(/\\/g, '/').replace(/^([A-Za-z]):/, 'file:///$1:'));
			const handler = mod[req.method];
			if (!handler) { res.writeHead(405); return res.end(); }
			const chunks = [];
			for await (const c of req) chunks.push(c);
			const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
			const response = await handler(request);
			const headers = {};
			response.headers.forEach((v, k) => { if (k !== 'set-cookie') headers[k] = v; });
			const cookies = response.headers.getSetCookie();
			if (cookies.length) headers['set-cookie'] = cookies;
			res.writeHead(response.status, headers);
			return res.end(Buffer.from(await response.arrayBuffer()));
		}
		if (url.pathname.startsWith('/uploads/') && await serveFile(path.join(ROOT, '.data', path.normalize(url.pathname)), res)) return;
		if (await serveFile(path.join(ROOT, 'public', path.normalize(decodeURIComponent(url.pathname))), res)) return;
		res.writeHead(404, { 'Content-Type': 'text/plain' });
		res.end('Not found');
	} catch (err) {
		console.error(err);
		res.writeHead(500, { 'Content-Type': 'text/plain' });
		res.end('Server error');
	}
}).listen(PORT, () => console.log(`Synapse site running at http://localhost:${PORT}`));
