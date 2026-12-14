/* Shared UI helpers: icons, toasts, modals, drawer, form helpers. */
(function () {
  'use strict';
  const PS = (window.PS = window.PS || {});

  PS.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };
  const esc = PS.esc;

  const ICONS = {
    car: '<path d="M5 17h14M6 17v2M18 17v2M4 13l1.6-4.6A2 2 0 0 1 7.5 7h9a2 2 0 0 1 1.9 1.4L20 13v4H4z"/><circle cx="8" cy="14" r=".9"/><circle cx="16" cy="14" r=".9"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    access: '<circle cx="12" cy="4.5" r="1.8"/><path d="M12 8v6h5l2 5M12 11h5M9 13a5 5 0 1 0 6 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    logout: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 17h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    roof: '<path d="M3 11l9-7 9 7M5 10v10h14V10"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    ticket: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    dash: '<rect x="3" y="3" width="8" height="10" rx="1"/><rect x="13" y="3" width="8" height="6" rx="1"/><rect x="13" y="11" width="8" height="10" rx="1"/><rect x="3" y="15" width="8" height="6" rx="1"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  };
  PS.icon = function (name, size, cls) {
    size = size || 18;
    return '<svg class="ic ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  };
  const icon = PS.icon;

  PS.logo = function (dark) {
    return '<span class="brand-mark" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 28 28"><rect width="28" height="28" rx="8" fill="' + (dark ? '#fff' : '#ff8a3d') + '"/><path d="M10 21V7h5.2a4.3 4.3 0 0 1 0 8.6H10" fill="none" stroke="' + (dark ? '#0a0a0a' : '#1c0b00') + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="brand-word">Park<b>Smart</b></span>';
  };

  /* ---------- toasts (polite live region, optional action such as Undo) ---------- */
  PS.toast = function (msg, opts) {
    opts = opts || {};
    const root = document.getElementById('toasts'); if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast toast-' + (opts.type || 'info');
    el.innerHTML = '<span class="toast-ic">' + icon(opts.type === 'error' ? 'alert' : opts.type === 'success' ? 'check' : 'info', 18) + '</span><span class="toast-msg">' + esc(msg) + '</span>';
    function close() { el.classList.add('out'); setTimeout(() => el.remove(), 220); }
    if (opts.action) {
      const b = document.createElement('button');
      b.className = 'toast-action'; b.type = 'button'; b.textContent = opts.action.label;
      b.addEventListener('click', function () { opts.action.run(); close(); });
      el.appendChild(b);
    }
    const x = document.createElement('button');
    x.className = 'toast-x'; x.type = 'button'; x.setAttribute('aria-label', 'Dismiss message'); x.innerHTML = icon('x', 16);
    x.addEventListener('click', close); el.appendChild(x);
    root.appendChild(el);
    setTimeout(close, opts.duration || 5000);
    return close;
  };

  /* ---------- modal dialog with focus trap, Esc to close, focus restore ---------- */
  let lastFocus = null;
  PS.modal = function (o) {
    PS.closeOverlay();
    lastFocus = document.activeElement;
    const root = document.getElementById('overlay-root');
    const wrap = document.createElement('div');
    wrap.className = 'overlay';
    wrap.innerHTML =
      '<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title">' +
      '<h2 id="dlg-title">' + esc(o.title) + '</h2><div class="dialog-body">' + (o.body || '') + '</div>' +
      '<div class="dialog-actions">' +
      (o.cancelLabel === null ? '' : '<button type="button" class="btn btn-ghost" data-cancel>' + esc(o.cancelLabel || 'Cancel') + '</button>') +
      (o.confirmLabel ? '<button type="button" class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-ok>' + esc(o.confirmLabel) + '</button>' : '') +
      '</div></div>';
    root.appendChild(wrap);
    const dlg = wrap.querySelector('.dialog');
    function close() { PS.closeOverlay(); }
    wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) close(); });
    const ok = wrap.querySelector('[data-ok]'), cancel = wrap.querySelector('[data-cancel]');
    if (cancel) cancel.addEventListener('click', () => { close(); if (o.onCancel) o.onCancel(); });
    if (ok) ok.addEventListener('click', () => { if (o.onConfirm && o.onConfirm(dlg, ok) === false) return; close(); });
    if (o.mount) o.mount(dlg);
    wrap._key = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      const f = dlg.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', wrap._key);
    wrap._self = wrap;
    (o.focus ? dlg.querySelector(o.focus) : (ok || cancel || dlg)) .focus();
    return dlg;
  };
  PS.closeOverlay = function () {
    const root = document.getElementById('overlay-root'); if (!root) return;
    Array.from(root.children).forEach((w) => { if (w._key) document.removeEventListener('keydown', w._key); w.remove(); });
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    lastFocus = null;
  };

  /* ---------- help drawer ---------- */
  PS.help = function () {
    const faqs = [
      ['How do I book a slot?', 'Open a lot, tap a green slot, then choose a time, vehicle and payment on the next screen. A ticket appears right after you confirm.'],
      ['What do the slot colours and icons mean?', 'Green outlined = free. Dark with a car = taken. Striped with a clock = reserved (someone is parked on a booking, or their booking starts within the hour). Grey with a cross = closed for maintenance. Lightning = EV charging, wheelchair = accessible bay.'],
      ['Can I extend or cancel a booking?', 'Yes. Open My bookings, then use Extend or Cancel on the ticket. Cancelling can be undone for a few seconds.'],
      ['Is the payment real?', 'No. This is a coursework prototype. Use the demo card 4242 4242 4242 4242, any future expiry and any 3-digit code.'],
      ['Are the numbers live?', 'The availability is simulated demo data that changes every few seconds so you can see the interface update.']
    ];
    PS.modal({
      title: 'Help and shortcuts',
      cancelLabel: 'Close',
      body: '<div class="faq">' + faqs.map((f, i) => '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>').join('') + '</div>' +
        '<h3 class="mt">Keyboard</h3><ul class="kbd-list"><li><kbd>Tab</kbd> move between controls</li><li><kbd>Enter</kbd> or <kbd>Space</kbd> pick a slot or press a button</li><li><kbd>Esc</kbd> close this window</li></ul>' +
        '<div class="demo-box"><b>Demo accounts</b><br>Driver: driver@demo.com / Demo1234<br>Operator: admin@demo.com / Admin1234<br><button type="button" class="link-btn" data-reset>Reset demo data</button></div>',
      mount: function (d) {
        d.querySelector('[data-reset]').addEventListener('click', function () {
          PS.reset(); PS.closeOverlay(); PS.toast('Demo data was reset.', { type: 'success' }); location.hash = '#/login';
        });
      }
    });
  };

  /* ---------- forms ---------- */
  PS.field = function (o) {
    const id = o.id;
    return '<div class="field" data-field="' + id + '">' +
      '<label for="' + id + '">' + esc(o.label) + (o.optional ? ' <span class="opt">(optional)</span>' : '') + '</label>' +
      (o.hint ? '<p class="hint" id="' + id + '-hint">' + o.hint + '</p>' : '') +
      '<div class="input-wrap">' + (o.icon ? '<span class="in-ic">' + icon(o.icon, 18) + '</span>' : '') +
      '<input class="input' + (o.icon ? ' has-ic' : '') + '" id="' + id + '" name="' + id + '" type="' + (o.type || 'text') + '"' +
      (o.value != null ? ' value="' + esc(o.value) + '"' : '') + (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '') +
      (o.autocomplete ? ' autocomplete="' + o.autocomplete + '"' : '') + (o.inputmode ? ' inputmode="' + o.inputmode + '"' : '') +
      (o.maxlength ? ' maxlength="' + o.maxlength + '"' : '') + (o.min ? ' min="' + o.min + '"' : '') + (o.max ? ' max="' + o.max + '"' : '') +
      ' aria-describedby="' + (o.hint ? id + '-hint ' : '') + id + '-err"' + (o.extra || '') + '>' +
      (o.toggle ? '<button type="button" class="in-toggle" data-toggle="' + id + '" aria-label="Show password" aria-pressed="false">' + icon('eye', 18) + '</button>' : '') +
      '</div><p class="field-error" id="' + id + '-err" aria-live="polite"></p></div>';
  };
  PS.setError = function (root, id, msg) {
    const input = root.querySelector('#' + id), err = root.querySelector('#' + id + '-err');
    if (!input || !err) return;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    input.classList.toggle('invalid', !!msg);
    err.innerHTML = msg ? icon('alert', 15) + '<span>' + esc(msg) + '</span>' : '';
  };
  PS.bindToggles = function (root) {
    root.querySelectorAll('[data-toggle]').forEach((b) => {
      b.addEventListener('click', function () {
        const inp = root.querySelector('#' + b.getAttribute('data-toggle')); const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); b.innerHTML = icon(show ? 'eyeoff' : 'eye', 18);
      });
    });
  };
  PS.validators = {
    email: function (v) { v = v.trim(); if (!v) return 'Enter your email address.'; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'That does not look like an email. Example: name@example.com'; return ''; },
    plate: function (v) { v = v.trim(); if (!v) return 'Enter the number plate of your vehicle.'; if (!/^[A-Z]{2,3}-\d{2,4}$/.test(v)) return 'Use letters, a dash, then numbers. Example: LEB-2045'; return ''; },
    luhn: function (num) { let sum = 0, alt = false; for (let i = num.length - 1; i >= 0; i--) { let n = +num[i]; if (alt) { n *= 2; if (n > 9) n -= 9; } sum += n; alt = !alt; } return sum % 10 === 0; }
  };
  PS.maskPlate = function (v) {
    v = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const m = v.match(/^([A-Z]{0,3})(\d{0,4})/); if (!m) return v;
    return m[1] + (m[2] ? '-' + m[2] : (m[1].length >= 3 && v.length > m[1].length ? '-' : ''));
  };
  /* animate the first number found in an element's text, keeping prefix/suffix such as "Rs " or "%" */
  PS.countUp = function (el) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const m = el.textContent.match(/^(\D*)([\d,]+)(.*)$/); if (!m) return;
    const to = parseInt(m[2].replace(/,/g, ''), 10), t0 = performance.now(), d = 900;
    (function step(t) { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = m[1] + Math.round(to * e).toLocaleString('en-US') + m[3]; if (p < 1) requestAnimationFrame(step); })(t0);
  };
  PS.statusPill = function (phase) {
    const map = { active: ['Active now', 'ok'], upcoming: ['Upcoming', 'info'], completed: ['Completed', 'muted'], cancelled: ['Cancelled', 'bad'] };
    const m = map[phase] || [phase, 'muted'];
    return '<span class="pill pill-' + m[1] + '">' + m[0] + '</span>';
  };
  PS.qr = function (seedStr) {
    let h = 2166136261; for (let i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
    const N = 21; let s = h >>> 0, cells = '';
    function r() { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }
    const inFinder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inFinder(x, y) && r() > 0.5) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    const finder = (ox, oy) => '<rect x="' + ox + '" y="' + oy + '" width="7" height="7"/><rect x="' + (ox + 1) + '" y="' + (oy + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (ox + 2) + '" y="' + (oy + 2) + '" width="3" height="3"/>';
    return '<svg class="qr" viewBox="0 0 ' + N + ' ' + N + '" role="img" aria-label="Entry code for booking ' + esc(seedStr) + '" shape-rendering="crispEdges"><rect width="' + N + '" height="' + N + '" fill="#fff"/><g fill="#0f172a">' + cells + finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7) + '</g></svg>';
  };
})();
