/* Operator screens: dashboard, bookings, lots and rates. */
(function () {
  'use strict';
  const PS = window.PS, esc = PS.esc, icon = PS.icon;
  const S = (PS.screens = PS.screens || {});

  function ring(pct) {
    const r = 52, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    const cls = pct >= 90 ? 'bad' : pct >= 70 ? 'warn' : 'ok';
    return '<svg class="ring ring-' + cls + '" viewBox="0 0 120 120" role="img" aria-label="Overall occupancy ' + pct + ' percent"><circle cx="60" cy="60" r="' + r + '" class="ring-bg"/><circle cx="60" cy="60" r="' + r + '" class="ring-fg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" class="ring-n">' + pct + '%</text><text x="60" y="76" text-anchor="middle" class="ring-l">occupied</text></svg>';
  }

  /* =============================== DASHBOARD =============================== */
  S.admin = function () {
    const html = '<div class="page"><header class="page-head"><div><h1 id="page-h1" tabindex="-1">Operations dashboard</h1><p class="sub"><span class="live-dot" aria-hidden="true"></span> Live view of all lots. Updated <span id="upd">just now</span></p></div></header>' +
      '<div class="kpis" id="kpis"></div><div class="dash-grid"><section class="card"><h2>Occupancy by lot</h2><div id="bars"></div></section><section class="card"><h2>Alerts</h2><ul class="alerts" id="alerts"></ul></section></div>' +
      '<section class="card"><div class="card-head"><h2>Latest bookings</h2><a class="link" href="#/admin/bookings">See all ' + icon('arrow', 14) + '</a></div><div id="recent"></div></section></div>';
    return {
      title: 'Dashboard', html: html,
      mount: function (root) {
        let last = Date.now(), firstPaint = true;
        function draw() {
          const t = PS.totals(), now = Date.now(), dayStart = new Date().setHours(0, 0, 0, 0);
          const books = PS.bookings().filter((b) => b.status !== 'cancelled');
          const todayRev = books.filter((b) => b.created >= dayStart || (b.start >= dayStart && b.start < dayStart + 864e5)).reduce((s, b) => s + b.total, 0);
          const active = books.filter((b) => PS.phase(b) === 'active').length, upcoming = books.filter((b) => PS.phase(b) === 'upcoming').length;
          root.querySelector('#kpis').innerHTML =
            '<div class="kpi kpi-ring">' + ring(t.occupancy) + '</div>' +
            '<div class="kpi"><span>' + icon('car', 18) + ' Free slots</span><b>' + t.free + '</b><small>of ' + t.usable + ' usable</small></div>' +
            '<div class="kpi"><span>' + icon('ticket', 18) + ' Bookings now</span><b>' + active + '</b><small>' + upcoming + ' upcoming</small></div>' +
            '<div class="kpi"><span>' + icon('cash', 18) + ' Revenue today</span><b>' + PS.money(todayRev) + '</b><small>' + PS.money(books.reduce((s, b) => s + b.total, 0)) + ' all time</small></div>';
          root.querySelector('#bars').innerHTML = PS.lots().map((l) => {
            const st = PS.stats(l.id), cls = st.occupancy >= 90 ? 'bad' : st.occupancy >= 70 ? 'warn' : 'ok';
            return '<div class="hbar"><div class="hbar-top"><span>' + esc(l.name) + '</span><b>' + st.occupancy + '% <small>(' + st.free + ' free)</small></b></div><div class="bar" role="img" aria-label="' + esc(l.name) + ' ' + st.occupancy + ' percent occupied"><i class="bar-' + cls + '" style="width:' + st.occupancy + '%"></i></div></div>';
          }).join('');
          const al = [];
          PS.lots().forEach((l) => {
            const st = PS.stats(l.id);
            if (st.free === 0) al.push(['bad', 'x', l.name + ' is full.']);
            else if (st.occupancy >= 90) al.push(['warn', 'alert', l.name + ' is ' + st.occupancy + '% occupied (' + st.free + ' left).']);
            if (st.blocked > 0) al.push(['info', 'info', st.blocked + ' slot' + (st.blocked > 1 ? 's' : '') + ' closed at ' + l.name + '.']);
          });
          root.querySelector('#alerts').innerHTML = al.length ? al.map((a) => '<li class="alert alert-' + a[0] + '">' + icon(a[1], 18) + '<span>' + esc(a[2]) + '</span></li>').join('') : '<li class="alert alert-ok">' + icon('check', 18) + '<span>All lots are running normally.</span></li>';
          const rec = PS.bookings().slice().sort((a, b) => b.created - a.created).slice(0, 5);
          root.querySelector('#recent').innerHTML = '<ul class="mini-list">' + rec.map((b) => '<li><div><b>' + esc(b.id) + '</b> &middot; ' + esc(PS.user(b.userId).name) + '<br><small>' + esc(PS.lot(b.lotId).name) + ', slot ' + esc(b.slotId) + '</small></div><div class="right">' + PS.statusPill(PS.phase(b)) + '<br><small>' + PS.money(b.total) + '</small></div></li>').join('') + '</ul>';
          last = Date.now(); root.querySelector('#upd').textContent = 'just now';
          if (firstPaint) { firstPaint = false; root.querySelectorAll('.kpi b').forEach((b) => PS.countUp(b)); }
        }
        draw();
        const iv = setInterval(function () { const s = Math.round((Date.now() - last) / 1000); const el = root.querySelector('#upd'); if (el) el.textContent = s + ' s ago'; }, 1000);
        const un = PS.subscribe(draw);
        return function () { clearInterval(iv); un(); };
      }
    };
  };

  /* =============================== BOOKINGS TABLE =============================== */
  const bs = { q: '', status: 'all', sort: 'start', dir: -1 };
  S.adminBookings = function () {
    const html = '<div class="page"><header class="page-head"><div><h1 id="page-h1" tabindex="-1">All bookings</h1><p class="sub" id="bcount" aria-live="polite"></p></div></header>' +
      '<div class="toolbar"><div class="search"><span class="in-ic">' + icon('search', 18) + '</span><label class="sr" for="bq">Search bookings</label><input id="bq" class="input has-ic" type="search" placeholder="Search ID, driver, plate or lot"></div>' +
      '<div class="sort"><label for="bst">Status</label><select id="bst" class="input"><option value="all">All</option><option value="active">Active now</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></div></div>' +
      '<div class="table-wrap"><table class="table"><caption class="sr">Bookings, sortable by column</caption><thead><tr></tr></thead><tbody id="rows"></tbody></table></div></div>';
    const cols = [['id', 'Booking'], ['user', 'Driver'], ['lot', 'Lot and slot'], ['start', 'When'], ['total', 'Amount'], ['phase', 'Status']];
    return {
      title: 'Bookings', html: html,
      mount: function (root) {
        const q = root.querySelector('#bq'), st = root.querySelector('#bst');
        q.value = bs.q; st.value = bs.status;
        function val(b, k) { return k === 'user' ? PS.user(b.userId).name : k === 'lot' ? PS.lot(b.lotId).name + b.slotId : k === 'phase' ? PS.phase(b) : b[k]; }
        function draw() {
          const t = bs.q.trim().toLowerCase();
          let list = PS.bookings().filter((b) => (bs.status === 'all' || PS.phase(b) === bs.status) && (!t || (b.id + ' ' + PS.user(b.userId).name + ' ' + b.plate + ' ' + PS.lot(b.lotId).name).toLowerCase().includes(t)));
          list.sort((a, b) => { const x = val(a, bs.sort), y = val(b, bs.sort); return (x > y ? 1 : x < y ? -1 : 0) * bs.dir; });
          root.querySelector('#bcount').textContent = list.length + ' booking' + (list.length === 1 ? '' : 's') + ' shown';
          root.querySelector('thead tr').innerHTML = cols.map((c) => '<th scope="col" aria-sort="' + (bs.sort === c[0] ? (bs.dir > 0 ? 'ascending' : 'descending') : 'none') + '"><button type="button" class="th-btn" data-s="' + c[0] + '">' + c[1] + (bs.sort === c[0] ? '<span aria-hidden="true">' + (bs.dir > 0 ? ' &#9650;' : ' &#9660;') + '</span>' : '') + '</button></th>').join('') + '<th scope="col"><span class="sr">Actions</span></th>';
          root.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { if (bs.sort === b.dataset.s) bs.dir *= -1; else { bs.sort = b.dataset.s; bs.dir = 1; } draw(); const n = root.querySelector('[data-s="' + b.dataset.s + '"]'); if (n) n.focus(); }));
          root.querySelector('#rows').innerHTML = list.length ? list.map((b) => {
            const ph = PS.phase(b), live = ph === 'active' || ph === 'upcoming';
            return '<tr><td data-l="Booking"><b>' + esc(b.id) + '</b></td><td data-l="Driver">' + esc(PS.user(b.userId).name) + '<br><small>' + esc(b.plate) + '</small></td><td data-l="Lot and slot">' + esc(PS.lot(b.lotId).name) + '<br><small>Slot ' + esc(b.slotId) + '</small></td><td data-l="When">' + PS.fmtDay(b.start) + '<br><small>' + PS.fmtTime(b.start) + ' to ' + PS.fmtTime(b.end) + '</small></td><td data-l="Amount">' + PS.money(b.total) + '</td><td data-l="Status">' + PS.statusPill(ph) + '</td><td>' + (live ? '<button type="button" class="btn btn-ghost btn-sm" data-c="' + b.id + '">Cancel</button>' : '') + '</td></tr>';
          }).join('') : '<tr><td colspan="7"><div class="empty">' + icon('search', 28) + '<h2>No bookings match</h2><p>Try a different search or status.</p></div></td></tr>';
          root.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
            const id = b.dataset.c, bk = PS.bookings().find((x) => x.id === id);
            PS.modal({ title: 'Cancel booking ' + id + '?', danger: true, confirmLabel: 'Cancel booking', cancelLabel: 'Keep it', body: '<p>' + esc(PS.user(bk.userId).name) + ' will be refunded ' + PS.money(bk.total) + ' and slot ' + esc(bk.slotId) + ' becomes free.</p>', onConfirm: function () { PS.cancelBooking(id); draw(); PS.toast('Booking ' + id + ' cancelled.', { type: 'success', duration: 7000, action: { label: 'Undo', run: function () { const r = PS.restoreBooking(id); if (r.ok) draw(); else PS.toast(r.error, { type: 'error' }); } } }); } });
          }));
        }
        q.addEventListener('input', () => { bs.q = q.value; draw(); });
        st.addEventListener('change', () => { bs.status = st.value; draw(); });
        draw();
        return PS.subscribe(function () {});
      }
    };
  };

  /* =============================== LOTS, SLOTS, RATES =============================== */
  let lotSel = null;
  S.adminLots = function () {
    const html = '<div class="page"><header class="page-head"><div><h1 id="page-h1" tabindex="-1">Lots, slots and rates</h1><p class="sub">Close slots for maintenance, add or remove bays, and set hourly rates.</p></div></header>' +
      '<div class="tabs" role="tablist" aria-label="Choose a lot" id="lot-tabs"></div><div class="manage-grid"><section class="card" aria-label="Slot grid"><div class="card-head"><h2 id="grid-h">Slots</h2><button type="button" class="btn btn-ghost btn-sm" id="add">' + icon('plus', 16) + ' Add slot</button></div><div class="legend"><span><i class="sw sw-free"></i>Free</span><span><i class="sw sw-taken">' + icon('car', 12) + '</i>Taken</span><span><i class="sw sw-reserved">' + icon('clock', 12) + '</i>Reserved</span><span><i class="sw sw-blocked">' + icon('x', 12) + '</i>Closed</span></div><div class="slot-grid" id="agrid"></div></section>' +
      '<div class="side-stack"><section class="card" id="slot-panel" aria-live="polite"></section><section class="card"><h2>Hourly rate</h2><form id="rate-form" novalidate>' + PS.field({ id: 'rate', label: 'Rate per hour (Rs)', type: 'number', inputmode: 'numeric', min: 20, max: 1000, hint: 'Between Rs 20 and Rs 1,000. Peak hours add 25%.' }) + '<button class="btn btn-primary" type="submit">Save rate</button></form></section></div></div></div>';
    return {
      title: 'Lots and rates', html: html,
      mount: function (root) {
        if (!lotSel) lotSel = PS.lots()[0].id;
        let pick = null;
        function lot() { return PS.lot(lotSel); }
        function drawTabs() {
          const el = root.querySelector('#lot-tabs');
          el.innerHTML = PS.lots().map((l) => '<button type="button" role="tab" class="' + (l.id === lotSel ? 'on' : '') + '" aria-selected="' + (l.id === lotSel) + '" data-l="' + l.id + '">' + esc(l.name) + '</button>').join('');
          el.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { lotSel = b.dataset.l; pick = null; drawAll(); }));
        }
        function drawGrid() {
          const l = lot(), st = PS.stats(l.id);
          root.querySelector('#grid-h').textContent = l.name + ' (' + st.total + ' slots, ' + st.free + ' free)';
          const g = root.querySelector('#agrid'); g.style.setProperty('--cols', l.cols);
          const focusId = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : null;
          g.innerHTML = PS.slots(l.id).map((s) => {
            const v = PS.slotView(l.id, s), sel = pick === s.id;
            const ic = v === 'taken' ? 'car' : v === 'reserved' ? 'clock' : v === 'blocked' ? 'x' : '';
            return '<button type="button" class="slot slot-' + v + (sel ? ' ring-sel' : '') + '" data-id="' + s.id + '" aria-pressed="' + sel + '" aria-label="Slot ' + s.id + ', ' + v + (s.type !== 'std' ? ', ' + (s.type === 'ev' ? 'EV charging' : 'accessible') : '') + '"><span class="slot-id">' + s.id + '</span><span class="slot-ic">' + (ic ? icon(ic, 18) : '') + '</span>' + (s.type !== 'std' ? '<span class="slot-tag" aria-hidden="true">' + icon(s.type === 'ev' ? 'bolt' : 'access', 12) + '</span>' : '') + '</button>';
          }).join('');
          if (focusId) { const f = g.querySelector('[data-id="' + focusId + '"]'); if (f) f.focus(); }
          g.querySelectorAll('.slot').forEach((b) => b.addEventListener('click', () => { pick = pick === b.dataset.id ? null : b.dataset.id; drawGrid(); drawPanel(); const f = g.querySelector('[data-id="' + b.dataset.id + '"]'); if (f) f.focus(); }));
        }
        function drawPanel() {
          const p = root.querySelector('#slot-panel'), l = lot();
          if (!pick) { p.innerHTML = '<h2>Slot details</h2><p class="muted">' + icon('info', 16) + ' Select a slot on the left to close it for maintenance or remove it.</p>'; return; }
          const s = PS.slots(l.id).find((x) => x.id === pick); if (!s) { pick = null; return drawPanel(); }
          const v = PS.slotView(l.id, s);
          p.innerHTML = '<h2>Slot ' + esc(s.id) + '</h2><p>Status: <b>' + v + '</b>' + (s.type !== 'std' ? ' &middot; ' + (s.type === 'ev' ? 'EV charging' : 'Accessible') : '') + '</p><div class="stack">' +
            '<button type="button" class="btn btn-ghost" id="blk"' + (v === 'reserved' ? ' disabled' : '') + '>' + icon(v === 'blocked' ? 'check' : 'x', 16) + (v === 'blocked' ? ' Reopen slot' : ' Close for maintenance') + '</button>' +
            '<button type="button" class="btn btn-ghost btn-danger-ghost" id="rm">' + icon('trash', 16) + ' Remove slot</button></div>' + (v === 'reserved' ? '<p class="hint">Reserved slots cannot be closed. Cancel the booking first.</p>' : '');
          p.querySelector('#blk').addEventListener('click', () => { PS.toggleBlock(l.id, s.id); PS.toast('Slot ' + s.id + (v === 'blocked' ? ' reopened.' : ' closed for maintenance.'), { type: 'success', action: { label: 'Undo', run: () => PS.toggleBlock(l.id, s.id) } }); });
          p.querySelector('#rm').addEventListener('click', () => {
            PS.modal({ title: 'Remove slot ' + s.id + '?', danger: true, confirmLabel: 'Remove slot', cancelLabel: 'Keep it', body: '<p>This permanently removes the slot from ' + esc(l.name) + '. Drivers will no longer see it.</p>', onConfirm: function () { const r = PS.removeSlot(l.id, s.id); if (!r.ok) { PS.toast(r.error, { type: 'error', duration: 7000 }); return; } pick = null; PS.toast('Slot ' + s.id + ' removed.', { type: 'success' }); } });
          });
        }
        function drawRate() { const i = root.querySelector('#rate'); i.value = lot().rate; PS.setError(root, 'rate', ''); }
        function drawAll() { drawTabs(); drawGrid(); drawPanel(); drawRate(); }
        root.querySelector('#add').addEventListener('click', () => { const r = PS.addSlot(lotSel); if (r.ok) PS.toast('Slot ' + r.slot.id + ' added to ' + lot().name + '.', { type: 'success' }); else PS.toast(r.error, { type: 'error' }); });
        const rate = root.querySelector('#rate');
        function checkRate() { const n = Number(rate.value); if (rate.value === '') return 'Enter a rate.'; if (!Number.isInteger(n)) return 'Use a whole number.'; if (n < 20 || n > 1000) return 'The rate must be between Rs 20 and Rs 1,000.'; return ''; }
        rate.addEventListener('input', () => PS.setError(root, 'rate', checkRate()));
        root.querySelector('#rate-form').addEventListener('submit', (e) => { e.preventDefault(); const m = checkRate(); PS.setError(root, 'rate', m); if (m) { rate.focus(); return; } const old = lot().rate, n = Number(rate.value); if (n === old) { PS.toast('The rate is already ' + PS.money(n) + '.', { type: 'info' }); return; } PS.setRate(lotSel, n); PS.toast(lot().name + ' is now ' + PS.money(n) + ' per hour.', { type: 'success', action: { label: 'Undo', run: () => { PS.setRate(lotSel, old); rate.value = old; } } }); });
        drawAll();
        return PS.subscribe(function () { drawGrid(); drawPanel(); });
      }
    };
  };
})();
