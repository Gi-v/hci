/* Driver-facing screens: auth, find, lot map, booking, tickets. */
(function () {
  'use strict';
  const PS = window.PS, esc = PS.esc, icon = PS.icon;
  const S = (PS.screens = PS.screens || {});

  function availability(st) {
    const ratio = st.usable ? st.free / st.usable : 0;
    if (st.free === 0) return { cls: 'bad', label: 'Full', ic: 'x', ratio: 0 };
    if (ratio < 0.12) return { cls: 'bad', label: 'Almost full', ic: 'alert', ratio: ratio };
    if (ratio < 0.3) return { cls: 'warn', label: 'Filling up', ic: 'clock', ratio: ratio };
    return { cls: 'ok', label: 'Plenty of space', ic: 'check', ratio: ratio };
  }
  PS.availability = availability;

  /* =============================== AUTH =============================== */
  S.auth = function (ctx) {
    let role = ctx.query.role === 'admin' ? 'admin' : 'driver';
    let mode = ctx.query.mode === 'register' && role === 'driver' ? 'register' : 'login';
    const html =
      '<section class="auth">' +
      '<aside class="auth-side" aria-hidden="false"><a class="brand brand-light" href="index.html" aria-label="ParkSmart home">' + PS.logo(true) + '</a>' +
      '<h1 class="auth-hero">Park without the <em>circling.</em></h1>' +
      '<div class="auth-demo" id="auth-demo" aria-hidden="true"></div><ul class="auth-points"><li>' + icon('check', 18) + 'See live free slots before you leave</li><li>' + icon('check', 18) + 'Reserve, pay and get your ticket in three steps</li><li>' + icon('check', 18) + 'Extend or cancel from your phone</li></ul>' +
      '<p class="auth-note">Coursework prototype. All data is demo data stored in your browser.</p></aside>' +
      '<div class="auth-main"><div class="auth-card"><div id="auth-wrap"></div></div></div></section>';
    return {
      title: 'Sign in', html: html, bare: true,
      mount: function (root) {
        const wrap = root.querySelector('#auth-wrap');
        function draw() {
          const reg = mode === 'register';
          wrap.innerHTML =
            '<h2 id="auth-title" tabindex="-1">' + (reg ? 'Create your driver account' : 'Welcome back') + '</h2>' +
            '<p class="sub">' + (reg ? 'It takes less than a minute.' : 'Sign in to find and manage parking.') + '</p>' +
            '<div class="seg" role="group" aria-label="I am a">' +
            '<button type="button" class="seg-btn' + (role === 'driver' ? ' on' : '') + '" data-role="driver" aria-pressed="' + (role === 'driver') + '">' + icon('car', 16) + ' Driver</button>' +
            '<button type="button" class="seg-btn' + (role === 'admin' ? ' on' : '') + '" data-role="admin" aria-pressed="' + (role === 'admin') + '">' + icon('dash', 16) + ' Operator</button></div>' +
            '<form id="auth-form" novalidate>' +
            (reg ? PS.field({ id: 'name', label: 'Full name', icon: 'user', autocomplete: 'name', placeholder: 'e.g. Ayesha Malik' }) : '') +
            PS.field({ id: 'email', label: 'Email', type: 'email', icon: 'user', autocomplete: 'email', placeholder: 'name@example.com' }) +
            PS.field({ id: 'pw', label: 'Password', type: 'password', icon: 'lock', autocomplete: reg ? 'new-password' : 'current-password', toggle: true, hint: reg ? 'At least 8 characters, with a letter and a number.' : '' }) +
            '<button class="btn btn-primary btn-block" type="submit">' + (reg ? 'Create account' : 'Sign in') + '</button></form>' +
            '<button type="button" class="btn btn-ghost btn-block" id="demo-fill">' + icon('info', 16) + ' Use the demo ' + (role === 'admin' ? 'operator' : 'driver') + ' account</button>' +
            (role === 'driver' ? '<p class="switch">' + (reg ? 'Already registered? <button type="button" class="link-btn" data-mode="login">Sign in</button>' : 'New here? <button type="button" class="link-btn" data-mode="register">Create an account</button>') + '</p>' : '<p class="switch">Operator accounts are created by the lot owner.</p>') +
            '<p class="switch"><a href="index.html">Back to home</a></p>';
          PS.bindToggles(wrap);
          wrap.querySelectorAll('[data-role]').forEach((b) => b.addEventListener('click', () => { role = b.dataset.role; if (role === 'admin') mode = 'login'; draw(); wrap.querySelector('#email').focus(); }));
          wrap.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; draw(); wrap.querySelector(reg ? '#email' : '#name').focus(); }));
          wrap.querySelector('#demo-fill').addEventListener('click', () => {
            wrap.querySelector('#email').value = role === 'admin' ? 'admin@demo.com' : 'driver@demo.com';
            wrap.querySelector('#pw').value = role === 'admin' ? 'Admin1234' : 'Demo1234';
            ['email', 'pw'].forEach((i) => PS.setError(wrap, i, ''));
            wrap.querySelector('#auth-form button[type=submit]').focus();
          });
          const form = wrap.querySelector('#auth-form');
          const checks = {
            name: (v) => (v.trim().length < 2 ? 'Enter your full name.' : ''),
            email: PS.validators.email,
            pw: (v) => (!v ? 'Enter your password.' : reg && (v.length < 8 || !/[A-Za-z]/.test(v) || !/\d/.test(v)) ? 'Use at least 8 characters with a letter and a number.' : '')
          };
          Object.keys(checks).forEach((id) => {
            const el = form.querySelector('#' + id); if (!el) return;
            el.addEventListener('blur', () => { if (el.value || el.dataset.t) { el.dataset.t = 1; PS.setError(wrap, id, checks[id](el.value)); } });
            el.addEventListener('input', () => { if (el.dataset.t) PS.setError(wrap, id, checks[id](el.value)); });
          });
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            let first = null;
            Object.keys(checks).forEach((id) => {
              const el = form.querySelector('#' + id); if (!el) return;
              el.dataset.t = 1; const m = checks[id](el.value); PS.setError(wrap, id, m); if (m && !first) first = el;
            });
            if (first) { first.focus(); return; }
            const email = form.email.value, pw = form.pw.value;
            const r = reg ? PS.register(form.name.value, email, pw) : PS.login(email, pw, role);
            if (!r.ok) { PS.setError(wrap, r.field, r.error); form[r.field].focus(); return; }
            PS.toast('Signed in as ' + r.user.name + '.', { type: 'success' });
            location.hash = ctx.query.next ? decodeURIComponent(ctx.query.next) : r.user.role === 'admin' ? '#/admin' : '#/find';
          });
        }
        draw();
        const h = root.querySelector('#auth-title'); if (h) h.focus();
        const demo = root.querySelector('#auth-demo'), N = 36;
        demo.innerHTML = Array.from({ length: N }, (_, i) => '<i class="ad ' + (Math.random() < 0.55 ? 'ad-t' : 'ad-f') + (i === 14 ? ' ad-me' : '') + '"></i>').join('');
        const cells = demo.querySelectorAll('.ad');
        const iv = setInterval(() => { const c = cells[Math.floor(Math.random() * N)]; if (c.classList.contains('ad-me')) return; c.classList.toggle('ad-t'); c.classList.toggle('ad-f'); }, 650);
        return function () { clearInterval(iv); };
      }
    };
  };

  /* =============================== FIND =============================== */
  const fs = { q: '', covered: false, ev: false, cheap: false, sort: 'near' };
  S.find = function (ctx) {
    const html =
      '<div class="page"><header class="page-head"><div><h1 id="page-h1" tabindex="-1">Find parking</h1><p class="sub">Live availability across four lots. Updates every few seconds.</p></div></header>' +
      '<div class="toolbar" role="search"><div class="search"><span class="in-ic">' + icon('search', 18) + '</span><label class="sr" for="q">Search lots by name or area</label>' +
      '<input id="q" class="input has-ic" type="search" placeholder="Search by lot or area, e.g. Gulberg" autocomplete="off"></div>' +
      '<div class="chips" role="group" aria-label="Filters">' +
      '<button type="button" class="chip" data-f="covered" aria-pressed="false">' + icon('roof', 16) + 'Covered</button>' +
      '<button type="button" class="chip" data-f="ev" aria-pressed="false">' + icon('bolt', 16) + 'EV charging</button>' +
      '<button type="button" class="chip" data-f="cheap" aria-pressed="false">' + icon('cash', 16) + 'Under Rs 100/hr</button></div>' +
      '<div class="sort"><label for="sort">Sort by</label><select id="sort" class="input"><option value="near">Nearest</option><option value="cheap">Cheapest</option><option value="free">Most free slots</option></select></div></div>' +
      '<div id="recent" class="recent"></div>' +
      '<div class="find-grid"><div><p class="count" id="count" aria-live="polite"></p><ul class="lot-list" id="lots"></ul></div>' +
      '<aside class="map-card" aria-label="Map of lots"><div class="map" id="map"><svg viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="70" fill="#e8eef7"/><path d="M0 38 C25 30 40 50 100 36" stroke="#c9d8ee" stroke-width="7" fill="none"/><path d="M0 12H100M0 52H100M30 0V70M62 0V70" stroke="#fff" stroke-width="2.4"/><path d="M0 24H100M0 62H100M14 0V70M80 0V70M46 0V70" stroke="#f6f9fd" stroke-width="1.2"/><rect x="34" y="14" width="12" height="9" rx="1.5" fill="#d3e6d8"/><rect x="66" y="55" width="11" height="9" rx="1.5" fill="#d3e6d8"/></svg><div id="pins"></div></div><p class="map-note">Schematic map, not to scale. Pin number = free slots.</p></aside></div></div>';
    return {
      title: 'Find parking', html: html,
      mount: function (root) {
        const q = root.querySelector('#q'), sort = root.querySelector('#sort');
        q.value = fs.q; sort.value = fs.sort;
        root.querySelectorAll('[data-f]').forEach((b) => {
          b.setAttribute('aria-pressed', fs[b.dataset.f]); b.classList.toggle('on', fs[b.dataset.f]);
          b.addEventListener('click', () => { fs[b.dataset.f] = !fs[b.dataset.f]; b.setAttribute('aria-pressed', fs[b.dataset.f]); b.classList.toggle('on', fs[b.dataset.f]); draw(); });
        });
        q.addEventListener('input', () => { fs.q = q.value; draw(); });
        q.addEventListener('change', () => PS.addRecent(q.value) || drawRecent());
        sort.addEventListener('change', () => { fs.sort = sort.value; draw(); });
        function drawRecent() {
          const r = PS.recent(), el = root.querySelector('#recent');
          el.innerHTML = r.length ? '<span>Recent:</span>' + r.map((x) => '<button type="button" class="chip chip-sm" data-r="' + esc(x) + '">' + esc(x) + '</button>').join('') : '';
          el.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { q.value = fs.q = b.dataset.r; draw(); q.focus(); }));
        }
        function filtered() {
          const t = fs.q.trim().toLowerCase();
          let list = PS.lots().filter((l) => (!t || (l.name + ' ' + l.area).toLowerCase().includes(t)) && (!fs.covered || l.covered) && (!fs.ev || l.ev) && (!fs.cheap || l.rate < 100));
          list = list.map((l) => ({ l: l, st: PS.stats(l.id) }));
          list.sort((a, b) => (fs.sort === 'cheap' ? a.l.rate - b.l.rate : fs.sort === 'free' ? b.st.free - a.st.free : a.l.distance - b.l.distance));
          return list;
        }
        function draw() {
          const list = filtered(), ul = root.querySelector('#lots');
          root.querySelector('#count').textContent = list.length + (list.length === 1 ? ' lot' : ' lots') + ' found';
          if (!list.length) {
            ul.innerHTML = '<li class="empty">' + icon('search', 28) + '<h2>No lots match those filters</h2><p>Try removing a filter or searching a different area.</p><button type="button" class="btn btn-primary" id="clear">Clear filters</button></li>';
            ul.querySelector('#clear').addEventListener('click', () => { fs.q = ''; fs.covered = fs.ev = fs.cheap = false; q.value = ''; root.querySelectorAll('[data-f]').forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); draw(); });
          } else {
            ul.innerHTML = list.map(({ l, st }) => {
              const a = availability(st);
              return '<li><a class="lot-card" href="#/lot/' + l.id + '" data-lot="' + l.id + '"><div class="lot-top"><div><h2>' + esc(l.name) + '</h2><p class="muted">' + icon('pin', 14) + ' ' + esc(l.area) + ' &middot; ' + l.distance + ' km away</p></div><div class="rate"><b>' + PS.money(l.rate) + '</b><span>per hour</span></div></div>' +
                '<div class="avail"><div class="avail-row"><span class="tag tag-' + a.cls + '">' + icon(a.ic, 14) + a.label + '</span><span class="free-count"><b>' + st.free + '</b> of ' + st.usable + ' free</span></div>' +
                '<div class="bar" role="img" aria-label="' + st.free + ' of ' + st.usable + ' slots free"><i class="bar-' + a.cls + '" style="width:' + Math.round(a.ratio * 100) + '%"></i></div></div>' +
                '<div class="feat">' + (l.covered ? '<span>' + icon('roof', 14) + 'Covered</span>' : '<span>Open air</span>') + (l.ev ? '<span>' + icon('bolt', 14) + 'EV charging</span>' : '') + '<span>' + icon('access', 14) + 'Accessible bays</span></div>' +
                '<span class="go">View slots ' + icon('arrow', 16) + '</span></a></li>';
            }).join('');
          }
          root.querySelector('#pins').innerHTML = PS.lots().map((l) => {
            const st = PS.stats(l.id), a = availability(st), hide = !list.some((x) => x.l.id === l.id);
            return '<a class="pin pin-' + a.cls + (hide ? ' dim' : '') + '" href="#/lot/' + l.id + '" style="left:' + l.mx + '%;top:' + l.my + '%"><b>' + st.free + '</b><span aria-hidden="true">' + esc(({ mall: 'Mall', campus: 'Campus' })[l.id] || l.name.split(' ')[0]) + '</span><em class="pin-tip"><strong>' + esc(l.name) + '</strong>' + PS.money(l.rate) + '/hr &middot; ' + st.free + ' free</em></a>';
          }).join('');
        }
        drawRecent(); draw();
        return PS.subscribe(draw);
      }
    };
  };

  /* =============================== LOT MAP =============================== */
  S.lot = function (ctx) {
    const lot = PS.lot(ctx.params[0]);
    if (!lot) return notFound('That parking lot does not exist.');
    let selected = null;
    const html =
      '<div class="page"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/find">Find parking</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(lot.name) + '</span></nav>' +
      '<header class="page-head"><div><h1 id="page-h1" tabindex="-1">' + esc(lot.name) + '</h1><p class="sub">' + icon('pin', 14) + ' ' + esc(lot.area) + ' &middot; ' + PS.money(lot.rate) + ' per hour &middot; ' + (lot.covered ? 'Covered' : 'Open air') + '</p></div><div class="stepper" aria-label="Booking progress"><ol><li class="on" aria-current="step"><b>1</b> Pick a slot</li><li><b>2</b> Details and pay</li><li><b>3</b> Your ticket</li></ol></div></header>' +
      '<div class="lot-stats" id="lot-stats"></div>' +
      '<div class="legend" aria-label="Legend"><span><i class="sw sw-free"></i>Free</span><span><i class="sw sw-taken">' + icon('car', 12) + '</i>Taken</span><span><i class="sw sw-reserved">' + icon('clock', 12) + '</i>Reserved</span><span><i class="sw sw-blocked">' + icon('x', 12) + '</i>Closed</span><span><i class="sw sw-free">' + icon('bolt', 12) + '</i>EV charging</span><span><i class="sw sw-free">' + icon('access', 12) + '</i>Accessible</span></div>' +
      '<div class="lot-floor"><p class="road">Entrance &#8594;</p><div class="slot-grid" id="grid" style="--cols:' + lot.cols + '" role="group" aria-label="Parking slots"></div></div>' +
      '<div class="action-bar" id="action"><div id="sel-text" aria-live="polite"></div><a class="btn btn-primary" id="go" href="#" aria-disabled="true">Continue ' + icon('arrow', 16) + '</a></div></div>';
    return {
      title: lot.name, html: html,
      mount: function (root) {
        const grid = root.querySelector('#grid');
        const typeName = { ev: 'EV charging', access: 'accessible' };
        function viewOf(s) { return PS.slotView(lot.id, s); }
        function drawStats() {
          const st = PS.stats(lot.id), a = availability(st);
          root.querySelector('#lot-stats').innerHTML = '<div class="stat"><b>' + st.free + '</b><span>free now</span></div><div class="stat"><b>' + (st.taken + st.reserved) + '</b><span>occupied</span></div><div class="stat"><b>' + st.blocked + '</b><span>closed</span></div><div class="stat"><span class="tag tag-' + a.cls + '">' + icon(a.ic, 14) + a.label + '</span></div>';
        }
        function drawGrid() {
          const focusId = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : null;
          grid.innerHTML = PS.slots(lot.id).map((s) => {
            const v = viewOf(s), sel = selected === s.id && v === 'free';
            const ic = sel ? 'check' : v === 'taken' ? 'car' : v === 'reserved' ? 'clock' : v === 'blocked' ? 'x' : '';
            const vname = sel ? 'selected' : v;
            return '<button type="button" class="slot slot-' + (sel ? 'sel' : v) + '" data-id="' + s.id + '"' + (v !== 'free' ? ' disabled' : '') + ' aria-pressed="' + sel + '" aria-label="Slot ' + s.id + ', ' + vname + (typeName[s.type] ? ', ' + typeName[s.type] : '') + '">' +
              '<span class="slot-id">' + s.id + '</span><span class="slot-ic">' + (ic ? icon(ic, 18) : '') + '</span>' + (s.type !== 'std' ? '<span class="slot-tag" aria-hidden="true">' + icon(s.type === 'ev' ? 'bolt' : 'access', 12) + '</span>' : '') + '</button>';
          }).join('');
          if (focusId) { const f = grid.querySelector('[data-id="' + focusId + '"]:not([disabled])'); if (f) f.focus(); }
        }
        function drawAction() {
          const go = root.querySelector('#go'), t = root.querySelector('#sel-text'), bar = root.querySelector('#action');
          if (!selected) { t.innerHTML = '<span class="muted">' + icon('info', 16) + ' Tap a green slot to select it.</span>'; go.setAttribute('aria-disabled', 'true'); go.removeAttribute('href'); go.classList.add('disabled'); bar.classList.remove('has-sel'); return; }
          const s = PS.slots(lot.id).find((x) => x.id === selected);
          t.innerHTML = '<b>Slot ' + selected + '</b>' + (typeName[s.type] ? ' (' + typeName[s.type] + ')' : '') + ' &middot; ' + PS.money(lot.rate) + '/hr';
          go.setAttribute('aria-disabled', 'false'); go.href = '#/book/' + lot.id + '/' + selected; go.classList.remove('disabled'); bar.classList.add('has-sel');
        }
        grid.addEventListener('click', (e) => {
          const b = e.target.closest('.slot'); if (!b || b.disabled) return;
          selected = selected === b.dataset.id ? null : b.dataset.id; drawGrid(); drawAction();
          const f = grid.querySelector('[data-id="' + b.dataset.id + '"]'); if (f) f.focus();
        });
        root.querySelector('#go').addEventListener('click', (e) => { if (!selected) { e.preventDefault(); PS.toast('Select a slot first.', { type: 'info' }); } });
        drawStats(); drawGrid(); drawAction();
        return PS.subscribe(function () {
          if (selected) { const s = PS.slots(lot.id).find((x) => x.id === selected); if (!s || viewOf(s) !== 'free') { PS.toast('Slot ' + selected + ' was just taken. Please pick another.', { type: 'error' }); selected = null; } }
          drawStats(); drawGrid(); drawAction();
        });
      }
    };
  };

  function notFound(msg) {
    return { title: 'Not found', html: '<div class="page"><div class="empty big">' + icon('alert', 30) + '<h1 id="page-h1" tabindex="-1">We could not find that page</h1><p>' + esc(msg) + '</p><a class="btn btn-primary" href="#/find">Back to parking lots</a></div></div>' };
  }
  PS.notFound = notFound;

  /* =============================== BOOK =============================== */
  S.book = function (ctx) {
    const lot = PS.lot(ctx.params[0]), slot = lot && PS.slots(lot.id).find((s) => s.id === ctx.params[1]);
    if (!lot || !slot) return notFound('That slot does not exist any more.');
    if (PS.slotView(lot.id, slot) !== 'free') return { title: 'Slot unavailable', html: '<div class="page"><div class="empty big">' + icon('clock', 30) + '<h1 id="page-h1" tabindex="-1">Slot ' + esc(slot.id) + ' is no longer free</h1><p>Someone got there first. Pick another slot in ' + esc(lot.name) + '.</p><a class="btn btn-primary" href="#/lot/' + lot.id + '">Choose another slot</a></div></div>' };
    const u = ctx.user;
    const start0 = Math.ceil((Date.now() + 5 * 60e3) / (15 * 60e3)) * 15 * 60e3;
    const v = { date: PS.dateInput(start0), time: PS.timeInput(start0), hours: 2, plate: u.plate || '', save: !u.plate, pay: 'card', card: '', exp: '', cvc: '', phone: '' };
    const touched = {};
    const labels = { date: 'Date', time: 'Arrival time', plate: 'Number plate', card: 'Card number', exp: 'Expiry date', cvc: 'Security code', phone: 'Wallet phone number', conflict: 'Time' };
    const html =
      '<div class="page"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/find">Find parking</a><span aria-hidden="true">/</span><a href="#/lot/' + lot.id + '">' + esc(lot.name) + '</a><span aria-hidden="true">/</span><span aria-current="page">Book slot ' + esc(slot.id) + '</span></nav>' +
      '<header class="page-head"><div><h1 id="page-h1" tabindex="-1">Details and payment</h1><p class="sub">Slot ' + esc(slot.id) + ' at ' + esc(lot.name) + '</p></div><div class="stepper" aria-label="Booking progress"><ol><li class="done"><b>' + icon('check', 12) + '</b> Pick a slot</li><li class="on" aria-current="step"><b>2</b> Details and pay</li><li><b>3</b> Your ticket</li></ol></div></header>' +
      '<form id="bform" class="book-grid" novalidate><div class="book-main">' +
      '<fieldset class="card"><legend><span class="lg-n">1</span> When will you park?</legend><div class="row2">' +
      PS.field({ id: 'date', label: 'Date', type: 'date', value: v.date, min: PS.dateInput(Date.now()) }) + PS.field({ id: 'time', label: 'Arrival time', type: 'time', value: v.time }) + '</div>' +
      '<div class="field"><span class="lbl" id="dur-l">How long?</span><div class="dur"><button type="button" class="btn btn-ghost btn-sq" id="hminus" aria-label="One hour less">' + icon('minus', 18) + '</button><output id="hrs" aria-live="polite" aria-labelledby="dur-l"></output><button type="button" class="btn btn-ghost btn-sq" id="hplus" aria-label="One hour more">' + icon('plus', 18) + '</button>' +
      '<div class="chips" role="group" aria-label="Quick durations">' + [1, 2, 4, 8].map((h) => '<button type="button" class="chip chip-sm" data-h="' + h + '">' + h + ' hr' + (h > 1 ? 's' : '') + '</button>').join('') + '</div></div><p class="hint">Between 1 and ' + PS.MAX_HOURS + ' hours.</p></div>' +
      '<p class="field-error block" id="conflict-err" aria-live="polite"></p></fieldset>' +
      '<fieldset class="card"><legend><span class="lg-n">2</span> Your vehicle</legend>' +
      PS.field({ id: 'plate', label: 'Number plate', value: v.plate, placeholder: 'LEB-2045', autocomplete: 'off', maxlength: 8, hint: 'Letters, a dash, then numbers. Example: LEB-2045' }) +
      '<label class="check"><input type="checkbox" id="saveplate"' + (v.save ? ' checked' : '') + '> Remember this plate for next time</label></fieldset>' +
      '<fieldset class="card"><legend><span class="lg-n">3</span> How will you pay?</legend><div class="pay-opts" role="radiogroup" aria-label="Payment method">' +
      [['card', 'card', 'Card'], ['wallet', 'phone', 'Mobile wallet'], ['lot', 'cash', 'Pay at the lot']].map((o) => '<label class="pay-opt"><input type="radio" name="pay" value="' + o[0] + '"' + (o[0] === 'card' ? ' checked' : '') + '><span>' + icon(o[1], 20) + o[2] + '</span></label>').join('') + '</div>' +
      '<div id="pay-card"><div class="demo-tip">' + icon('info', 16) + ' Demo only, no real charge. Test card: <button type="button" class="link-btn" id="fillcard">4242 4242 4242 4242</button></div>' +
      PS.field({ id: 'card', label: 'Card number', icon: 'card', inputmode: 'numeric', autocomplete: 'off', placeholder: '1234 5678 9012 3456', maxlength: 19 }) +
      '<div class="row2">' + PS.field({ id: 'exp', label: 'Expiry (MM/YY)', inputmode: 'numeric', placeholder: 'MM/YY', maxlength: 5, autocomplete: 'off' }) + PS.field({ id: 'cvc', label: 'Security code', inputmode: 'numeric', placeholder: '123', maxlength: 3, autocomplete: 'off' }) + '</div></div>' +
      '<div id="pay-wallet" hidden>' + PS.field({ id: 'phone', label: 'Wallet phone number', icon: 'phone', inputmode: 'tel', placeholder: '03XX-XXXXXXX', maxlength: 12, hint: 'We will send a payment request to this number.' }) + '</div>' +
      '<div id="pay-lot" hidden><p class="note">' + icon('info', 16) + ' Pay at the exit kiosk. Your slot is held for 15 minutes after the arrival time.</p></div></fieldset></div>' +
      '<aside class="summary" aria-label="Price summary"><h2>Summary</h2><dl id="sum"></dl><div class="total"><span>Total</span><b id="total">Rs 0</b></div>' +
      '<button class="btn btn-primary btn-block btn-lg" type="submit" id="pay">Review and pay</button><div id="missing" class="missing" aria-live="polite"></div></aside></form></div>';
    return {
      title: 'Book slot ' + slot.id, html: html,
      mount: function (root) {
        const form = root.querySelector('#bform');
        const $ = (id) => root.querySelector('#' + id);
        function read() {
          v.date = $('date').value; v.time = $('time').value; v.plate = $('plate').value;
          v.pay = form.pay.value; v.card = $('card').value; v.exp = $('exp').value; v.cvc = $('cvc').value; v.phone = $('phone').value;
        }
        function errors() {
          const e = {};
          const start = PS.parseStart(v.date, v.time);
          if (!v.date) e.date = 'Choose a date.';
          else if (isNaN(start)) e.date = 'That date is not valid.';
          if (!v.time) e.time = 'Choose an arrival time.';
          else if (!isNaN(start) && start < Date.now() - 5 * 60e3) e.time = 'That time has already passed. Choose a later time.';
          else if (!isNaN(start) && start > Date.now() + 14 * 864e5) e.date = 'You can book up to 14 days ahead.';
          const pe = PS.validators.plate(v.plate); if (pe) e.plate = pe;
          if (v.pay === 'card') {
            const digits = v.card.replace(/\s/g, '');
            if (!digits) e.card = 'Enter your card number.'; else if (!/^\d{16}$/.test(digits)) e.card = 'A card number has 16 digits.'; else if (!PS.validators.luhn(digits)) e.card = 'That card number does not look right. Check for a typo.';
            const m = v.exp.match(/^(\d{2})\/(\d{2})$/);
            if (!v.exp) e.exp = 'Enter the expiry date.'; else if (!m || +m[1] < 1 || +m[1] > 12) e.exp = 'Use the format MM/YY, for example 08/28.';
            else { const now = new Date(); if (2000 + +m[2] < now.getFullYear() || (2000 + +m[2] === now.getFullYear() && +m[1] < now.getMonth() + 1)) e.exp = 'This card has expired.'; }
            if (!v.cvc) e.cvc = 'Enter the 3-digit code.'; else if (!/^\d{3}$/.test(v.cvc)) e.cvc = 'The code has exactly 3 digits.';
          } else if (v.pay === 'wallet') {
            if (!v.phone) e.phone = 'Enter your wallet phone number.'; else if (!/^03\d{2}-?\d{7}$/.test(v.phone)) e.phone = 'Use a mobile number like 0300-1234567.';
          }
          if (!e.date && !e.time && !isNaN(start)) {
            const c = PS.conflict(lot.id, slot.id, start, start + v.hours * PS.HOUR);
            if (c) e.conflict = 'Slot ' + slot.id + ' is already booked from ' + PS.fmtTime(c.start) + ' to ' + PS.fmtTime(c.end) + '. Choose another time or another slot.';
          }
          return e;
        }
        function render(showAll) {
          read();
          const e = errors();
          Object.keys(labels).forEach((id) => { if (id === 'conflict') return; PS.setError(root, id, touched[id] || showAll ? e[id] || '' : ''); });
          $('conflict-err').innerHTML = e.conflict ? icon('alert', 15) + '<span>' + esc(e.conflict) + '</span>' : '';
          $('hrs').textContent = v.hours + (v.hours === 1 ? ' hour' : ' hours');
          $('hminus').disabled = v.hours <= 1; $('hplus').disabled = v.hours >= PS.MAX_HOURS;
          root.querySelectorAll('[data-h]').forEach((b) => b.classList.toggle('on', +b.dataset.h === v.hours));
          $('pay-card').hidden = v.pay !== 'card'; $('pay-wallet').hidden = v.pay !== 'wallet'; $('pay-lot').hidden = v.pay !== 'lot';
          const start = PS.parseStart(v.date, v.time), ok = !isNaN(start);
          const p = PS.priceFor(lot, ok ? start : Date.now(), v.hours);
          $('sum').innerHTML = '<div><dt>Lot</dt><dd>' + esc(lot.name) + '</dd></div><div><dt>Slot</dt><dd>' + esc(slot.id) + (slot.type === 'ev' ? ' (EV)' : slot.type === 'access' ? ' (accessible)' : '') + '</dd></div>' +
            '<div><dt>When</dt><dd>' + (ok ? PS.fmtDay(start) + ', ' + PS.fmtTime(start) + ' to ' + PS.fmtTime(start + v.hours * PS.HOUR) : 'Choose a date and time') + '</dd></div>' +
            '<div><dt>' + PS.money(lot.rate) + ' x ' + v.hours + ' hr</dt><dd>' + PS.money(p.base) + '</dd></div>' + (p.peak ? '<div class="peak"><dt>Peak hours x1.25</dt><dd>+' + PS.money(p.total - p.base) + '</dd></div>' : '');
          $('total').textContent = PS.money(p.total);
          const keys = Object.keys(e);
          $('pay').disabled = keys.length > 0;
          $('missing').innerHTML = keys.length ? '<p>To continue, fix:</p><ul>' + keys.map((k) => '<li><button type="button" class="link-btn" data-focus="' + (k === 'conflict' ? 'time' : k) + '">' + labels[k] + '</button></li>').join('') + '</ul>' : '<p class="ready">' + icon('check', 16) + ' All set. You can review and pay.</p>';
          $('missing').querySelectorAll('[data-focus]').forEach((b) => b.addEventListener('click', () => { const t = $(b.dataset.focus); touched[b.dataset.focus] = true; render(); t.focus(); }));
          return e;
        }
        form.addEventListener('input', (ev) => {
          const t = ev.target;
          if (t.id === 'plate') t.value = PS.maskPlate(t.value);
          if (t.id === 'card') t.value = t.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
          if (t.id === 'exp') { let d = t.value.replace(/\D/g, '').slice(0, 4); t.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; }
          if (t.id === 'cvc') t.value = t.value.replace(/\D/g, '').slice(0, 3);
          if (t.id === 'phone') t.value = t.value.replace(/[^\d-]/g, '');
          if (t.id) touched[t.id] = touched[t.id] || t.id === 'date' || t.id === 'time';
          render();
        });
        form.addEventListener('focusout', (ev) => { if (ev.target.id) { touched[ev.target.id] = true; render(); } });
        form.addEventListener('change', () => render());
        $('hminus').addEventListener('click', () => { v.hours = Math.max(1, v.hours - 1); render(); });
        $('hplus').addEventListener('click', () => { v.hours = Math.min(PS.MAX_HOURS, v.hours + 1); render(); });
        root.querySelectorAll('[data-h]').forEach((b) => b.addEventListener('click', () => { v.hours = +b.dataset.h; render(); }));
        $('fillcard').addEventListener('click', () => { $('card').value = '4242 4242 4242 4242'; $('exp').value = '12/29'; $('cvc').value = '123'; ['card', 'exp', 'cvc'].forEach((i) => (touched[i] = true)); render(); $('pay').focus(); });
        form.addEventListener('submit', function (ev) {
          ev.preventDefault(); read();
          const e = render(true);
          const first = Object.keys(e)[0];
          if (first) { PS.toast('Please fix the highlighted fields.', { type: 'error' }); const t = $(first === 'conflict' ? 'time' : first); if (t) t.focus(); return; }
          const start = PS.parseStart(v.date, v.time), p = PS.priceFor(lot, start, v.hours);
          const payName = { card: 'Card ending ' + v.card.replace(/\s/g, '').slice(-4), wallet: 'Mobile wallet ' + v.phone, lot: 'Pay at the lot' }[v.pay];
          PS.modal({
            title: 'Confirm your booking',
            body: '<dl class="confirm"><div><dt>Slot</dt><dd>' + esc(slot.id) + ' at ' + esc(lot.name) + '</dd></div><div><dt>When</dt><dd>' + PS.fmtDay(start) + ', ' + PS.fmtTime(start) + ' to ' + PS.fmtTime(start + v.hours * PS.HOUR) + '</dd></div><div><dt>Vehicle</dt><dd>' + esc(v.plate) + '</dd></div><div><dt>Payment</dt><dd>' + esc(payName) + '</dd></div><div class="tot"><dt>Total</dt><dd>' + PS.money(p.total) + '</dd></div></dl><p class="hint">You can extend or cancel later from My bookings.</p>',
            confirmLabel: v.pay === 'lot' ? 'Confirm booking' : 'Pay ' + PS.money(p.total), cancelLabel: 'Go back and edit',
            onConfirm: function (dlg, btn) {
              btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Processing...';
              setTimeout(function () {
                const r = PS.createBooking({ userId: u.id, lotId: lot.id, slotId: slot.id, plate: v.plate, start: start, hours: v.hours, pay: v.pay });
                PS.closeOverlay();
                if (!r.ok) { PS.toast(r.error, { type: 'error', duration: 7000 }); render(true); return; }
                if ($('saveplate').checked) PS.savePlate(v.plate);
                location.hash = '#/tickets?new=' + r.booking.id;
              }, 900);
              return false;
            }
          });
        });
        render();
        let warned = false;
        return PS.subscribe(function () {
          const live = PS.slots(lot.id).find((s) => s.id === slot.id);
          if (!warned && (!live || live.status === 'taken')) {
            warned = true;
            PS.toast('Slot ' + slot.id + ' was just taken. Choose another slot.', { type: 'error', duration: 9000, action: { label: 'Pick another', run: function () { location.hash = '#/lot/' + lot.id; } } });
          }
          render();
        });
      }
    };
  };

  /* =============================== TICKETS =============================== */
  S.tickets = function (ctx) {
    const u = ctx.user, newId = ctx.query.new;
    let tab = ctx.query.tab === 'history' ? 'history' : 'current';
    const html = '<div class="page"><header class="page-head"><div><h1 id="page-h1" tabindex="-1">My bookings</h1><p class="sub">Your tickets, extensions and history.</p></div><a class="btn btn-primary" href="#/find">' + icon('plus', 16) + ' New booking</a></header>' +
      '<div id="banner"></div><div class="tabs" role="tablist" aria-label="Booking lists"><button type="button" role="tab" id="t-current" data-tab="current">Current and upcoming</button><button type="button" role="tab" id="t-history" data-tab="history">History</button></div>' +
      '<div id="tk" role="tabpanel"></div></div>';
    return {
      title: 'My bookings', html: html,
      mount: function (root) {
        const tk = root.querySelector('#tk');
        if (newId) {
          const b = PS.bookings().find((x) => x.id === newId);
          if (b) { root.querySelector('#banner').innerHTML = '<div class="banner ok" role="status">' + icon('check', 22) + '<div><b>Booking confirmed.</b> Show the code below at the gate. Ticket ' + esc(b.id) + '.</div></div>'; }
        }
        function mine() { return PS.bookings().filter((b) => b.userId === u.id).sort((a, b) => b.start - a.start); }
        function card(b) {
          const lot = PS.lot(b.lotId), ph = PS.phase(b), live = ph === 'active' || ph === 'upcoming';
          const left = ph === 'active' ? Math.max(0, Math.round((b.end - Date.now()) / 60000)) : 0;
          return '<article class="ticket' + (b.id === newId ? ' fresh' : '') + (live ? '' : ' past') + '" id="' + b.id + '"><div class="tk-main"><div class="tk-head"><h2>' + esc(lot.name) + '</h2>' + PS.statusPill(ph) + '</div>' +
            '<dl class="tk-grid"><div><dt>Slot</dt><dd>' + esc(b.slotId) + '</dd></div><div><dt>When</dt><dd>' + PS.fmtDay(b.start) + ', ' + PS.fmtTime(b.start) + ' to ' + PS.fmtTime(b.end) + '</dd></div><div><dt>Vehicle</dt><dd>' + esc(b.plate) + '</dd></div><div><dt>Paid</dt><dd>' + PS.money(b.total) + '</dd></div></dl>' +
            (ph === 'active' ? '<p class="remain">' + icon('clock', 16) + ' ' + Math.floor(left / 60) + ' h ' + (left % 60) + ' min left</p>' : '') +
            (live ? '<div class="tk-actions"><button type="button" class="btn btn-ghost" data-ext="' + b.id + '">' + icon('plus', 16) + ' Extend</button><button type="button" class="btn btn-ghost btn-danger-ghost" data-cancel="' + b.id + '">' + icon('x', 16) + ' Cancel</button></div>' : '') + '</div>' +
            '<div class="tk-code">' + (live ? PS.qr(b.id) : '<div class="qr-off">' + icon('ticket', 30) + '</div>') + '<span class="tk-id">' + esc(b.id) + '</span></div></article>';
        }
        function draw() {
          root.querySelectorAll('[data-tab]').forEach((t) => { const on = t.dataset.tab === tab; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.setAttribute('tabindex', on ? '0' : '-1'); });
          tk.setAttribute('aria-labelledby', 't-' + tab);
          const all = mine();
          const list = all.filter((b) => { const ph = PS.phase(b); return tab === 'current' ? ph === 'active' || ph === 'upcoming' : ph === 'completed' || ph === 'cancelled'; });
          if (tab === 'current') list.sort((a, b) => a.start - b.start);
          tk.innerHTML = list.length ? list.map(card).join('') : '<div class="empty">' + icon('ticket', 30) + '<h2>' + (tab === 'current' ? 'No upcoming bookings' : 'No past bookings yet') + '</h2><p>' + (tab === 'current' ? 'Find a lot and reserve a slot. It only takes three steps.' : 'Finished and cancelled bookings will appear here.') + '</p>' + (tab === 'current' ? '<a class="btn btn-primary" href="#/find">Find parking</a>' : '') + '</div>';
          tk.querySelectorAll('[data-ext]').forEach((b) => b.addEventListener('click', () => extend(b.dataset.ext)));
          tk.querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', () => cancel(b.dataset.cancel)));
        }
        root.querySelectorAll('[data-tab]').forEach((t) => t.addEventListener('click', () => { tab = t.dataset.tab; draw(); }));
        root.querySelector('.tabs').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { tab = tab === 'current' ? 'history' : 'current'; draw(); root.querySelector('#t-' + tab).focus(); } });
        function cancel(id) {
          const b = PS.bookings().find((x) => x.id === id), lot = PS.lot(b.lotId);
          PS.modal({
            title: 'Cancel this booking?', danger: true, confirmLabel: 'Yes, cancel booking', cancelLabel: 'Keep booking',
            body: '<p>Slot <b>' + esc(b.slotId) + '</b> at ' + esc(lot.name) + ', ' + PS.fmtDay(b.start) + ' ' + PS.fmtTime(b.start) + ' to ' + PS.fmtTime(b.end) + '.</p><p class="hint">You will get a full refund of ' + PS.money(b.total) + '. You can undo this for a few seconds afterwards.</p>',
            onConfirm: function () {
              PS.cancelBooking(id); draw();
              PS.toast('Booking ' + id + ' was cancelled.', { type: 'success', duration: 8000, action: { label: 'Undo', run: function () { const r = PS.restoreBooking(id); if (r.ok) { draw(); PS.toast('Booking restored.', { type: 'success' }); } else PS.toast(r.error, { type: 'error' }); } } });
            }
          });
        }
        function extend(id) {
          const b = PS.bookings().find((x) => x.id === id); let pick = null;
          const opts = [1, 2, 4].map((h) => ({ h: h, q: PS.extendQuote(b, h) }));
          PS.modal({
            title: 'Extend your stay', confirmLabel: 'Extend', cancelLabel: 'Not now',
            body: '<p>Now ends at <b>' + PS.fmtTime(b.end) + '</b>. How much longer?</p><div class="ext-opts" role="radiogroup" aria-label="Extra time">' +
              opts.map((o) => '<label class="ext-opt' + (o.q.ok ? '' : ' off') + '"><input type="radio" name="ext" value="' + o.h + '"' + (o.q.ok ? '' : ' disabled') + '><span><b>+' + o.h + ' hr</b>' + (o.q.ok ? '<small>until ' + PS.fmtTime(o.q.newEnd) + ' &middot; ' + PS.money(o.q.extra) + '</small>' : '<small>' + esc(o.q.error) + '</small>') + '</span></label>').join('') + '</div><p class="field-error block" id="ext-err" aria-live="polite"></p>',
            mount: function (d) { d.querySelectorAll('input[name=ext]').forEach((i) => i.addEventListener('change', () => { pick = +i.value; d.querySelector('#ext-err').innerHTML = ''; })); const f = d.querySelector('input:not([disabled])'); if (f) f.focus(); },
            onConfirm: function (d) {
              if (!pick) { d.querySelector('#ext-err').innerHTML = icon('alert', 15) + '<span>Choose how much time to add.</span>'; return false; }
              const r = PS.extendBooking(id, pick);
              if (!r.ok) { d.querySelector('#ext-err').innerHTML = icon('alert', 15) + '<span>' + esc(r.error) + '</span>'; return false; }
              draw(); PS.toast('Extended by ' + pick + ' hr. Extra charge ' + PS.money(r.extra) + '.', { type: 'success' });
            }
          });
        }
        draw();
        if (newId) { const el = root.querySelector('#' + CSS.escape(newId)); if (el) el.scrollIntoView({ block: 'nearest' }); }
        const iv = setInterval(draw, 60000);
        const un = PS.subscribe(function () {});
        return function () { clearInterval(iv); un(); };
      }
    };
  };
})();
