// Page templates: a direct port of the WordPress theme's PHP templates
// (header.php, footer.php, front-page.php, page-about-us.php, page-gallery.php, template-parts/contact.php).
import { SCHEMA, ICONS } from './schema.js';
import { SPRITE } from './icons.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', copy: '©' };
function plainStr(v) {
	return String(v ?? '')
		.replace(/<br\s*\/?>/gi, ' ')
		.replace(/<[^>]*>/g, '')
		.replace(/&(#\d+|#x[0-9a-f]+|[a-z0-9]+);/gi, (m, e) => {
			if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
			return ENT[e.toLowerCase()] ?? m;
		})
		.replace(/\s+/g, ' ')
		.trim();
}

export function render(page, data, opts) {
	const editing = !!opts.editing;
	const get = (k) => (Object.prototype.hasOwnProperty.call(data, k) ? data[k] : SCHEMA[k] ? SCHEMA[k].default : '');
	const t = (k) => String(get(k) ?? ''); // stored text is cleaned on save; defaults are trusted
	const plain = (k) => plainStr(get(k));
	const img = (v) => {
		v = String(v ?? '');
		if (!v) return '/assets/img/placeholder.svg';
		if (/^(https?:)?\/\//i.test(v) || v[0] === '/') return v;
		return '/assets/' + v.replace(/^\/+/, '');
	};
	const imgUrl = (k) => img(get(k));
	const list = (k) => {
		const v = get(k);
		const fields = SCHEMA[k] && SCHEMA[k].fields;
		if (!Array.isArray(v) || !fields) return [];
		return v.map((it) => {
			const row = {};
			for (const f of Object.keys(fields)) row[f] = it && it[f] != null ? it[f] : '';
			return row;
		});
	};

	/* edit-mode attributes (only for the signed-in staff member) */
	const e = (k) => (editing ? ` data-edit="${esc(k)}"` : '');
	const ei = (k) => (editing ? ` data-edit-img="${esc(k)}" data-val="${esc(get(k))}"` : '');
	const el = (k) => (editing ? ` data-edit-list="${esc(k)}"` : '');
	const f = (field) => (editing ? ` data-field="${esc(field)}"` : '');
	const fi = (field, raw) => (editing ? ` data-field-img="${esc(field)}" data-val="${esc(raw)}"` : '');
	const ficon = (field, icon) => (editing ? ` data-field-icon="${esc(field)}" data-icon="${esc(icon)}"` : '');
	const fflag = (field, on) => (editing ? `<span hidden data-field-flag="${esc(field)}" data-flag="${on ? '1' : ''}"></span>` : '');
	const item = () => (editing ? ' data-item' : '');
	const fdate = (field, raw) => (editing ? ` data-field-date="${esc(field)}" data-val="${esc(raw)}"` : '');
	const fmtDate = (ymd) => {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ymd))) return '';
		const [y, m, d] = String(ymd).split('-');
		return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long' }).format(new Date(ymd + 'T12:00:00Z')) + `, ${m}/${d}/${y}`; // "Saturday, 12/05/2026"
	};

	const icon = (name) => {
		if (!ICONS.includes(name) && !['arrow', 'arrow-ur', 'fax'].includes(name)) name = 'plus';
		return `<svg class="icon" aria-hidden="true"><use href="#i-${esc(name)}"/></svg>`;
	};
	const digits = plain('contact.phone').replace(/\D+/g, '');
	const tel = 'tel:+' + (digits.length === 10 ? '1' + digits : digits);
	const callLabel = plain('contact.phone_label') + ' ' + plain('contact.phone');
	const faxDigits = plain('contact.fax').replace(/\D+/g, '');
	const faxNumber = faxDigits.length >= 10 ? '+' + (faxDigits.length === 10 ? '1' + faxDigits : faxDigits) : '';
	const email = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(plain('contact.email')) ? plain('contact.email') : '';
	const mapLink = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(plain('contact.address'));
	const mapEmbed = 'https://www.google.com/maps?q=' + encodeURIComponent(plain('contact.address')) + '&output=embed&hl=en-US&z=13';
	const num = (i) => String(i + 1).padStart(2, '0');
	const bentoClass = (i, n) => {
		if (i === 0) return ' tile-card--photo';
		if (i === n - 1 && n > 1) {
			if (n % 3 === 0) return ' tile-card--wide';
			if (n % 3 === 1) return ' tile-card--span2';
		}
		return '';
	};
	const people = list('team.people');
	const withPhotos = people.filter((p) => p.soon === '' && String(p.photo).trim() !== '');
	const hours = list('contact.hours');
	const about = '/about-us';
	const galleryUrl = '/gallery';
	const isHome = page === 'home';
	const isGallery = page === 'gallery';
	const isAbout = !isHome && !isGallery;
	const pagePath = isHome ? '/' : isGallery ? galleryUrl : about;
	/* gallery photos that have a picture (rows without one are skipped) */
	const galleryPhotos = list('gallery.items').filter((g) => String(g.photo).trim() !== '');

	/* ---------- header ---------- */
	const title = (isHome ? plain('nav.home') : isGallery ? plain('nav.gallery') : plain('nav.about')) + ' - ' + plain('brand.name');
	const editorHead = editing ? '<link rel="stylesheet" href="/assets/css/editor.css">' : '';
	const editorFoot = editing
		? `<script>window.SMC_EDITOR=${JSON.stringify(opts.editorConfig).replace(/</g, '\\u003c')};</script>
<script src="/assets/js/demo-media.js"></script>
<script src="/assets/js/editor.js"></script>`
		: '';

	const header = `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#071a33">
<script>document.documentElement.classList.add('js')</script>
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32">
<link rel="icon" href="/assets/img/icon-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..600,0..100;1,9..144,300..600,0..100&family=Manrope:wght@400..800&display=swap">
<link rel="stylesheet" href="/assets/css/styles.css">
${editorHead}
<script src="/assets/js/vendor/qrcode.js" defer></script>
<script src="/assets/js/main.js" defer></script>
</head>
<body class="${editing ? 'smc-can-edit' : ''}">
<a class="skip" href="#content">Skip to content</a>
<div class="progress" aria-hidden="true"></div>
${SPRITE}
<header class="header">
	<div class="wrap">
		<a class="brand" href="/">
			<span class="brand-mark"><img src="${esc(imgUrl('brand.logo'))}" alt=""${ei('brand.logo')}></span>
			<span class="brand-name"${e('brand.name')}>${t('brand.name')}</span>
		</a>
		<nav class="nav" aria-label="Main">
			<ul class="nav-links">
				<li><a href="/"${isHome ? ' aria-current="page"' : ''}${e('nav.home')}>${t('nav.home')}</a></li>
				<li><a href="${about}"${isAbout ? ' aria-current="page"' : ''}${e('nav.about')}>${t('nav.about')}</a></li>
				<li><a href="${galleryUrl}"${isGallery ? ' aria-current="page"' : ''}${e('nav.gallery')}>${t('nav.gallery')}</a></li>
				${opts.signedIn
					? `<li><a class="nav-staff" href="/logout" aria-label="Log out"><svg class="icon" aria-hidden="true"><use href="#i-logout"/></svg><span>Log out</span></a></li>`
					: `<li><a class="nav-staff" href="/staff-login?redirect_to=${encodeURIComponent(pagePath)}" rel="nofollow" aria-label="${esc(plain('nav.staff'))}"><svg class="icon" aria-hidden="true"><use href="#i-lock"/></svg><span>${t('nav.staff')}</span></a></li>`}
			</ul>
			<a class="nav-cta" href="${esc(tel)}" data-magnetic aria-label="${esc(callLabel)}"><span class="ico"><svg class="icon"><use href="#i-phone"/></svg></span><span class="lbl">${esc(callLabel)}</span></a>
		</nav>
	</div>
	<div class="holiday-bar" data-holiday-bar data-title="${esc(plain('holidays.title'))}" hidden></div>
</header>
`;

	/* ---------- contact ---------- */
	const contact = `	<section class="section on-light" id="contact" aria-labelledby="contact-title">
		<div class="wrap contact-grid">
			<div class="contact-card on-dark" data-reveal>
				<h2 id="contact-title"${e('contact.title')}>${t('contact.title')}</h2>
				<p class="contact-name"${e('contact.name')}>${t('contact.name')}</p>
				<p class="c-row">
					<span class="ico-tile">${icon('pin')}</span>
					<a href="${esc(mapLink)}" target="_blank" rel="noopener"${e('contact.address')}>${t('contact.address')}</a>
				</p>
				<p class="c-row">
					<span class="ico-tile">${icon('phone')}</span>
					<span><span${e('contact.phone_label')}>${t('contact.phone_label')}</span>&nbsp;<a href="${esc(tel)}"${e('contact.phone')}>${t('contact.phone')}</a></span>
				</p>
				<p class="c-row">
					<span class="ico-tile">${icon('fax')}</span>
					<span${e('contact.fax')}>${t('contact.fax')}</span>
				</p>
				${email || editing ? `<p class="c-row">
					<span class="ico-tile">${icon('mail')}</span>
					<span><span${e('contact.email_label')}>${t('contact.email_label')}</span>&nbsp;<a href="mailto:${esc(email)}"${e('contact.email')}>${t('contact.email')}</a></span>
				</p>` : ''}
				<div class="c-row c-row--hours">
					<span class="ico-tile">${icon('clock')}</span>
					<div class="hours">
						<span class="hours-title"${e('contact.timings')}>${t('contact.timings')}</span>
						<ul${el('contact.hours')}>
							${hours.map((h) => `<li data-hours${item()}><span class="d"><span class="dot"></span><span${f('day')}>${h.day}</span></span> <span class="t"${f('time')}>${h.time}</span></li>`).join('\n\t\t\t\t\t\t\t')}
						</ul>
						<p class="next-closure" data-next-closure hidden></p>
					</div>
				</div>
				<div class="c-qr" data-vcard
					data-name="${esc(plain('contact.name'))}"
					data-address="${esc(plain('contact.address'))}"
					data-phone="${esc(tel.slice(4))}"
					data-fax="${esc(faxNumber)}"
					data-email="${esc(email)}"
					data-url="${esc(opts.siteUrl || '/')}"
					data-hours="${esc(hours.map((h) => plainStr(h.day) + ' ' + plainStr(h.time)).join('; '))}">
					<a class="c-qr__code" href="#" data-qr data-vcard-download download="synapse-medical-centre.vcf" aria-label="${esc(plain('contact.qr_button'))}"></a>
					<div class="c-qr__body">
						<p class="c-qr__title"${e('contact.qr_title')}>${t('contact.qr_title')}</p>
						<p class="c-qr__text"${e('contact.qr_text')}>${t('contact.qr_text')}</p>
						<a class="c-qr__btn" href="#" data-vcard-download download="synapse-medical-centre.vcf">${icon('users')}<span${e('contact.qr_button')}>${t('contact.qr_button')}</span></a>
					</div>
				</div>
			</div>
			<div class="map" data-reveal="clip" style="--d:150ms">
				<iframe title="Google Map" src="${esc(mapEmbed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
				<a class="map-pin" href="${esc(mapLink)}" target="_blank" rel="noopener"><span class="tile">${icon('pin')}</span>${esc(plain('contact.name'))}</a>
			</div>
		</div>
	</section>
`;

	/* ---------- holiday hours list (port of template-parts/holidays.php) ---------- */
	const holidays = list('holidays.items')
		.filter((h) => h.start && (editing || h.confirmed === '1'))
		.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
	const holidaysDialog = `<dialog class="holiday-dialog" id="holiday-hours" aria-labelledby="holiday-title">
	<div class="holiday-dialog__head">
		<span class="ico-tile">${icon('calendar')}</span>
		<h2 id="holiday-title"${e('holidays.title')}>${t('holidays.title')}</h2>
		<button type="button" class="holiday-dialog__close" data-holiday-close aria-label="Close">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
		</button>
	</div>
	<p class="holiday-dialog__regular">${icon('clock')}<span>${hours.map((h) => esc(plainStr(h.day) + ' ' + plainStr(h.time))).join(' &nbsp;·&nbsp; ')}</span></p>
	${editing ? `<p class="holiday-dialog__note">Add holidays, half days and changed hours here. Each one shows in the strip under the menu 7 days before it starts and disappears once it's over. Past entries are hidden from visitors.</p>` : ''}
	<ul class="holiday-list" data-add-label="Add holiday, half day or changed hours" data-add-top${el('holidays.items')}>
		${holidays.map((h) => {
			const hrs = plainStr(h.hours).trim();
			const confirmed = h.confirmed === '1';
			/* the coloured label: Closed / Half day: … / Open … */
			const [hoursClass, hoursLabel] = (!hrs || /^closed$/i.test(hrs))
				? ['is-closed', 'Closed']
				: /^half\b/i.test(hrs)
					? ['is-half', hrs]
					: ['is-reduced', (/^\d/.test(hrs) ? 'Open ' : '') + hrs];
			const hoursCell = `<span class="hol-hours ${hoursClass}"${editing ? ` data-field-hours="hours" data-val="${esc(hrs)}"` : ''}>${esc(hoursLabel)}</span>`;
			return `<li class="hol${confirmed ? '' : ' is-unconfirmed'}${h.end ? '' : ' no-end'}" data-holiday data-start="${esc(h.start)}" data-end="${esc(h.end)}" data-hours-text="${esc(hrs)}" data-name="${esc(plainStr(h.name))}" data-confirmed="${confirmed ? '1' : ''}"${item()}>
			${editing ? `<span hidden data-field-flag="confirmed" data-flag="${confirmed ? '1' : ''}" data-flag-label="Confirmed"></span>` : ''}
			<span class="hol-when">
				<span class="hol-date"${fdate('start', h.start)}>${esc(fmtDate(h.start))}</span>
				${h.end || editing ? `<span class="hol-to">to</span>
				<span class="hol-date hol-date--end"${fdate('end', h.end)}>${esc(fmtDate(h.end))}</span>` : ''}
			</span>
			<span class="hol-name"${f('name')}>${h.name}</span>
			${hoursCell}
		</li>`;
		}).join('\n\t\t')}
	</ul>
</dialog>`;

	/* ---------- footer ---------- */
	const footer = `</main>

<footer class="footer">
	<div class="wrap">
		<div class="footer-top">
			<div>
				<img class="footer-logo" src="${esc(imgUrl('brand.logo'))}" alt="${esc(plain('brand.name'))}" loading="lazy">
				<p class="brand-name">${t('brand.name')}</p>
			</div>
			<div>
				<h4${e('footer.menu')}>${t('footer.menu')}</h4>
				<ul class="footer-links">
					<li><a href="/">${icon('arrow')}${t('nav.home')}</a></li>
					<li><a href="${about}">${icon('arrow')}${t('nav.about')}</a></li>
					<li><a href="${galleryUrl}">${icon('arrow')}${t('nav.gallery')}</a></li>
					<li><a href="#holiday-hours" data-holiday-open>${icon('calendar')}${t('holidays.title')}</a></li>
				</ul>
			</div>
			<div>
				<h4${e('footer.connect')}>${t('footer.connect')}</h4>
				<ul class="footer-contact">
					<li>${icon('pin')}<a href="${esc(mapLink)}" target="_blank" rel="noopener">${t('contact.address')}</a></li>
					<li>${icon('phone')}<span>${t('contact.phone_label')}&nbsp;<a href="${esc(tel)}">${t('contact.phone')}</a></span></li>
					<li>${icon('fax')}<span>${t('contact.fax')}</span></li>
					${email ? `<li>${icon('mail')}<span>${t('contact.email_label')}&nbsp;<a href="mailto:${esc(email)}">${t('contact.email')}</a></span></li>` : ''}
				</ul>
			</div>
		</div>
		<p class="footer-mega" aria-hidden="true">${esc(plain('brand.name'))}</p>
		<div class="footer-bottom">
			<p${e('footer.copy')}>${t('footer.copy')}</p>
			<p>${hours.map((h) => esc(plainStr(h.day) + ' ' + plainStr(h.time))).join(' &nbsp;·&nbsp; ')}</p>
		</div>
	</div>
</footer>

${holidaysDialog}

<button class="to-top" type="button" aria-label="Back to top">
	<svg viewBox="0 0 56 56" aria-hidden="true"><circle class="track" cx="28" cy="28" r="22"/><circle class="ring" cx="28" cy="28" r="22"/><path class="arr" d="M28 35V21M22 27l6-6 6 6"/></svg>
</button>
${editorFoot}
</body>
</html>
`;

	const avatars = (linkTo) => withPhotos.slice(0, 5).map((p) =>
		`<a href="${esc(linkTo)}" aria-label="${esc(plainStr(p.name))}"><img src="${esc(img(p.photo))}" alt=""></a>`).join('');
	const ecg = '<svg class="trust-ecg icon" viewBox="0 0 120 40" aria-hidden="true"><path d="M0 22h34l6-8 6 16 8-26 8 32 6-14h52"/></svg>';
	const pulse = `<div class="float float--pulse" aria-hidden="true">
					<span class="tile">${icon('heart')}</span>
					<svg class="ecg icon" viewBox="0 0 120 40"><path d="M0 22h34l6-8 6 16 8-26 8 32 6-14h52"/></svg>
				</div>`;
	const curve = '<svg class="curve" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 110V60C240 10 480 0 720 30s480 70 720 20v60Z"/></svg>';

	/* ---------- gallery (port of the preview in front-page.php and of page-gallery.php) ---------- */
	const galItem = (g, withCaption) => {
		const photo = String(g.photo || '').trim();
		const caption = plainStr(g.caption);
		return `<li class="gal-item${photo ? '' : ' is-empty'}" data-reveal${withCaption ? item() : ''}>
						<a class="gal-link" href="${esc(img(photo))}" data-gallery-item${caption ? '' : ' aria-label="View photo"'}>
							<img src="${esc(img(photo))}" alt="${esc(caption)}" loading="lazy"${withCaption ? fi('photo', photo) : ''}>
						</a>
						${withCaption ? (editing ? `<p class="gal-cap" data-field="caption" data-ph="Caption (optional)">${g.caption}</p>` : caption ? `<p class="gal-cap">${g.caption}</p>` : '') : ''}
					</li>`;
	};
	const shown = galleryPhotos.slice(0, 6);
	const galleryPreview = galleryPhotos.length || editing ? `<section class="section on-light gallery-preview" id="gallery" aria-labelledby="gal-title">
		<div class="wrap">
			<div class="gallery-head">
				<div>
					<h2 id="gal-title" data-reveal${e('gallery.title')}>${t('gallery.title')}</h2>
					<p class="lead" data-reveal${e('gallery.text')}>${t('gallery.text')}</p>
				</div>
				<div data-reveal><a class="btn btn--dark" href="${galleryUrl}" data-magnetic><span${e('gallery.button')}>${t('gallery.button')}</span> <span class="btn-ico">${icon('arrow')}</span></a></div>
			</div>
			${shown.length ? `<ul class="gallery-mosaic gallery-mosaic--n${shown.length}" data-gallery data-stagger="80">
				${shown.map((g) => galItem(g, false)).join('\n\t\t\t\t')}
			</ul>` : ''}
			${editing ? `<p class="gallery-staff-note">To add, remove, reorder or caption photos, open the <a href="${galleryUrl}">Gallery page</a> and press <strong>Edit page</strong>.${shown.length ? '' : ' This section stays hidden from visitors until the first photo is added.'}</p>` : ''}
		</div>
	</section>
` : '';

	let galleryRows = editing ? list('gallery.items') : galleryPhotos;
	if (editing && !galleryRows.length) galleryRows = [{ photo: '', caption: '' }]; /* an empty slot to start from */
	const galleryBody = `<main id="content">

	<section class="hero hero--page hero--slim on-dark" aria-labelledby="hero-title">
		<canvas class="hero-net" aria-hidden="true"></canvas>
		<div class="wrap">
			<div class="hero-copy">
				<h1 id="hero-title"><span class="line"><span${e('gallery.title')}>${t('gallery.title')}</span></span></h1>
				<p class="lead" data-hero${e('gallery.text')}>${t('gallery.text')}</p>
			</div>
		</div>
		<svg class="curve" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 110V60C240 10 480 0 720 30s480 70 720 20v60Z"/></svg>
	</section>

	<section class="section on-light gallery-section" aria-label="${esc(plain('gallery.title'))}">
		<div class="wrap">
			${galleryRows.length
				? `<ul class="gallery-grid" data-gallery data-stagger="60" data-add-label="Add photos" data-bulk-add data-allow-empty${el('gallery.items')}>
				${galleryRows.map((g) => galItem(g, true)).join('\n\t\t\t\t')}
			</ul>`
				: `<p class="gallery-empty">${icon('spark')}<span${e('gallery.empty')}>${t('gallery.empty')}</span></p>`}
		</div>
	</section>

${contact}`;

	let body;
	if (isHome) {
		const exp = list('home.expertise.items');
		const services = list('home.services.items');
		const expRaw = get('home.expertise.items');
		const expHasPhotoField = Array.isArray(expRaw) && expRaw[0] && typeof expRaw[0] === 'object' && 'photo' in expRaw[0];
		const n = exp.length;
		body = `<main id="content">

	<section class="hero on-dark" aria-labelledby="hero-title">
		<canvas class="hero-net" aria-hidden="true"></canvas>
		<div class="wrap hero-grid">
			<div class="hero-copy">
				${hours.length ? `<p class="status" data-status data-hero>
					<span class="status-ico">${icon('clock')}</span>
					<span class="dot"></span>
					<span class="txt">${esc(plainStr(hours[0].day) + ' ' + plainStr(hours[0].time))}</span>
				</p>` : ''}
				<h1 id="hero-title"><span class="line"><span${e('home.hero.title1')}>${t('home.hero.title1')}</span></span><span class="line"><span><em${e('home.hero.title2')}>${t('home.hero.title2')}</em></span></span></h1>
				<p class="lead" data-hero${e('home.hero.lead')}>${t('home.hero.lead')}</p>
				<div class="hero-actions" data-hero>
					<a class="btn btn--primary" href="${about}" data-magnetic><span${e('home.hero.button')}>${t('home.hero.button')}</span> <span class="btn-ico">${icon('arrow')}</span></a>
					<a class="btn btn--ghost" href="${esc(tel)}" data-magnetic><span class="btn-ico">${icon('phone')}</span>${esc(callLabel)}</a>
				</div>
				<div class="trust" data-hero>
					<div class="avatars">${avatars(about + '#team')}</div>
					<span class="trust-line" aria-hidden="true"></span>
					${ecg}
				</div>
			</div>

			<div class="hero-visual" data-hero>
				<span class="orbit" aria-hidden="true"></span>
				<span class="orbit orbit-2" aria-hidden="true"></span>
				<div class="arch" data-reveal="clip"><img src="${esc(imgUrl('home.hero.image'))}" alt="" fetchpriority="high"${ei('home.hero.image')}></div>
				<div class="float float--logo"><img src="${esc(imgUrl('brand.logo'))}" alt="${esc(plain('brand.name'))}"></div>
				<a class="float float--qr" href="#contact" data-vcard-download download="synapse-medical-centre.vcf" aria-label="${esc(plain('contact.qr_title'))}">
					<span class="float--qr__code" data-qr></span>
					<span class="float--qr__title"${e('contact.qr_title')}>${t('contact.qr_title')}</span>
					<span class="float--qr__hint"${e('contact.qr_hint')}>${t('contact.qr_hint')}</span>
				</a>
				<a class="float float--addr" href="${esc(mapLink)}" target="_blank" rel="noopener">
					<span class="tile">${icon('pin')}</span>
					<span>${t('contact.address')}</span>
				</a>
			</div>
		</div>
		<a class="scroll-cue" href="#expertise" aria-label="${esc(plain('home.expertise.title'))}"></a>
		${curve}
	</section>

	<section class="section on-light" id="expertise" aria-labelledby="exp-title">
		<div class="wrap">
			<div class="section-head">
				<div><h2 id="exp-title" data-reveal${e('home.expertise.title')}>${t('home.expertise.title')}</h2></div>
				<span class="big-ico" data-reveal="scale" aria-hidden="true">${icon('stethoscope')}</span>
			</div>
			<ul class="bento" data-stagger="90"${el('home.expertise.items')}>
				${exp.map((it, i) => {
					/* each card can have its own photo (empty = none); content saved before cards had
					   photos has no "photo" field, and there the first card uses the old single photo */
					let photo = String(it.photo || '').trim();
					if (!photo && i === 0 && !expHasPhotoField) photo = String(get('home.expertise.image') || '');
					return `<li class="tile-card${bentoClass(i, n)}${photo ? ' has-photo' : ''}" data-reveal${item()}>
					${photo || editing ? `<div class="bg${photo ? '' : ' is-empty'}" aria-hidden="true"><img src="${esc(img(photo))}" alt="" loading="lazy"${fi('photo', photo)}></div>` : ''}
					<div class="tile-top"><span class="ico-tile"${ficon('icon', it.icon)}>${icon(it.icon)}</span><span class="num">${num(i)}</span></div>
					<h3${f('text')}>${it.text}</h3>
					<svg class="ecg-wide icon" viewBox="0 0 360 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 38h80l12-10 12 20 16-40 16 54 12-24h62l8-6 8 12 8-6h126"/></svg>
				</li>`;
				}).join('\n\t\t\t\t')}
			</ul>
		</div>
	</section>

	<div class="marquee" aria-hidden="true">
		<div class="marquee-track">
			${[0, 1].map(() => `<div class="marquee-group">${services.map((s) => `<span>${esc(plainStr(s.text))}</span>${icon('spark')}`).join('')}</div>`).join('')}
		</div>
	</div>

	<section class="section section--dark on-dark" id="services" aria-labelledby="svc-title">
		<div class="wrap services-layout">
			<div class="services-aside">
				<h2 id="svc-title" data-reveal${e('home.services.title')}>${t('home.services.title')}</h2>
				<div class="photo" data-reveal="clip">
					<img src="${esc(imgUrl('home.services.image'))}" alt="" loading="lazy"${ei('home.services.image')}>
					<span class="badge-ico" aria-hidden="true">${icon('plus')}</span>
				</div>
			</div>
			<ul class="services-grid" data-stagger="70"${el('home.services.items')}>
				${services.map((s, i) => `<li class="svc" data-reveal${item()}><span class="ico-tile"${ficon('icon', s.icon)}>${icon(s.icon)}</span><h3${f('text')}>${s.text}</h3><span class="num">${num(i)}</span></li>`).join('\n\t\t\t\t')}
			</ul>
		</div>
	</section>

	<section class="section on-light" id="team" aria-labelledby="team-title">
		<div class="wrap team-split">
			<div class="photo-stack">
				<div class="photo-main" data-reveal="clip"><img src="${esc(imgUrl('home.team.image'))}" alt="" loading="lazy"${ei('home.team.image')}></div>
				<a class="people-chip" href="${about}#team">
					<span class="avatars">${withPhotos.slice(0, 5).map((p) => `<span><img src="${esc(img(p.photo))}" alt="${esc(plainStr(p.name))}" loading="lazy"></span>`).join('')}</span>
					<span class="go" aria-hidden="true">${icon('arrow-ur')}</span>
				</a>
			</div>
			<div data-stagger="120">
				<h2 id="team-title" data-reveal${e('home.team.title')}>${t('home.team.title')}</h2>
				<p class="lead" data-reveal${e('home.team.text')}>${t('home.team.text')}</p>
				<div data-reveal><a class="btn btn--dark" href="${about}" data-magnetic><span${e('home.team.button')}>${t('home.team.button')}</span> <span class="btn-ico">${icon('arrow')}</span></a></div>
			</div>
		</div>
	</section>

${galleryPreview}
${contact}`;
	} else if (isGallery) {
		body = galleryBody;
	} else {
		body = `<main id="content">

	<section class="hero hero--page on-dark" aria-labelledby="hero-title">
		<canvas class="hero-net" aria-hidden="true"></canvas>
		<div class="wrap hero-grid">
			<div class="hero-copy">
				<h1 id="hero-title"><span class="line"><span${e('about.hero.title1')}>${t('about.hero.title1')}</span></span><span class="line"><span><em${e('about.hero.title2')}>${t('about.hero.title2')}</em></span></span></h1>
				<p class="lead" data-hero${e('about.hero.lead')}>${t('about.hero.lead')}</p>
				<div class="trust" data-hero>
					<div class="avatars">${avatars('#team')}</div>
					<span class="trust-line" aria-hidden="true"></span>
					${ecg}
				</div>
			</div>
			<div class="hero-visual" data-hero>
				<span class="orbit" aria-hidden="true"></span>
				<span class="orbit orbit-2" aria-hidden="true"></span>
				<div class="arch" data-reveal="clip"><img src="${esc(imgUrl('about.hero.image'))}" alt="" fetchpriority="high"${ei('about.hero.image')}></div>
				<div class="float float--logo"><img src="${esc(imgUrl('brand.logo'))}" alt="${esc(plain('brand.name'))}"></div>
				${pulse}
				<a class="float float--addr" href="${esc(mapLink)}" target="_blank" rel="noopener">
					<span class="tile">${icon('pin')}</span>
					<span>${t('contact.address')}</span>
				</a>
			</div>
		</div>
		${curve}
	</section>

	<section class="section on-light" aria-labelledby="team-title">
		<div class="wrap team-band">
			<div data-stagger="120">
				<h2 id="team-title" data-reveal${e('about.team.title')}>${t('about.team.title')}</h2>
				<p class="lead" data-reveal${e('about.team.text')}>${t('about.team.text')}</p>
			</div>
			<div class="frame-xl" data-reveal="right">
				<div class="photo-main" data-reveal="clip" style="--d:200ms"><img src="${esc(imgUrl('about.team.image'))}" alt="" loading="lazy"${ei('about.team.image')}></div>
			</div>
		</div>
	</section>

	<section class="section on-light" id="team" style="padding-top:0" aria-label="${esc(plain('about.team.title'))}">
		<div class="wrap">
			<div class="people" data-stagger="120"${el('team.people')}>
				${people.map((p) => {
					const soon = p.soon === '1';
					const noPic = String(p.photo).trim() === '';
					const pic = soon && noPic ? imgUrl('brand.logo') : img(p.photo);
					const badge = String(p.badge).trim();
					return `<article class="person${soon ? ' person--soon' : ''}" data-reveal${item()}>
					${fflag('soon', soon)}
					<div class="person-photo">
						<img class="${soon && noPic ? 'is-logo' : ''}" src="${esc(pic)}" alt="${esc(plainStr(p.name))}" loading="lazy"${fi('photo', p.photo)}>
						<span class="role-ico"${ficon('icon', p.icon)}>${icon(p.icon)}</span>
					</div>
					<div class="person-body">
						<h3${f('name')}>${p.name}</h3>
						<span class="role"${f('role')}>${p.role}</span>
						${soon || editing ? `<p class="soon-pill">${icon('clock')}<em${e('team.soon_label')}>${t('team.soon_label')}</em></p>` : ''}
						${badge || editing ? `<p class="accepting${badge ? '' : ' smc-empty'}"><span class="dot is-live"></span><span${f('badge')}>${p.badge}</span></p>` : ''}
						<p class="bio"${f('bio')}>${p.bio}</p>
					</div>
				</article>`;
				}).join('\n\t\t\t\t')}
			</div>
		</div>
	</section>

${contact}`;
	}

	return header + '\n' + body + '\n' + footer;
}
