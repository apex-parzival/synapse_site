import { logoutCookie } from '../lib/auth.js';

export async function GET(req) {
	return new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': logoutCookie(req), 'Cache-Control': 'no-store' } });
}
