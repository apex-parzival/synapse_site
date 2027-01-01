/* Vercel demo only: stands in for the WordPress Media Library used by editor.js.
   "Change photo" opens the file picker, shrinks big photos in the browser, uploads
   them, and hands the URL back to the editor. Also adds the "Export content" button. */
(function () {
	'use strict';
	var C = window.SMC_EDITOR || {};
	var MAX_SIDE = 1800, MAX_BYTES = 3.5 * 1024 * 1024;

	function toast(text, isError) {
		var t = document.querySelector('.smc-toast');
		if (!t) {
			t = document.createElement('div');
			t.className = 'smc-toast';
			t.setAttribute('role', 'status');
			t.style.cssText = 'position:fixed;left:50%;top:20px;transform:translateX(-50%);z-index:400;padding:12px 20px;border-radius:14px;font:700 14px/1.3 Manrope,system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.3);transition:opacity .3s';
			document.body.appendChild(t);
		}
		t.textContent = text;
		t.style.background = isError ? '#ff7a6b' : '#071a33';
		t.style.color = isError ? '#2b0b06' : '#fff';
		t.style.opacity = '1';
		clearTimeout(t._h);
		if (text) t._h = setTimeout(function () { t.style.opacity = '0'; }, isError ? 6000 : 2500);
	}

	function shrink(file) {
		var keep = file.size <= MAX_BYTES && (file.type === 'image/gif' || file.type === 'image/avif' || file.type === 'image/svg+xml');
		if (keep || !window.createImageBitmap) return Promise.resolve(file);
		return createImageBitmap(file).then(function (bmp) {
			var scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
			if (scale === 1 && file.size <= MAX_BYTES && file.type !== 'image/heic') return file;
			var c = document.createElement('canvas');
			c.width = Math.round(bmp.width * scale);
			c.height = Math.round(bmp.height * scale);
			c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
			var type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
			return new Promise(function (res) { c.toBlob(function (b) { res(b || file); }, type, 0.86); });
		}).catch(function () { return file; });
	}

	function upload(blob) {
		return fetch('/api/upload', {
			method: 'POST',
			headers: { 'Content-Type': blob.type || 'application/octet-stream', 'X-SMC-Nonce': C.nonce },
			body: blob,
			credentials: 'same-origin'
		}).then(function (r) { return r.json(); });
	}

	window.wp = window.wp || {};
	window.wp.media = function (opts) {
		var handlers = {}, picked = [];
		var many = !!(opts && opts.multiple);
		var frame = {
			on: function (ev, fn) { handlers[ev] = fn; return frame; },
			state: function () {
				return { get: function () { return {
					first: function () { return { toJSON: function () { return { url: picked[0], sizes: {} }; } }; },
					toJSON: function () { return picked.map(function (u) { return { url: u, sizes: {} }; }); }
				}; } };
			},
			open: function () {
				var input = document.createElement('input');
				input.type = 'file';
				input.accept = 'image/jpeg,image/png,image/webp,image/gif,image/avif';
				if (many) input.multiple = true;
				input.addEventListener('change', function () {
					var files = Array.prototype.slice.call(input.files || []);
					if (!files.length) return;
					picked = [];
					var failed = 0, lastErr = '';
					/* one at a time, so a slow phone connection isn't flooded */
					files.reduce(function (p, file, i) {
						return p.then(function () {
							toast(files.length > 1 ? 'Uploading photo ' + (i + 1) + ' of ' + files.length + '…' : 'Uploading photo…');
							return shrink(file).then(upload).then(function (res) {
								if (res && res.success) picked.push(res.data.url);
								else { failed++; lastErr = (res && res.data && res.data.message) || 'Could not upload the photo.'; }
							}).catch(function () { failed++; lastErr = 'Could not upload the photo. Check your connection.'; });
						});
					}, Promise.resolve()).then(function () {
						if (picked.length && handlers.select) handlers.select();
						if (failed) toast((files.length > 1 ? failed + ' of ' + files.length + ' photos could not be uploaded. ' : '') + lastErr, true);
						else toast((picked.length > 1 ? picked.length + ' photos added.' : 'Photo added.') + ' Press "Save changes" to keep ' + (picked.length > 1 ? 'them.' : 'it.'));
					});
				});
				input.click();
				return frame;
			}
		};
		return frame;
	};

	/* "Export content" button next to "Edit page" */
	document.addEventListener('DOMContentLoaded', function () {
		var view = document.querySelector('.smc-bar-view');
		if (!view) return;
		var b = document.createElement('a');
		b.className = 'smc-btn';
		b.href = '/api/export';
		b.title = 'Download all changes as a file (for moving them to the WordPress site)';
		b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>Export content';
		view.appendChild(b);
	});
})();
