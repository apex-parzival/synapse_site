// "Staff login" page: the same look as the WordPress sign-in screen in the theme.
import { checkCredentials, loginConfigured, loginCookie, safeRedirect, session } from '../lib/auth.js';

const page = ({ error = '', user = '', redirect = '/' } = {}) => {
	const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	const notice = !loginConfigured()
		? '<div id="login_error" class="notice notice-error"><p><strong>Staff login is not set up yet.</strong> In Vercel, add the environment variable <code>STAFF_PASSWORD</code> to this project and redeploy.</p></div>'
		: error
			? `<div id="login_error" class="notice notice-error"><p>${esc(error)}</p></div>`
			: '';
	return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Staff login - Synapse Medical Centre</title>
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..600,0..100;1,9..144,300..600,0..100&family=Manrope:wght@400..800&display=swap">
<link rel="stylesheet" href="/assets/css/login.css">
<style>
	*, *::before, *::after { box-sizing: border-box; }
	body { margin: 0; }
	#login h1 { margin: 0; text-align: center; }
	#login h1 a { display: block; margin-left: auto; margin-right: auto; background-image: url(/assets/img/logo.png); background-repeat: no-repeat; text-indent: -9999px; overflow: hidden; }
	.login form p { margin: 0 0 16px; }
	.login label { display: block; }
	.login form .input { display: block; width: 100%; font-family: inherit; color: #1a2b45; }
	.login .forgetmenot label { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; }
	.login .forgetmenot input { width: 18px; height: 18px; accent-color: #22c3b0; }
	.wp-core-ui .button-primary { cursor: pointer; font-family: inherit; }
	.login #login_error { margin: 0 0 18px; padding: 12px 16px; background: #fff; border-left: 4px solid #ff7a6b; }
	.login #login_error p { margin: 0; }
	.login #backtoblog a { text-decoration: none; }
	.login #login_error code { background: #f3f5f9; padding: 1px 5px; border-radius: 4px; }
</style>
</head>
<body class="login wp-core-ui">
<div id="login">
	<h1><a href="/">Synapse Medical Centre</a></h1>
	${notice}
	<form name="loginform" id="loginform" action="/staff-login" method="post">
		<p>
			<label for="user_login">Username</label>
			<input type="text" name="log" id="user_login" class="input" value="${esc(user)}" autocomplete="username" autocapitalize="off" required>
		</p>
		<p>
			<label for="user_pass">Password</label>
			<input type="password" name="pwd" id="user_pass" class="input" autocomplete="current-password" required>
		</p>
		<p class="forgetmenot"><label><input name="rememberme" type="checkbox" value="1"> Remember me</label></p>
		<p class="submit">
			<input type="hidden" name="redirect_to" value="${esc(redirect)}">
			<input type="submit" id="wp-submit" class="button button-primary button-large" value="Log In">
		</p>
	</form>
	<p id="backtoblog"><a href="/">&larr; Go to Synapse Medical Centre</a></p>
</div>
</body>
</html>`;
};

const html = (body, extra = {}) => new Response(body, {
	status: extra.status || 200,
	headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', ...(extra.headers || {}) },
});

export async function GET(req) {
	const redirect = safeRedirect(new URL(req.url).searchParams.get('redirect_to'));
	if (session(req)) return new Response(null, { status: 303, headers: { Location: redirect } });
	return html(page({ redirect }));
}

export async function POST(req) {
	const form = await req.formData();
	const user = String(form.get('log') || '');
	const redirect = safeRedirect(String(form.get('redirect_to') || '/'));
	if (!checkCredentials(user, String(form.get('pwd') || ''))) {
		await new Promise((r) => setTimeout(r, 700)); // slow down password guessing
		return html(page({ error: 'The username or password is incorrect.', user, redirect }), { status: 401 });
	}
	return new Response(null, {
		status: 303,
		headers: { Location: redirect, 'Set-Cookie': loginCookie(req, form.get('rememberme') === '1'), 'Cache-Control': 'no-store' },
	});
}
