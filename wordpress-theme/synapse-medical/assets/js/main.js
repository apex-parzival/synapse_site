/* Synapse Medical Centre: interactions.
   Everything here is progressive: without JS the pages are complete and readable. */
(function () {
	'use strict';
	var d = document, root = d.documentElement;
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

		/* ---------- Neural "synapse" network in the hero ---------- */
		$$('canvas.hero-net').forEach(initNet);
	});

	var DAY_IDX = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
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
