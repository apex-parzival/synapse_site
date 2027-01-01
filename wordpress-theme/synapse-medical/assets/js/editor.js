/* Synapse Medical Centre: on-page editor for signed-in staff.
   Click "Edit page", then click any text to type, any photo to replace it,
   and use the small buttons on cards to add, remove or reorder them. */
(function () {
	'use strict';
	var C = window.SMC_EDITOR;
	if (!C) return;
	var d = document, body = d.body;
	var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(s)); };
	var editing = false, changedKeys = {}, changedLists = {}, saving = false;

	/* ---------- Toolbar ---------- */
	var bar = d.createElement('div');
	bar.className = 'smc-bar';
	bar.setAttribute('role', 'toolbar');
	bar.setAttribute('aria-label', 'Website editor');
	bar.innerHTML =
		'<div class="smc-bar-view">' +
			'<span class="smc-bar-hi">Signed in as <strong></strong></span>' +
			'<button type="button" class="smc-btn smc-btn--primary" data-act="edit">' + svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>') + 'Edit page</button>' +
			(C.canUndo ? '<button type="button" class="smc-btn" data-act="undo" title="Go back to how the site was before the last save">' + svg('<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>') + 'Undo last save</button>' : '') +
		'</div>' +
		'<div class="smc-bar-edit">' +
			'<span class="smc-bar-hint">Click any text to change it. Click a photo to replace it.</span>' +
			'<span class="smc-status" aria-live="polite"></span>' +
			(d.getElementById('holiday-hours') ? '<button type="button" class="smc-btn" data-act="holidays" title="Add or change holidays, half days and changed hours">' + svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>') + 'Holiday hours</button>' : '') +
			'<button type="button" class="smc-btn" data-act="cancel">Cancel</button>' +
			'<button type="button" class="smc-btn smc-btn--primary" data-act="save">' + svg('<path d="M20 6 9 17l-5-5"/>') + 'Save changes</button>' +
		'</div>';
	bar.querySelector('.smc-bar-hi strong').textContent = C.user || '';
	body.appendChild(bar);
	var statusEl = bar.querySelector('.smc-status');

	function svg(inner) {
		return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
	}
	function setStatus(t, kind) {
		statusEl.textContent = t || '';
		statusEl.className = 'smc-status' + (kind ? ' is-' + kind : '');
	}

	bar.addEventListener('click', function (e) {
		var b = e.target.closest('[data-act]');
		if (!b) return;
		var act = b.getAttribute('data-act');
		if (act === 'edit') enter();
		else if (act === 'cancel') cancel();
		else if (act === 'save') save();
		else if (act === 'undo') undo(b);
		else if (act === 'holidays') {
			var dl = d.getElementById('holiday-hours');
			if (dl && !dl.open) { if (dl.showModal) dl.showModal(); else dl.setAttribute('open', ''); }
		}
	});

	/* ---------- Enter / leave edit mode ---------- */
	function enter() {
		if (editing) return;
		editing = true;
		body.classList.add('smc-editing');
		/* show everything that's waiting for its scroll animation */
		$$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); el.removeAttribute('data-reveal'); });
		$$('.hero').forEach(function (h) { h.classList.add('is-ready'); });

		$$('[data-edit], [data-field]').forEach(makeEditable);
		$$('[data-field-date]').forEach(makeDatePicker);
		$$('[data-field-hours]').forEach(makeHoursPicker);
		$$('[data-edit-img], [data-field-img]').forEach(addImageButton);
		$$('[data-field-icon]').forEach(function (el) {
			el.classList.add('smc-icon-edit');
			el.setAttribute('title', 'Change icon');
		});
		$$('[data-edit-list]').forEach(setupList);
		addDialogActions();
		setStatus('');
	}

	function cancel() {
		if (Object.keys(changedKeys).length || Object.keys(changedLists).length) {
			askInline('Discard your changes?', 'Discard', function () { changedKeys = {}; changedLists = {}; window.location.reload(); });
		} else {
			window.location.reload();
		}
	}

	/* Small confirm inside the toolbar (no browser pop-ups). */
	function askInline(question, yesLabel, onYes) {
		var box = d.createElement('div');
		box.className = 'smc-ask';
		box.innerHTML = '<span></span><button type="button" class="smc-btn smc-btn--danger">' + yesLabel + '</button><button type="button" class="smc-btn">Keep editing</button>';
		box.querySelector('span').textContent = question;
		var btns = box.querySelectorAll('button');
		btns[0].addEventListener('click', onYes);
		btns[1].addEventListener('click', function () { box.remove(); });
		bar.appendChild(box);
	}

	/* The holiday list opens on top of the page, so give it its own Save button. */
	function addDialogActions() {
		var dl = d.getElementById('holiday-hours');
		if (!dl || dl.querySelector('.smc-dialog-actions')) return;
		var box = d.createElement('div');
		box.className = 'smc-dialog-actions';
		box.innerHTML =
			'<button type="button" class="smc-btn" data-dlg="close">Close list</button>' +
			'<button type="button" class="smc-btn smc-btn--primary" data-dlg="save">' + svg('<path d="M20 6 9 17l-5-5"/>') + 'Save changes</button>';
		box.addEventListener('click', function (e) {
			var b = e.target.closest('[data-dlg]');
			if (!b) return;
			e.preventDefault();
			if (dl.close) dl.close(); else dl.open = false;
			if (b.getAttribute('data-dlg') === 'save') save();
		});
		dl.appendChild(box);
	}

	function makeDatePicker(el) {
		if (el.querySelector('input[type="date"]')) return;
		var input = d.createElement('input');
		input.type = 'date';
		input.className = 'smc-date';
		input.value = el.getAttribute('data-val') || '';
		input.setAttribute('aria-label', el.getAttribute('data-field-date') === 'end' ? 'Last day (leave empty for one day)' : 'Date');
		el.textContent = '';
		el.appendChild(input);
	}

	/* Hours of a holiday entry: Closed all day / Half day / Changed hours, with times.
	   Stored as text the site reads back: "" (closed), "Half day: 8:30 AM to 12:30 PM",
	   or "10:00 AM to 4:00 PM". */
	function pad2(n) { return (n < 10 ? '0' : '') + n; }
	function to12(v) {
		var p = String(v).split(':'), h = parseInt(p[0], 10), m = parseInt(p[1], 10) || 0;
		return ((h % 12) || 12) + ':' + pad2(m) + ' ' + (h < 12 ? 'AM' : 'PM');
	}
	function readHours(text) {
		var t = String(text || '').trim();
		if (!t || /^closed\b/i.test(t)) return { kind: 'closed', open: '', close: '' };
		var kind = /^half\b/i.test(t) ? 'half' : 'changed';
		var m = /(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?\s*(?:to|-|–|—|until)\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m/i.exec(t);
		if (!m) return { kind: kind, open: '', close: '' };
		var h24 = function (h, mi, ap) { h = parseInt(h, 10) % 12; if (/p/i.test(ap)) h += 12; return pad2(h) + ':' + (mi || '00'); };
		return { kind: kind, open: h24(m[1], m[2], m[3]), close: h24(m[4], m[5], m[6]) };
	}
	var HOURS_DEFAULT = { half: ['08:30', '12:30'], changed: ['10:00', '16:00'] };

	function makeHoursPicker(el) {
		if (el.smcHours) return;
		el.smcHours = true;
		var st = readHours(el.getAttribute('data-val'));
		el.textContent = '';
		var box = d.createElement('span');
		box.className = 'smc-hours';
		box.innerHTML =
			'<span class="smc-hours__seg" role="group" aria-label="What happens on this day">' +
				'<button type="button" data-kind="closed">Closed</button>' +
				'<button type="button" data-kind="half">Half day</button>' +
				'<button type="button" data-kind="changed">Changed hours</button>' +
			'</span>' +
			'<span class="smc-hours__times">' +
				'<label><span>Opens</span><input type="time" step="900"></label>' +
				'<label><span>Closes</span><input type="time" step="900"></label>' +
			'</span>';
		el.appendChild(box);
		var inputs = box.querySelectorAll('input');
		inputs[0].value = st.open;
		inputs[1].value = st.close;
		var show = function (kind) {
			box.setAttribute('data-kind', kind);
			$$('[data-kind]', box).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-kind') === kind ? 'true' : 'false'); });
		};
		var write = function () {
			var kind = box.getAttribute('data-kind'), a = inputs[0].value, b = inputs[1].value;
			box.classList.toggle('is-invalid', kind !== 'closed' && !!a && !!b && b <= a);
			if (kind === 'closed') el.setAttribute('data-val', '');
			else if (a && b) el.setAttribute('data-val', (kind === 'half' ? 'Half day: ' : '') + to12(a) + ' to ' + to12(b));
			else return; /* keep the old value until both times are set */
			markChanged(el);
			if (box.classList.contains('is-invalid')) setStatus('Closing time should be after the opening time.', 'err');
		};
		show(st.kind);
		box.addEventListener('click', function (e) {
			var b = e.target.closest('[data-kind]');
			if (!b) return;
			e.preventDefault();
			var kind = b.getAttribute('data-kind');
			if (kind !== 'closed' && (!inputs[0].value || !inputs[1].value || box.getAttribute('data-kind') === 'closed')) {
				inputs[0].value = HOURS_DEFAULT[kind][0];
				inputs[1].value = HOURS_DEFAULT[kind][1];
			}
			show(kind);
			write();
			if (kind !== 'closed') inputs[1].focus();
		});
		inputs[0].addEventListener('change', write);
		inputs[1].addEventListener('change', write);
	}

	function makeEditable(el) {
		el.setAttribute('contenteditable', 'true');
		el.setAttribute('spellcheck', 'true');
		if (!el.getAttribute('data-ph')) el.setAttribute('data-ph', 'Type here…');
	}

	/* ---------- Text editing ---------- */
	d.addEventListener('change', function (e) {
		if (!editing || !e.target.closest) return;
		var df = e.target.closest('[data-field-date]');
		if (df) markChanged(df);
	});

	d.addEventListener('input', function (e) {
		if (!editing) return;
		var el = e.target.closest && e.target.closest('[data-edit], [data-field]');
		if (!el) return;
		markChanged(el);
		var key = el.getAttribute('data-edit');
		if (key) {
			/* keep every copy of the same text on the page in step */
			$$('[data-edit="' + key + '"]').forEach(function (o) { if (o !== el) o.innerHTML = el.innerHTML; });
		}
		var accepting = el.closest('.accepting');
		if (accepting) accepting.classList.toggle('smc-empty', !el.textContent.trim());
	});

	d.addEventListener('keydown', function (e) {
		if (!editing) return;
		var el = e.target.closest && e.target.closest('[contenteditable="true"]');
		if (!el) return;
		if (e.key === 'Enter') {
			e.preventDefault();
			d.execCommand('insertLineBreak');
		} else if (e.key === 'Escape') {
			el.blur();
		}
	});

	d.addEventListener('paste', function (e) {
		if (!editing) return;
		var el = e.target.closest && e.target.closest('[contenteditable="true"]');
		if (!el) return;
		e.preventDefault();
		var text = (e.clipboardData || window.clipboardData).getData('text/plain') || '';
		d.execCommand('insertText', false, text.replace(/\r?\n+/g, ' '));
	});

	/* Links and buttons on the page shouldn't navigate while editing. */
	d.addEventListener('click', function (e) {
		if (!editing) return;
		if (e.target.closest('.smc-bar, .smc-ctrl, .smc-add, .smc-imgbtn, .smc-icon-pop, .smc-hours, .smc-dialog-actions')) return;
		var icon = e.target.closest('[data-field-icon]');
		if (icon) { e.preventDefault(); openIconPicker(icon); return; }
		if (e.target.closest('a, button')) e.preventDefault();
	}, true);

	function markChanged(el) {
		var key = el.getAttribute('data-edit') || el.getAttribute('data-edit-img');
		if (key) {
			changedKeys[key] = true;
		} else {
			var list = el.closest('[data-edit-list]');
			if (list) changedLists[list.getAttribute('data-edit-list')] = true;
		}
		setStatus('Unsaved changes', 'warn');
	}

	/* ---------- Images ---------- */
	function addImageButton(img) {
		var host = img.parentElement, extra = '';
		/* a background photo sits behind the card's content: put the button on the card */
		if (host.classList.contains('bg')) { host = host.parentElement; extra = ' smc-imgbtn--bottom'; }
		if (host.classList.contains('arch')) extra = ' smc-imgbtn--bottom'; /* the arch's round top would clip it */
		if (host.classList.contains('gal-link')) extra = ' smc-imgbtn--bottom'; /* gallery: the move/remove buttons use the top */
		if (host.getBoundingClientRect().width < 140) extra += ' smc-imgbtn--mini';
		if (getComputedStyle(host).position === 'static') host.classList.add('smc-img-host');
		if (host.querySelector(':scope > .smc-imgbtn')) return;
		var b = d.createElement('button');
		b.type = 'button';
		b.className = 'smc-imgbtn' + extra;
		b.title = 'Change photo';
		b.innerHTML = svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>') + '<span>Change photo</span>';
		b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pickImage(img); });
		host.appendChild(b);

		/* card background photos can also be removed (the card then shows plain) */
		if (img.parentElement.classList.contains('bg') && img.hasAttribute('data-field-img')) {
			var r = d.createElement('button');
			r.type = 'button';
			r.className = 'smc-imgbtn smc-imgbtn--bottom smc-imgbtn--remove';
			r.title = 'Remove photo';
			r.innerHTML = svg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>') + '<span>Remove photo</span>';
			r.addEventListener('click', function (e) {
				e.preventDefault(); e.stopPropagation();
				img.setAttribute('data-val', '');
				img.parentElement.classList.add('is-empty');
				host.classList.remove('has-photo');
				markChanged(img);
			});
			host.appendChild(r);
		}
	}

	function pickImage(img) {
		if (!window.wp || !wp.media) { setStatus('The photo library could not be opened. Reload the page and try again.', 'err'); return; }
		var frame = wp.media({ title: 'Choose a photo', library: { type: 'image' }, multiple: false, button: { text: 'Use this photo' } });
		frame.on('select', function () {
			var a = frame.state().get('selection').first().toJSON();
			var s = a.sizes || {};
			var url = (s.large || s['1536x1536'] || s.full || a).url;
			img.src = url;
			img.removeAttribute('srcset');
			img.setAttribute('data-val', url);
			var bg = img.closest('.bg'); /* a card's photo background that was empty */
			if (bg) { bg.classList.remove('is-empty'); if (bg.parentElement) bg.parentElement.classList.add('has-photo'); }
			var gi = img.closest('.gal-item'); /* a gallery slot that was empty */
			if (gi) { gi.classList.remove('is-empty'); gi.querySelector('.gal-link').href = url; }
			markChanged(img);
		});
		frame.open();
	}

	/* ---------- Icons ---------- */
	var pop = null;
	function openIconPicker(tile) {
		closeIconPicker();
		pop = d.createElement('div');
		pop.className = 'smc-icon-pop';
		pop.setAttribute('role', 'dialog');
		pop.setAttribute('aria-label', 'Choose an icon');
		C.icons.forEach(function (name) {
			var b = d.createElement('button');
			b.type = 'button';
			b.title = name;
			b.innerHTML = '<svg class="icon"><use href="#i-' + name + '"/></svg>';
			if (tile.getAttribute('data-icon') === name) b.classList.add('is-on');
			b.addEventListener('click', function (e) {
				e.preventDefault(); e.stopPropagation();
				tile.setAttribute('data-icon', name);
				var use = tile.querySelector('use');
				if (use) use.setAttribute('href', '#i-' + name);
				markChanged(tile);
				closeIconPicker();
			});
			pop.appendChild(b);
		});
		body.appendChild(pop);
		var r = tile.getBoundingClientRect();
		var left = Math.min(window.innerWidth - pop.offsetWidth - 12, Math.max(12, r.left));
		var top = r.bottom + 8;
		if (top + pop.offsetHeight > window.innerHeight - 12) top = Math.max(12, r.top - pop.offsetHeight - 8);
		pop.style.left = left + 'px';
		pop.style.top = top + 'px';
	}
	function closeIconPicker() { if (pop) { pop.remove(); pop = null; } }
	d.addEventListener('mousedown', function (e) { if (pop && !e.target.closest('.smc-icon-pop')) closeIconPicker(); });
	window.addEventListener('scroll', closeIconPicker, { passive: true });

	/* ---------- Lists (cards you can add, remove and reorder) ---------- */
	function items(list) { return $$(':scope > [data-item]', list); }

	function setupList(list) {
		items(list).forEach(addItemControls);
		var hasSoon = !!list.querySelector('[data-field-flag="soon"]');
		var addBtn = makeAddButton(list, list.getAttribute('data-add-label') || (hasSoon ? 'Add team member' : 'Add'), false);
		/* long lists (holiday hours) keep the Add button at the top */
		if (list.hasAttribute('data-add-top')) { addBtn.classList.add('smc-add--top'); list.insertBefore(addBtn, list.firstChild); }
		else list.appendChild(addBtn);
		if (hasSoon) list.appendChild(makeAddButton(list, 'Add coming-soon doctor', true));
		/* Under the regular opening hours: a shortcut to one-off changes, so nobody adds a
		   holiday as a weekly row by mistake. */
		if (list.getAttribute('data-edit-list') === 'contact.hours' && d.getElementById('holiday-hours')) {
			var hb = d.createElement('button');
			hb.type = 'button';
			hb.className = 'smc-add smc-add--holiday';
			hb.title = 'For one-off days. The rows above are the regular weekly hours.';
			hb.innerHTML = svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>') + '<span>Holiday, half day or changed hours</span>';
			hb.addEventListener('click', function (e) {
				e.preventDefault();
				var dl = d.getElementById('holiday-hours');
				if (dl && !dl.open) { if (dl.showModal) dl.showModal(); else dl.setAttribute('open', ''); }
			});
			list.appendChild(hb);
		}
	}

	/* A new, empty card/row/slot, copied from the last one in the list. */
	function newItem(list, soon, addBtn) {
		var all = items(list);
		var src = all[all.length - 1];
		if (!src) return null;
		var copy = src.cloneNode(true);
		$$('.smc-ctrl', copy).forEach(function (c) { c.remove(); });
		$$('.smc-imgbtn', copy).forEach(function (c) { c.remove(); });
		$$('.bg', copy).forEach(function (c) { c.classList.add('is-empty'); }); /* new cards start without a photo */
		copy.classList.remove('has-photo');
		$$('[data-field]', copy).forEach(function (f) { f.innerHTML = ''; });
		$$('[data-field-img]', copy).forEach(function (im) { im.src = C.placeholder; im.setAttribute('data-val', ''); im.alt = ''; im.classList.remove('is-logo'); });
		$$('.accepting', copy).forEach(function (a) { a.classList.add('smc-empty'); });
		$$('[data-field-date] input', copy).forEach(function (inp) { inp.value = ''; });
		$$('[data-field-flag="confirmed"]', copy).forEach(function (f) { f.setAttribute('data-flag', '1'); });
		copy.classList.remove('is-unconfirmed', 'is-past');
		if (copy.classList.contains('gal-item')) copy.classList.add('is-empty'); /* a new gallery slot waits for its photo */
		$$('[data-field-hours]', copy).forEach(function (f) { f.setAttribute('data-val', ''); makeHoursPicker(f); }); /* new entries start as "Closed" */
		/* new cards go before the Add buttons (or straight after a top Add button) */
		if (list.hasAttribute('data-add-top')) list.insertBefore(copy, addBtn.nextSibling);
		else list.insertBefore(copy, list.querySelector(':scope > .smc-add'));
		addItemControls(copy);
		$$('[data-field-img]', copy).forEach(addImageButton);
		setSoon(copy, soon);
		relayout(list);
		changedLists[list.getAttribute('data-edit-list')] = true;
		setStatus('Unsaved changes', 'warn');
		return copy;
	}

	function makeAddButton(list, label, soon) {
		var add = d.createElement('button');
		add.type = 'button';
		add.className = 'smc-add' + (soon ? ' smc-add--soon' : '');
		add.innerHTML = svg(soon ? '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>' : '<path d="M12 5v14M5 12h14"/>') + '<span>' + label + '</span>';
		add.addEventListener('click', function (e) {
			e.preventDefault();
			if (list.hasAttribute('data-bulk-add')) { addPhotos(list, add); return; }
			var copy = newItem(list, soon, add);
			if (!copy) return;
			var first = copy.querySelector('[data-field]');
			if (first) { first.focus(); copy.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
		});
		return add;
	}

	/* Bulk add (the gallery): choose one or many photos at once; each becomes a slot.
	   An empty slot is filled first. The site keeps up to 80 per list. */
	var LIST_MAX = 80;
	function addPhotos(list, addBtn) {
		pickImages(function (urls) {
			if (!urls.length) return;
			var room = LIST_MAX - items(list).filter(function (it) { return !it.classList.contains('is-empty'); }).length;
			var skipped = Math.max(0, urls.length - room);
			urls = urls.slice(0, Math.max(0, room));
			var last = null;
			urls.forEach(function (url) {
				var slot = items(list).filter(function (it) { return it.classList.contains('is-empty'); })[0] || newItem(list, false, addBtn);
				if (!slot) return;
				var im = slot.querySelector('[data-field-img]');
				if (im) { im.src = url; im.removeAttribute('srcset'); im.setAttribute('data-val', url); }
				var link = slot.querySelector('.gal-link');
				if (link) link.href = url;
				slot.classList.remove('is-empty');
				last = slot;
			});
			changedLists[list.getAttribute('data-edit-list')] = true;
			if (skipped) setStatus(urls.length + ' added; ' + skipped + ' left out (the gallery holds up to ' + LIST_MAX + ' photos). Press Save changes.', 'err');
			else setStatus(urls.length === 1 ? '1 photo added. Press Save changes to keep it.' : urls.length + ' photos added. Press Save changes to keep them.', 'warn');
			if (last) last.scrollIntoView({ block: 'center', behavior: 'smooth' });
		});
	}

	function pickImages(done) {
		if (!window.wp || !wp.media) { setStatus('The photo library could not be opened. Reload the page and try again.', 'err'); return; }
		var frame = wp.media({ title: 'Choose photos (you can pick several)', library: { type: 'image' }, multiple: 'add', button: { text: 'Add to gallery' } });
		frame.on('select', function () {
			var picked = frame.state().get('selection').toJSON();
			done(picked.map(function (a) { var s = a.sizes || {}; return (s['1536x1536'] || s.large || s.full || a).url; }).filter(Boolean)); /* sharper for the full-screen view */
		});
		frame.open();
	}

	/* A generic on/off switch on a list item, e.g. "Confirmed" on a holiday. */
	function setFlag(item, name, on) {
		var flag = item.querySelector('[data-field-flag="' + name + '"]');
		if (!flag) return;
		flag.setAttribute('data-flag', on ? '1' : '');
		if (name === 'confirmed') item.classList.toggle('is-unconfirmed', !on);
		var t = item.querySelector('[data-do="flag"][data-flag-name="' + name + '"]');
		if (t) { t.classList.toggle('is-on', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); }
	}

	/* "Coming soon" on a team card: shows the name, role and a "Profile coming soon"
	   label, hides the bio, and uses the clinic logo until a photo is added. */
	function setSoon(item, on) {
		var flag = item.querySelector('[data-field-flag="soon"]');
		if (!flag) return;
		flag.setAttribute('data-flag', on ? '1' : '');
		item.classList.toggle('person--soon', on);
		var img = item.querySelector('[data-field-img]');
		if (img && !img.getAttribute('data-val')) {
			img.src = on ? C.logo : C.placeholder;
			img.classList.toggle('is-logo', on);
		}
		var t = item.querySelector('[data-do="soon"]');
		if (t) { t.classList.toggle('is-on', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); }
	}

	function addItemControls(item) {
		if (item.querySelector(':scope > .smc-ctrl')) return;
		var c = d.createElement('div');
		c.className = 'smc-ctrl';
		c.innerHTML =
			'<button type="button" data-do="up" title="Move earlier">' + svg('<path d="m18 15-6-6-6 6"/>') + '</button>' +
			'<button type="button" data-do="down" title="Move later">' + svg('<path d="m6 9 6 6 6-6"/>') + '</button>' +
			(item.querySelector('[data-field-flag="soon"]') ? '<button type="button" data-do="soon" class="smc-soon-toggle" title="Show as &quot;coming soon&quot;" aria-pressed="false">' + svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>') + '<span>Coming soon</span></button>' : '') +
			$$('[data-field-flag]:not([data-field-flag="soon"])', item).map(function (f) {
				var name = f.getAttribute('data-field-flag');
				return '<button type="button" data-do="flag" data-flag-name="' + name + '" class="smc-flag-toggle" title="Switch on or off">' + svg('<path d="M20 6 9 17l-5-5"/>') + '<span>' + (f.getAttribute('data-flag-label') || name) + '</span></button>';
			}).join('') +
			'<button type="button" data-do="del" title="Remove" class="is-del">' + svg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>') + '</button>';
		c.addEventListener('click', function (e) {
			var b = e.target.closest('button');
			if (!b) return;
			e.preventDefault(); e.stopPropagation();
			var list = item.parentNode, act = b.getAttribute('data-do');
			if (act === 'soon') setSoon(item, !item.classList.contains('person--soon'));
			else if (act === 'flag') {
				var fname = b.getAttribute('data-flag-name');
				var flag = item.querySelector('[data-field-flag="' + fname + '"]');
				setFlag(item, fname, !(flag && flag.getAttribute('data-flag') === '1'));
			}
			else if (act === 'up' && item.previousElementSibling && item.previousElementSibling.hasAttribute('data-item')) list.insertBefore(item, item.previousElementSibling);
			else if (act === 'down' && item.nextElementSibling && item.nextElementSibling.hasAttribute('data-item')) list.insertBefore(item.nextElementSibling, item);
			else if (act === 'del') {
				var last = items(list).length <= 1;
				if (last && !list.hasAttribute('data-allow-empty')) { setStatus('At least one item is needed here.', 'err'); return; }
				if (!item.classList.contains('smc-confirm-del')) {
					item.classList.add('smc-confirm-del');
					b.title = 'Click again to remove';
					setStatus('Click the bin again to remove it.', 'warn');
					setTimeout(function () { item.classList.remove('smc-confirm-del'); }, 3000);
					return;
				}
				if (last) {
					/* e.g. the gallery: removing the last photo leaves an empty slot to add from */
					item.classList.remove('smc-confirm-del');
					$$('[data-field]', item).forEach(function (f) { f.innerHTML = ''; });
					$$('[data-field-img]', item).forEach(function (im) { im.src = C.placeholder; im.setAttribute('data-val', ''); im.alt = ''; });
					item.classList.add('is-empty');
				} else {
					item.remove();
				}
			}
			relayout(list);
			changedLists[list.getAttribute('data-edit-list')] = true;
			setStatus('Unsaved changes', 'warn');
		});
		item.appendChild(c);
		$$('[data-field-flag]:not([data-field-flag="soon"])', item).forEach(function (f) {
			setFlag(item, f.getAttribute('data-field-flag'), f.getAttribute('data-flag') === '1');
		});
		var f = item.querySelector('[data-field-flag="soon"]');
		if (f) setSoon(item, f.getAttribute('data-flag') === '1');
	}

	/* Recompute card numbers and the expertise grid layout after changes. */
	function relayout(list) {
		var all = items(list);
		all.forEach(function (it, i) {
			var num = it.querySelector('.num');
			if (num) num.textContent = (i < 9 ? '0' : '') + (i + 1);
		});
		if (list.classList.contains('bento')) {
			var n = all.length; /* each card keeps its own photo, so only the layout changes */
			all.forEach(function (it, i) {
				it.classList.toggle('tile-card--photo', i === 0);
				it.classList.remove('tile-card--wide', 'tile-card--span2');
				if (i === n - 1 && n > 1) {
					if (n % 3 === 0) it.classList.add('tile-card--wide');
					else if (n % 3 === 1) it.classList.add('tile-card--span2');
				}
			});
		}
	}

	/* ---------- Save ---------- */
	function cleanHTML(el) {
		var c = el.cloneNode(true);
		$$('.smc-ctrl, .smc-imgbtn', c).forEach(function (x) { x.remove(); });
		return c.innerHTML.replace(/<br\s*\/?>\s*$/i, '').trim();
	}

	function collect() {
		var out = {};
		Object.keys(changedKeys).forEach(function (key) {
			var el = d.querySelector('[data-edit="' + key + '"]');
			if (el) { out[key] = cleanHTML(el); return; }
			var img = d.querySelector('[data-edit-img="' + key + '"]');
			if (img) out[key] = img.getAttribute('data-val') || '';
		});
		Object.keys(changedLists).forEach(function (key) {
			var list = d.querySelector('[data-edit-list="' + key + '"]');
			if (!list) return;
			out[key] = items(list).map(function (it) {
				var row = {}, filled = false;
				var note = function (v) { if (String(v || '').replace(/<[^>]*>|&nbsp;/g, '').trim()) filled = true; return v; };
				$$('[data-field]', it).forEach(function (f) { row[f.getAttribute('data-field')] = note(cleanHTML(f)); });
				$$('[data-field-img]', it).forEach(function (f) { row[f.getAttribute('data-field-img')] = note(f.getAttribute('data-val') || ''); });
				$$('[data-field-icon]', it).forEach(function (f) { row[f.getAttribute('data-field-icon')] = f.getAttribute('data-icon') || ''; });
				$$('[data-field-flag]', it).forEach(function (f) { row[f.getAttribute('data-field-flag')] = f.getAttribute('data-flag') || ''; });
				$$('[data-field-hours]', it).forEach(function (f) { row[f.getAttribute('data-field-hours')] = note(f.getAttribute('data-val') || ''); });
				$$('[data-field-date]', it).forEach(function (f) {
					var input = f.querySelector('input');
					row[f.getAttribute('data-field-date')] = note(input ? input.value : (f.getAttribute('data-val') || ''));
				});
				return filled ? row : null;
			});
			/* rows left completely empty (e.g. "Add" clicked by mistake) aren't saved */
			var kept = out[key].filter(function (r) { return r; });
			out[key] = kept.length ? kept : out[key].map(function (r) { return r || {}; });
		});
		return out;
	}

	function post(action, extra) {
		var fd = new FormData();
		fd.append('action', action);
		fd.append('nonce', C.nonce);
		if (extra) Object.keys(extra).forEach(function (k) { fd.append(k, extra[k]); });
		return fetch(C.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) {
			return r.json().catch(function () { return { success: false, data: { message: 'Unexpected reply from the server (' + r.status + ').' } }; });
		});
	}

	function save() {
		if (saving) return;
		var payload = collect();
		if (!Object.keys(payload).length) { setStatus('Nothing has changed yet.', ''); return; }
		saving = true;
		bar.classList.add('is-busy');
		setStatus('Saving…', '');
		post('smc_save', { payload: JSON.stringify(payload) }).then(function (res) {
			saving = false;
			bar.classList.remove('is-busy');
			if (res && res.success) {
				changedKeys = {}; changedLists = {};
				setStatus('Saved ✓', 'ok');
				setTimeout(function () { window.location.reload(); }, 700);
			} else {
				setStatus((res && res.data && res.data.message) || 'Could not save. Please try again.', 'err');
			}
		}).catch(function () {
			saving = false;
			bar.classList.remove('is-busy');
			setStatus('Could not reach the website. Check your connection and try again.', 'err');
		});
	}

	function undo(btn) {
		askInline('Go back to the version before the last save?', 'Undo last save', function () {
			btn.disabled = true;
			post('smc_undo').then(function (res) {
				if (res && res.success) window.location.reload();
				else { btn.disabled = false; setStatus((res && res.data && res.data.message) || 'Could not undo.', 'err'); }
			});
		});
	}

	window.addEventListener('beforeunload', function (e) {
		if (editing && !saving && (Object.keys(changedKeys).length || Object.keys(changedLists).length)) {
			e.preventDefault();
			e.returnValue = '';
		}
	});
})();
