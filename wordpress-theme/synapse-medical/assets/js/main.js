/* Synapse Medical Centre: interactions.
   Everything here is progressive: without JS the pages are complete and readable. */
(function () {
	'use strict';
	var d = document, root = d.documentElement;
	var DAY_IDX = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 }; /* defined first: the setup below may run immediately */
	root.classList.add('js');

	var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
	var reduce = mq('(prefers-reduced-motion: reduce)');
	var fine = mq('(hover: hover) and (pointer: fine)');
	var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(s)); };

	function ready(fn) { if (d.readyState !== 'loading') fn(); else d.addEventListener('DOMContentLoaded', fn); }

	ready(function () {
		var header = d.querySelector('.header');
		var bar = d.querySelector('.progress');
		var top = d.querySelector('.to-top');
		var ring = top && top.querySelector('.ring');
		var C = 2 * Math.PI * 22;
		if (ring) { ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C; }

		/* ---------- Hero entrance ---------- */
		$$('.hero').forEach(function (h) {
			var n = 0;
			$$('h1 .line > span, [data-hero]', h).forEach(function (el) { el.style.setProperty('--d', (120 + n++ * 110) + 'ms'); });
			requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('is-ready'); }); });
		});

		/* ---------- Scroll: progress, header, back-to-top, parallax ---------- */
		var lastY = window.pageYOffset, ticking = false;
		var parallax = reduce ? [] : $$('[data-parallax]');
		function frame() {
			ticking = false;
			var y = window.pageYOffset, vh = window.innerHeight;
			var max = root.scrollHeight - vh, p = max > 0 ? Math.min(y / max, 1) : 0;
			if (bar) bar.style.transform = 'scaleX(' + p + ')';
			if (ring) ring.style.strokeDashoffset = C * (1 - p);
			if (top) top.classList.toggle('is-shown', y > vh * .9);
			if (header) {
				header.classList.toggle('is-scrolled', y > 30);
				header.classList.toggle('is-hidden', y > 500 && y > lastY + 4);
				if (y < lastY - 4 || y < 500) header.classList.remove('is-hidden');
			}
			lastY = y;
			parallax.forEach(function (el) {
				var r = el.getBoundingClientRect();
				if (r.bottom < -200 || r.top > vh + 200) return;
				var k = parseFloat(el.getAttribute('data-parallax')) || .1;
				var off = (r.top + r.height / 2 - vh / 2) * -k;
				el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
			});
		}
		function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		frame();
		if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

		/* ---------- Reveal on scroll (staggered per group) ---------- */
		$$('[data-stagger]').forEach(function (g) {
			var step = parseInt(g.getAttribute('data-stagger'), 10) || 90;
			$$('[data-reveal]', g).forEach(function (el, i) { el.style.setProperty('--d', Math.min(i * step, 800) + 'ms'); });
		});
		var revealables = $$('[data-reveal]');
		if (reduce || !('IntersectionObserver' in window)) {
			revealables.forEach(function (el) { el.classList.add('is-in'); });
		} else {
			/* A "clip" reveal starts fully clipped (zero visible area), which browsers
			   don't report as intersecting, so for those we watch the parent instead. */
			var targets = [];
			function play(el) {
				el.classList.add('is-in');
				/* once the entrance has played, hand the element back to its own
				   styles so hover transforms and transitions behave normally */
				var delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
				var dur = el.getAttribute('data-reveal') === 'clip' ? 2000 : 1300;
				setTimeout(function () { el.removeAttribute('data-reveal'); el.classList.remove('is-in'); }, delay + dur);
			}
			var io = new IntersectionObserver(function (entries) {
				entries.forEach(function (e) {
					if (!e.isIntersecting) return;
					io.unobserve(e.target);
					targets.forEach(function (t) { if (t.watch === e.target) play(t.el); });
				});
			}, { rootMargin: '0px 0px -8% 0px', threshold: .01 });
			revealables.forEach(function (el) {
				var watch = el.getAttribute('data-reveal') === 'clip' ? el.parentNode : el;
				targets.push({ el: el, watch: watch });
				io.observe(watch);
			});
		}

		/* ---------- Pointer effects (desktop) ---------- */
		if (fine && !reduce) {
			$$('.tile-card, .svc, .person').forEach(function (c) {
				c.addEventListener('pointermove', function (e) {
					var r = c.getBoundingClientRect();
					c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
					c.style.setProperty('--my', (e.clientY - r.top) + 'px');
				});
			});
			$$('[data-magnetic]').forEach(function (a) {
				a.addEventListener('pointermove', function (e) {
					var r = a.getBoundingClientRect();
					a.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px');
					a.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * .32).toFixed(1) + 'px');
				});
				a.addEventListener('pointerleave', function () { a.style.setProperty('--tx', '0px'); a.style.setProperty('--ty', '0px'); });
			});
			$$('.hero').forEach(function (h) {
				var vis = h.querySelector('.hero-visual');
				h.addEventListener('pointermove', function (e) {
					var r = h.getBoundingClientRect();
					var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
					h.style.setProperty('--hx', (x * 100).toFixed(1) + '%');
					h.style.setProperty('--hy', (y * 100).toFixed(1) + '%');
					if (vis) vis.style.transform = 'perspective(1200px) rotateY(' + ((x - .5) * 6).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 5).toFixed(2) + 'deg)';
				});
				h.addEventListener('pointerleave', function () { if (vis) vis.style.transform = ''; });
			});
		}

		/* ---------- Opening hours: highlight today (clinic time, Calgary) ----------
		   Reads the day names and times from the text itself, so it keeps working
		   when staff change the hours. */
		try {
			var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Edmonton', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
			var get = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ''; };
			var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
			var mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
			var todayRow = null, openNow = false;
			$$('[data-hours]').forEach(function (li) {
				var h = parseHours(li.textContent);
				if (h.days.indexOf(day) < 0) return;
				li.classList.add('is-today');
				if (!todayRow) todayRow = li;
				if (h.open !== null && mins >= h.open && mins < h.close) { li.classList.add('is-open'); openNow = true; }
			});
			$$('[data-status]').forEach(function (el) {
				var txt = el.querySelector('.txt');
				if (todayRow && txt) txt.textContent = todayRow.textContent.replace(/\s+/g, ' ').trim();
				el.classList.toggle('is-open', openNow);
			});
		} catch (err) { /* older browsers: no highlight */ }

		/* ---------- Holiday hours: banner, next closure, full list ---------- */
		try { initHolidays(); } catch (err) { if (window.console) console.warn('[holiday hours]', err && err.message, err && err.stack); }

		/* ---------- "Save our contact": QR code + Add to contacts ---------- */
		try { initVcard(); } catch (err) { if (window.console) console.warn('[contact card]', err && err.message); }

		/* ---------- Gallery: tap a photo to see it full screen ---------- */
		try { initGallery(); } catch (err) { if (window.console) console.warn('[gallery]', err && err.message); }

		/* ---------- Neural "synapse" network in the hero ---------- */
		$$('canvas.hero-net').forEach(initNet);
	});

	/* ======================================================================
	   Holiday hours
	   Every confirmed entry in the "Holiday hours" list (template-parts/holidays.php):
	   a closure, a half day or changed hours, carries its dates on data attributes.
	   From those and the regular opening hours:
	   - a banner under the navigation shows each entry from 7 days before it and drops it
	     when the clinic reopens (half days / changed hours: at the end of that day);
	     several at once scroll from right to left like a news ticker;
	   - past entries are hidden from the list;
	   - the line beside the opening hours shows the next closure and the reopening time;
	   - the footer link opens the full list.
	   Times are the clinic's (Calgary). Add ?smc-now=2026-12-05T10:00 to a page address
	   to preview how it looks at another date and time.
	   ====================================================================== */
	var LONG_DAY = null;
	/* "Saturday, 12/05/2026": weekday + MM/DD/YYYY. Dates here are already Calgary
	   calendar dates, so the formatter uses UTC only to avoid shifting the day. */
	function fmtDay(key) {
		if (!LONG_DAY) LONG_DAY = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long' });
		var p = key.split('-');
		return LONG_DAY.format(new Date(key + 'T12:00:00Z')) + ', ' + p[1] + '/' + p[2] + '/' + p[0];
	}
	function fmtTime(mins) {
		var h = Math.floor(mins / 60) % 24, m = mins % 60, ap = h < 12 ? 'AM' : 'PM';
		return ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
	}
	function addDays(key, n) {
		var t = new Date(key + 'T12:00:00Z');
		t.setUTCDate(t.getUTCDate() + n);
		return t.toISOString().slice(0, 10);
	}
	function dayOfWeek(key) { return new Date(key + 'T12:00:00Z').getUTCDay(); }
	function escHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

	function clinicNow() {
		var m = /[?&]smc-now=(\d{4}-\d{2}-\d{2})(?:T(\d{1,2}):(\d{2}))?/.exec(decodeURIComponent(location.search));
		if (m) return { key: m[1], mins: m[2] ? parseInt(m[2], 10) * 60 + parseInt(m[3], 10) : 9 * 60 };
		var parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Edmonton', year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
		var get = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ''; };
		return { key: get('year') + '-' + get('month') + '-' + get('day'), mins: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
	}

	/* The strip under the navigation. When there are several notices (or one that doesn't
	   fit), they scroll from right to left like a news ticker, looping seamlessly. It pauses
	   while pointed at or focused, and has a pause button. With reduced motion it doesn't
	   move; the notices can be scrolled sideways instead. */
	function showBar(bar, active, describe, key) {
		var root = document.documentElement;
		var title = bar.getAttribute('data-title') || 'Holiday hours';
		var sep = '<span class="holiday-bar__sep" aria-hidden="true"></span>';
		var group = function (hidden) {
			return '<span class="holiday-bar__group"' + (hidden ? ' aria-hidden="true"' : '') + '>' +
				active.map(function (it) { return '<span class="holiday-bar__item">' + describe(it) + '</span>'; }).join(sep) + sep +
				'</span>';
		};
		var pauseIco = '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5Z"/></svg>';
		bar.innerHTML =
			'<div class="wrap holiday-bar__in">' +
				'<span class="holiday-bar__ico" aria-hidden="true"><svg class="icon"><use href="#i-calendar"/></svg></span>' +
				'<span class="holiday-bar__title">' + escHtml(title) + '</span>' +
				'<div class="holiday-bar__ticker"><div class="holiday-bar__track">' + group(false) + '</div></div>' +
				'<button type="button" class="holiday-bar__pause" aria-label="Pause" aria-pressed="false" hidden>' + pauseIco + '</button>' +
				'<button type="button" class="holiday-bar__more" data-holiday-open>See all</button>' +
				'<button type="button" class="holiday-bar__x" aria-label="Hide this notice"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' +
			'</div>';
		bar.setAttribute('role', 'region');
		bar.setAttribute('aria-label', title);
		bar.hidden = false;
		root.classList.add('has-holiday-bar');

		var ticker = bar.querySelector('.holiday-bar__ticker');
		var track = bar.querySelector('.holiday-bar__track');
		var pauseBtn = bar.querySelector('.holiday-bar__pause');
		/* Decide whether it needs to move, and at what speed (about 55 px a second). */
		var layout = function () {
			var first = track.firstElementChild;
			var moving = active.length > 1 || first.scrollWidth > ticker.clientWidth + 2;
			bar.classList.toggle('is-ticking', moving);
			pauseBtn.hidden = !moving || reduce;
			if (moving) {
				if (track.children.length < 2) track.insertAdjacentHTML('beforeend', group(true)); /* second copy: seamless loop */
				/* make each copy at least as wide as the strip so no gap shows */
				var reps = 0;
				while (first.scrollWidth < ticker.clientWidth && reps++ < 6) {
					first.insertAdjacentHTML('beforeend', active.map(function (it) { return '<span class="holiday-bar__item" aria-hidden="true">' + describe(it) + '</span>'; }).join(sep) + sep);
					track.lastElementChild.innerHTML = first.innerHTML;
				}
				track.style.setProperty('--dur', Math.max(12, Math.round(first.scrollWidth / 55)) + 's');
			} else if (track.children.length > 1) {
				track.removeChild(track.lastElementChild);
			}
			root.style.setProperty('--hb', bar.offsetHeight + 'px');
		};
		layout();
		var rt = 0;
		window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 150); });

		pauseBtn.addEventListener('click', function () {
			var on = !bar.classList.contains('is-paused');
			bar.classList.toggle('is-paused', on);
			pauseBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
			pauseBtn.setAttribute('aria-label', on ? 'Play' : 'Pause');
		});
		bar.querySelector('.holiday-bar__x').addEventListener('click', function () {
			try { sessionStorage.setItem(key, '1'); } catch (e) {}
			bar.hidden = true;
			root.classList.remove('has-holiday-bar');
			root.style.removeProperty('--hb');
		});
	}

	/* ======================================================================
	   Gallery viewer
	   Each photo is a link to the full-size image (so it still works without JS).
	   With JS it opens in a full-screen viewer: arrows / ← → keys / swipe to move,
	   Esc, the × or a click outside the photo to close.
	   ====================================================================== */
	function initGallery() {
		if (!document.querySelector('[data-gallery]')) return;
		var dlg = null, img, cap, count, prevB, nextB, set = [], cur = 0, back = null;
		var btn = function (cls, label, path) {
			return '<button type="button" class="lightbox__' + cls + '" aria-label="' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg></button>';
		};
		function build() {
			dlg = document.createElement('dialog');
			dlg.className = 'lightbox';
			dlg.setAttribute('aria-label', 'Photo viewer');
			dlg.innerHTML =
				'<figure class="lightbox__fig"><img class="lightbox__img" alt=""><figcaption class="lightbox__cap"></figcaption></figure>' +
				'<span class="lightbox__count" aria-live="polite"></span>' +
				btn('close', 'Close', 'M18 6 6 18M6 6l12 12') +
				btn('prev', 'Previous photo', 'm15 18-6-6 6-6') +
				btn('next', 'Next photo', 'm9 18 6-6-6-6');
			document.body.appendChild(dlg);
			img = dlg.querySelector('.lightbox__img');
			cap = dlg.querySelector('.lightbox__cap');
			count = dlg.querySelector('.lightbox__count');
			prevB = dlg.querySelector('.lightbox__prev');
			nextB = dlg.querySelector('.lightbox__next');
			prevB.addEventListener('click', function () { show(cur - 1); });
			nextB.addEventListener('click', function () { show(cur + 1); });
			dlg.querySelector('.lightbox__close').addEventListener('click', close);
			dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lightbox__fig')) close(); });
			dlg.addEventListener('keydown', function (e) {
				if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
				else if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
			});
			dlg.addEventListener('close', function () { document.documentElement.classList.remove('has-lightbox'); if (back && back.focus) back.focus(); });
			var sx = null;
			dlg.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
			dlg.addEventListener('touchend', function (e) {
				if (sx === null) return;
				var dx = e.changedTouches[0].clientX - sx;
				sx = null;
				if (Math.abs(dx) > 45) show(cur + (dx < 0 ? 1 : -1));
			}, { passive: true });
		}
		function show(i) {
			cur = (i + set.length) % set.length;
			var a = set[cur], im = a.querySelector('img');
			var text = im ? im.getAttribute('alt') || '' : '';
			dlg.classList.remove('is-shown');
			img.onload = function () { dlg.classList.add('is-shown'); };
			img.src = a.getAttribute('href');
			img.alt = text;
			if (img.complete) dlg.classList.add('is-shown');
			cap.textContent = text;
			cap.hidden = !text;
			count.textContent = set.length > 1 ? (cur + 1) + ' / ' + set.length : '';
			prevB.hidden = nextB.hidden = set.length < 2;
			/* load the neighbours so moving on is instant */
			[cur + 1, cur - 1].forEach(function (n) { var x = set[(n + set.length) % set.length]; if (x) (new Image()).src = x.getAttribute('href'); });
		}
		function close() { if (dlg && dlg.open) dlg.close(); }
		document.addEventListener('click', function (e) {
			var a = e.target.closest && e.target.closest('[data-gallery-item]');
			if (!a || document.body.classList.contains('smc-editing')) return;
			e.preventDefault();
			if (!dlg) build();
			var group = a.closest('[data-gallery]');
			set = Array.prototype.slice.call(group.querySelectorAll('[data-gallery-item]')).filter(function (x) { return !x.closest('.is-empty'); });
			back = a;
			show(Math.max(0, set.indexOf(a)));
			if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
			document.documentElement.classList.add('has-lightbox');
		});
	}

	function initHolidays() {
		var root = document.documentElement, body = document.body;
		var dialog = document.getElementById('holiday-hours');
		var staffView = body.classList.contains('smc-can-edit');
		var now = clinicNow();
		var tomorrow = addDays(now.key, 1);
		var relDay = function (key) { return key === now.key ? 'today' : key === tomorrow ? 'tomorrow' : fmtDay(key); };

		var rows = Array.prototype.slice.call(document.querySelectorAll('[data-holiday]'));
		rows.forEach(function (li) {
			var end = li.getAttribute('data-end') || li.getAttribute('data-start');
			li.classList.toggle('is-past', !!end && end < now.key);
		});

		var items = rows.filter(function (li) { return li.getAttribute('data-confirmed') === '1'; }).map(function (li) {
			var start = li.getAttribute('data-start') || '', end = li.getAttribute('data-end') || start;
			if (end < start) end = start;
			var hours = (li.getAttribute('data-hours-text') || '').trim();
			var closed = !hours || /^closed\b/i.test(hours);
			var t = closed ? null : parseHours(hours);
			var kind = closed ? 'closed' : /^half\b/i.test(hours) ? 'half' : 'changed';
			return { start: start, end: end, name: li.getAttribute('data-name') || '', hours: hours, kind: kind, closed: closed, open: t ? t.open : null, close: t ? t.close : null };
		}).filter(function (it) { return /^\d{4}-\d{2}-\d{2}$/.test(it.start); })
			.sort(function (a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : 0; });

		/* regular weekly hours, read from the opening-hours list */
		var week = {};
		Array.prototype.slice.call(document.querySelectorAll('[data-hours]')).forEach(function (li) {
			var h = parseHours(li.textContent);
			h.days.forEach(function (dw) { if (!(dw in week) && h.open !== null) week[dw] = h; });
		});
		var closedOn = function (key) { for (var i = 0; i < items.length; i++) if (items[i].closed && key >= items[i].start && key <= items[i].end) return items[i]; return null; };
		var reducedOn = function (key) { for (var i = 0; i < items.length; i++) if (!items[i].closed && key >= items[i].start && key <= items[i].end) return items[i]; return null; };
		var hoursOn = function (key) {
			if (closedOn(key)) return null;
			var r = reducedOn(key);
			if (r && r.open !== null) return { open: r.open, close: r.close };
			var w = week[dayOfWeek(key)];
			return w ? { open: w.open, close: w.close } : null;
		};
		var reopenAfter = function (it) {
			for (var i = 1; i <= 31; i++) {
				var k = addDays(it.end, i), h = hoursOn(k);
				if (h) return { key: k, mins: h.open };
			}
			return null;
		};
		items.forEach(function (it) { if (it.closed) it.reopen = reopenAfter(it); });
		var reopenText = function (it) {
			return it.reopen ? 'We reopen ' + relDay(it.reopen.key) + ' at ' + fmtTime(it.reopen.mins) + '.' : '';
		};
		var stillGoing = function (it) {
			/* half days / changed hours: until closing time on their last day */
			if (!it.closed) return now.key < it.end || (now.key === it.end && (it.close === null || now.mins < it.close));
			if (!it.reopen) return now.key <= it.end;
			return now.key < it.reopen.key || (now.key === it.reopen.key && now.mins < it.reopen.mins);
		};
		var kindLabel = function (it) { return it.kind === 'half' ? 'Half day' : 'Changed hours'; };
		/* "open 8:30 AM to 12:30 PM" from the parsed times; otherwise the text as typed */
		var hoursText = function (it) {
			return it.open !== null && it.close !== null ? 'open ' + fmtTime(it.open) + ' to ' + fmtTime(it.close) : escHtml(it.hours.replace(/^half[\s-]*day\s*[:,-]?\s*/i, ''));
		};
		var describe = function (it) {
			var name = it.name ? ' for ' + escHtml(it.name) : '';
			if (it.closed) {
				var lead;
				if (now.key < it.start) lead = 'Closed ' + relDay(it.start) + (it.end !== it.start ? ' to ' + fmtDay(it.end) : '');
				else if (now.key <= it.end) lead = 'Closed today' + (it.end !== now.key ? ' to ' + fmtDay(it.end) : '');
				else lead = 'Closed';
				return '<strong>' + lead + '</strong>' + name + '. ' + reopenText(it);
			}
			var multi = it.end !== it.start, when;
			if (now.key >= it.start && now.key <= it.end) when = 'today' + (multi && it.end !== now.key ? ' to ' + fmtDay(it.end) : '');
			else if (multi) when = 'from ' + relDay(it.start) + ' to ' + fmtDay(it.end);
			else when = it.start === tomorrow ? 'tomorrow' : 'on ' + fmtDay(it.start);
			return '<strong>' + kindLabel(it) + ' ' + when + ':</strong> ' + hoursText(it) + (it.name ? ' (' + escHtml(it.name) + ')' : '') + '.';
		};

		/* ---- banner under the navigation ---- */
		var bar = document.querySelector('[data-holiday-bar]');
		var active = items.filter(function (it) { return now.key >= addDays(it.start, -7) && stillGoing(it); });
		if (bar && active.length) {
			var key = 'smc-hb:' + active.map(function (it) { return it.start + '|' + it.hours + '|' + it.name; }).join(';');
			var dismissed = false;
			try { dismissed = sessionStorage.getItem(key) === '1'; } catch (e) {}
			if (!dismissed) showBar(bar, active, describe, key);
		}

		/* ---- today: closed for a holiday ---- */
		var today = closedOn(now.key);
		if (today) {
			document.querySelectorAll('[data-status]').forEach(function (el) {
				var txt = el.querySelector('.txt');
				if (txt) txt.textContent = 'Closed today' + (today.name ? ': ' + today.name : '');
				el.classList.remove('is-open');
			});
			document.querySelectorAll('[data-hours]').forEach(function (li) { li.classList.remove('is-open'); });
		} else {
			/* ---- today: a half day or changed hours ---- */
			var special = reducedOn(now.key);
			if (special && special.open !== null) {
				var openToday = now.mins >= special.open && now.mins < special.close;
				document.querySelectorAll('[data-status]').forEach(function (el) {
					var txt = el.querySelector('.txt');
					if (txt) txt.textContent = kindLabel(special) + ' today: ' + fmtTime(special.open) + ' to ' + fmtTime(special.close);
					el.classList.toggle('is-open', openToday);
				});
				document.querySelectorAll('[data-hours]').forEach(function (li) { if (!openToday) li.classList.remove('is-open'); });
			}
		}

		/* ---- next closure, beside the opening hours ---- */
		var next = null;
		for (var i = 0; i < items.length; i++) if (stillGoing(items[i])) { next = items[i]; break; }
		document.querySelectorAll('[data-next-closure]').forEach(function (el) {
			if (!next) return;
			var text;
			if (next.closed) {
				var during = now.key >= next.start;
				text = during
					? '<strong>' + (now.key <= next.end ? 'Closed today' : 'Closed') + '</strong>' + (next.name ? ' (' + escHtml(next.name) + ')' : '') + '. '
					: '<strong>Next closure:</strong> ' + fmtDay(next.start) + (next.end !== next.start ? ' to ' + fmtDay(next.end) : '') + (next.name ? ' (' + escHtml(next.name) + ')' : '') + '. ';
				if (next.reopen) text += 'Reopens ' + relDay(next.reopen.key) + ' at ' + fmtTime(next.reopen.mins) + '.';
			} else {
				var on = now.key >= next.start ? 'Today' : fmtDay(next.start);
				text = '<strong>' + kindLabel(next) + ':</strong> ' + on + (next.end !== next.start ? ' to ' + fmtDay(next.end) : '') + ', ' + hoursText(next) + (next.name ? ' (' + escHtml(next.name) + ')' : '') + '.';
			}
			el.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-calendar"/></svg><span>' + text + ' <a href="#holiday-hours" data-holiday-open>See all holiday hours</a></span>';
			el.hidden = false;
		});

		/* ---- the full list (dialog) ---- */
		if (!dialog) return;
		var list = dialog.querySelector('.holiday-list');
		/* Only what's still to come is listed: past holidays and hour changes are hidden
		   (staff can show them again with the button above the list). */
		if (list && staffView) {
			var pastCount = list.querySelectorAll('[data-holiday].is-past').length;
			if (pastCount) {
				var tg = document.createElement('button');
				tg.type = 'button';
				tg.className = 'hol-past-toggle';
				var label = function () { tg.textContent = (list.classList.contains('show-past') ? 'Hide ' : 'Show ') + pastCount + ' past ' + (pastCount === 1 ? 'entry' : 'entries'); };
				label();
				tg.addEventListener('click', function (e) { e.preventDefault(); list.classList.toggle('show-past'); label(); });
				list.parentNode.insertBefore(tg, list);
			}
		}
		if (list && !staffView) {
			var year = '';
			var upcomingRows = Array.prototype.slice.call(list.querySelectorAll('[data-holiday]:not(.is-past)'));
			if (!upcomingRows.length) {
				var none = document.createElement('li');
				none.className = 'hol-none';
				none.textContent = 'No upcoming holiday hours. We’re open our regular hours.';
				list.appendChild(none);
			}
			upcomingRows.forEach(function (li) {
				var y = (li.getAttribute('data-start') || '').slice(0, 4);
				if (y && y !== year) {
					year = y;
					var h = document.createElement('li');
					h.className = 'hol-year';
					h.setAttribute('aria-hidden', 'true');
					h.textContent = y;
					list.insertBefore(h, li);
				}
			});
		}
		var open = function () {
			if (dialog.open) return;
			if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
			if (list) list.scrollTop = 0; /* past entries are hidden, so the next one is at the top */
		};
		var close = function () { if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open'); };
		document.addEventListener('click', function (e) {
			if (e.target.closest && e.target.closest('[data-holiday-open]')) { e.preventDefault(); open(); }
			else if (e.target.closest && e.target.closest('[data-holiday-close]')) { e.preventDefault(); close(); }
			else if (e.target === dialog) close(); /* click on the dimmed background */
		});
		if (location.hash === '#holiday-hours') open();
	}

	/* ======================================================================
	   "Save our contact"
	   Builds a contact card (vCard 3.0) from the details printed on the page,
	   draws it as a QR code (scan with a phone camera → "Add to contacts"),
	   kept to name, address, phone, fax, email and website so the code stays easy to scan,
	   and lets the "Add to contacts" button save the same card directly.
	   Everything comes from the page, so it updates whenever staff edit the
	   name, address, phone, fax, email or opening hours.
	   ====================================================================== */
	function vEsc(v) { return String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); }

	function buildVcard(el) {
		var get = function (k) { return (el.getAttribute('data-' + k) || '').trim(); };
		var name = get('name') || 'Synapse Medical Centre';
		var address = get('address');
		/* "14339, Macleod Trail SW, Calgary T2Y 1M7" → street / city / postal code */
		var adr = ';;' + vEsc(address) + ';;;;';
		var m = /^(.*),\s*([^,]+?)\s+([A-Za-z]\d[A-Za-z])\s?(\d[A-Za-z]\d)\s*$/.exec(address);
		if (m) {
			var street = m[1].replace(/^(\d+),\s*/, '$1 ');
			var postal = (m[3] + ' ' + m[4]).toUpperCase();
			var province = postal.charAt(0) === 'T' ? 'AB' : '';
			adr = ';;' + vEsc(street) + ';' + vEsc(m[2]) + ';' + province + ';' + postal + ';Canada';
		}
		var lines = [
			'BEGIN:VCARD',
			'VERSION:3.0',
			'N:' + vEsc(name) + ';;;;',
			'FN:' + vEsc(name),
			'ORG:' + vEsc(name),
			'X-ABShowAs:COMPANY'
		];
		if (address) lines.push('ADR;TYPE=WORK:' + adr);
		if (get('phone')) lines.push('TEL;TYPE=WORK,VOICE:' + get('phone'));
		if (get('fax')) lines.push('TEL;TYPE=WORK,FAX:' + get('fax'));
		if (get('email')) lines.push('EMAIL;TYPE=INTERNET,WORK:' + get('email'));
		if (get('url')) lines.push('URL:' + get('url'));
		lines.push('END:VCARD');
		return lines.join('\r\n') + '\r\n';
	}

	function qrSvg(text) {
		if (typeof window.qrcode !== 'function') return '';
		window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs['UTF-8'];
		var qr = window.qrcode(0, 'L'); /* smallest size that fits; screens and prints are clean */
		qr.addData(text, 'Byte');
		qr.make();
		var n = qr.getModuleCount(), pad = 4, size = n + pad * 2, path = '';
		for (var r = 0; r < n; r++) {
			for (var c = 0; c < n; c++) {
				if (qr.isDark(r, c)) path += 'M' + (c + pad) + ' ' + (r + pad) + 'h1v1h-1z';
			}
		}
		return '<svg viewBox="0 0 ' + size + ' ' + size + '" shape-rendering="crispEdges" aria-hidden="true">' +
			'<rect width="' + size + '" height="' + size + '" fill="#fff"/><path d="' + path + '" fill="#071a33"/></svg>';
	}

	/* One contact card for the whole page (the details live on the "Connect with us"
	   block). Every QR code shows it, and every QR code / "Add to contacts" link saves
	   it: on a phone that opens the phone's own "add contact" screen, on a computer it
	   downloads the .vcf file (which opens in Contacts / Outlook). */
	function initVcard() {
		var source = document.querySelector('[data-vcard]');
		if (!source) return;
		var card = buildVcard(source);
		var svg = qrSvg(card);
		document.querySelectorAll('[data-qr]').forEach(function (box) {
			if (svg) box.innerHTML = svg;
			else box.hidden = true;
		});
		var href;
		try {
			href = URL.createObjectURL(new Blob([card], { type: 'text/vcard;charset=utf-8' }));
		} catch (e) {
			href = 'data:text/vcard;charset=utf-8,' + encodeURIComponent(card);
		}
		document.querySelectorAll('[data-vcard-download]').forEach(function (a) { a.href = href; });
		source.setAttribute('data-vcard-ready', '');
	}

	function parseHours(text) {
		var t = (text || '').toLowerCase().replace(/\s+/g, ' ');
		var days = [], m;
		var range = /\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\.?\s*(?:to|through|until|-|–|—)\s*(sun|mon|tue|wed|thu|fri|sat)[a-z]*/g;
		var rest = t.replace(range, function (all, a, b) {
			var i = DAY_IDX[a], j = DAY_IDX[b], guard = 0;
			for (; guard < 7; guard++) { days.push(i); if (i === j) break; i = (i + 1) % 7; }
			return ' ';
		});
		var single = /\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*/g;
		while ((m = single.exec(rest))) days.push(DAY_IDX[m[1]]);
		if (/\bdaily\b|every ?day/.test(t)) days = [0, 1, 2, 3, 4, 5, 6];
		var open = null, close = null;
		var tm = /(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?\s*(?:to|-|–|—|until)\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m/.exec(t);
		if (tm) {
			var toMin = function (h, mi, ap) { h = parseInt(h, 10) % 12; if (ap === 'p') h += 12; return h * 60 + parseInt(mi || '0', 10); };
			open = toMin(tm[1], tm[2], tm[3]); close = toMin(tm[4], tm[5], tm[6]);
		}
		return { days: days, open: open, close: close };
	}

	function initNet(cv) {
		var ctx = cv.getContext('2d');
		if (!ctx) return;
		var host = cv.parentNode, dpr = Math.min(window.devicePixelRatio || 1, 2);
		var W = 0, H = 0, nodes = [], pulses = [], mouse = { x: -9999, y: -9999 }, running = false, raf = 0, last = 0;
		var LINK = 150;

		function size() {
			var r = host.getBoundingClientRect();
			W = r.width; H = r.height;
			cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			var count = Math.max(28, Math.min(95, Math.round(W * H / 15000)));
			LINK = W < 700 ? 110 : 150;
			nodes = [];
			for (var i = 0; i < count; i++) {
				nodes.push({
					x: Math.random() * W, y: Math.random() * H,
					vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
					r: Math.random() * 1.6 + .8,
					hub: Math.random() < .12
				});
			}
			pulses = [];
			if (reduce) draw(0);
		}

		function spawnPulse() {
			var a = nodes[(Math.random() * nodes.length) | 0], best = null, bd = 1e9;
			for (var i = 0; i < nodes.length; i++) {
				var b = nodes[i]; if (b === a) continue;
				var dx = a.x - b.x, dy = a.y - b.y, dd = dx * dx + dy * dy;
				if (dd < LINK * LINK && dd < bd && Math.random() < .7) { bd = dd; best = b; }
			}
			if (best) pulses.push({ a: a, b: best, t: 0, s: .012 + Math.random() * .012, hops: 2 + (Math.random() * 3 | 0) });
		}

		function draw(dt) {
			ctx.clearRect(0, 0, W, H);
			var i, j, a, b, dx, dy, dist;
			for (i = 0; i < nodes.length; i++) {
				a = nodes[i];
				if (!reduce) {
					a.x += a.vx * dt; a.y += a.vy * dt;
					if (a.x < -20) a.x = W + 20; else if (a.x > W + 20) a.x = -20;
					if (a.y < -20) a.y = H + 20; else if (a.y > H + 20) a.y = -20;
					var mx = mouse.x - a.x, my = mouse.y - a.y, md = Math.sqrt(mx * mx + my * my);
					if (md < 180 && md > 1) { a.x += mx / md * .25 * dt; a.y += my / md * .25 * dt; }
				}
			}
			ctx.lineWidth = 1;
			for (i = 0; i < nodes.length; i++) {
				a = nodes[i];
				for (j = i + 1; j < nodes.length; j++) {
					b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y;
					if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) continue;
					dist = Math.sqrt(dx * dx + dy * dy);
					if (dist < LINK) {
						ctx.strokeStyle = 'rgba(143,211,255,' + ((1 - dist / LINK) * .22).toFixed(3) + ')';
						ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
					}
				}
				var mdx = a.x - mouse.x, mdy = a.y - mouse.y, mdist = Math.sqrt(mdx * mdx + mdy * mdy);
				if (mdist < 200) {
					ctx.strokeStyle = 'rgba(127,230,216,' + ((1 - mdist / 200) * .5).toFixed(3) + ')';
					ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
				}
			}
			for (i = 0; i < nodes.length; i++) {
				a = nodes[i];
				if (a.hub) {
					ctx.fillStyle = 'rgba(127,230,216,.12)';
					ctx.beginPath(); ctx.arc(a.x, a.y, a.r * 5, 0, 6.283); ctx.fill();
				}
				ctx.fillStyle = a.hub ? 'rgba(127,230,216,.95)' : 'rgba(200,230,255,.6)';
				ctx.beginPath(); ctx.arc(a.x, a.y, a.hub ? a.r * 1.6 : a.r, 0, 6.283); ctx.fill();
			}
			if (!reduce) {
				if (pulses.length < 7 && Math.random() < .05 * dt) spawnPulse();
				for (i = pulses.length - 1; i >= 0; i--) {
					var p = pulses[i];
					p.t += p.s * dt;
					var x = p.a.x + (p.b.x - p.a.x) * Math.min(p.t, 1), y = p.a.y + (p.b.y - p.a.y) * Math.min(p.t, 1);
					var g = ctx.createRadialGradient(x, y, 0, x, y, 14);
					g.addColorStop(0, 'rgba(127,230,216,.95)'); g.addColorStop(1, 'rgba(127,230,216,0)');
					ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 14, 0, 6.283); ctx.fill();
					ctx.strokeStyle = 'rgba(127,230,216,.55)'; ctx.lineWidth = 1.4;
					ctx.beginPath(); ctx.moveTo(p.a.x, p.a.y); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 1;
					if (p.t >= 1) {
						if (--p.hops > 0) {
							var from = p.b, nb = null, nd = 1e9;
							for (j = 0; j < nodes.length; j++) {
								var c = nodes[j]; if (c === from || c === p.a) continue;
								dx = c.x - from.x; dy = c.y - from.y; var dd = dx * dx + dy * dy;
								if (dd < LINK * LINK && dd < nd && Math.random() < .8) { nd = dd; nb = c; }
							}
							if (nb) { p.a = from; p.b = nb; p.t = 0; continue; }
						}
						pulses.splice(i, 1);
					}
				}
			}
		}

		function loop(t) {
			var dt = last ? Math.min((t - last) / 16.67, 3) : 1;
			last = t;
			draw(dt);
			if (running) raf = requestAnimationFrame(loop);
		}
		function start() { if (!running && !reduce) { running = true; last = 0; raf = requestAnimationFrame(loop); } }
		function stop() { running = false; cancelAnimationFrame(raf); }

		size();
		var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });
		host.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
		host.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }).observe(host);
		} else start();
		d.addEventListener('visibilitychange', function () { d.hidden ? stop() : start(); });
	}
})();
