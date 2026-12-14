/* ParkSmart data layer: seeded demo data + localStorage persistence (no backend). */
(function () {
  'use strict';
  const PS = (window.PS = window.PS || {});
  const KEY = 'parksmart_state_v1';
  const VER = 1;
  const HOUR = 3600e3;
  PS.HOUR = HOUR;
  PS.MAX_HOURS = 12;

  const LOTS = [
    { id: 'central', name: 'Central Plaza Parking', area: 'Downtown', distance: 0.8, rate: 120, covered: true, ev: true, total: 40, cols: 10, mx: 46, my: 44 },
    { id: 'mall', name: 'City Mall Basement', area: 'Gulberg', distance: 2.4, rate: 80, covered: true, ev: false, total: 48, cols: 12, mx: 72, my: 26 },
    { id: 'airport', name: 'Airport Short-Stay', area: 'Airport Road', distance: 7.9, rate: 200, covered: false, ev: true, total: 36, cols: 9, mx: 85, my: 76 },
    { id: 'campus', name: 'University Campus Lot', area: 'Canal Road', distance: 3.6, rate: 40, covered: false, ev: false, total: 30, cols: 10, mx: 20, my: 68 }
  ];

  function rng(seed) {
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function mkSlots(lot, seed) {
    const r = rng(seed), out = [];
    for (let i = 0; i < lot.total; i++) {
      out.push(makeSlot(lot, i, r() < 0.58 ? 'taken' : 'free'));
      if (r() < 0.04 && i > 4) out[i].status = 'blocked';
    }
    return out;
  }
  function slotId(lot, i) { return String.fromCharCode(65 + Math.floor(i / lot.cols)) + (i % lot.cols + 1); }
  function makeSlot(lot, i, status) {
    let type = 'std';
    if (i < 2) type = 'access';
    else if (lot.ev && i >= lot.total - 4) type = 'ev';
    return { id: slotId(lot, i), type: type, status: status };
  }

  function seed() {
    const now = Date.now();
    const slots = {};
    LOTS.forEach((l, i) => (slots[l.id] = mkSlots(l, 17 + i * 31)));
    const users = [
      { id: 'u1', name: 'Demo Driver', email: 'driver@demo.com', pw: 'Demo1234', role: 'driver', plate: 'LEB-2045' },
      { id: 'u2', name: 'Lot Admin', email: 'admin@demo.com', pw: 'Admin1234', role: 'admin', plate: '' },
      { id: 'u3', name: 'Hamza Raza', email: 'hamza@example.com', pw: 'x', role: 'driver', plate: 'LHR-7781' },
      { id: 'u4', name: 'Sara Khan', email: 'sara@example.com', pw: 'x', role: 'driver', plate: 'ICT-310' },
      { id: 'u5', name: 'Bilal Ahmed', email: 'bilal@example.com', pw: 'x', role: 'driver', plate: 'RIA-5520' }
    ];
    const state = { v: VER, users: users, session: null, slots: slots, bookings: [], counter: 10400, recent: [], lastLive: now };
    function add(uid, lotId, sid, startOff, hours, cancelled) {
      const u = users.find((x) => x.id === uid), lot = LOTS.find((l) => l.id === lotId);
      const start = now + startOff * HOUR;
      const p = PS.priceFor(lot, start, hours);
      state.bookings.push({
        id: 'PS-' + (++state.counter), userId: uid, lotId: lotId, slotId: sid, plate: u.plate || 'LEB-2045',
        start: start, end: start + hours * HOUR, hours: hours, total: p.total, pay: 'card',
        status: cancelled ? 'cancelled' : 'booked', created: start - 3 * HOUR
      });
    }
    // history for the demo driver and other users (spread over the last days)
    add('u1', 'central', 'B4', -50, 2, false);
    add('u1', 'mall', 'C2', -27, 3, false);
    add('u1', 'campus', 'A6', -100, 4, true);
    add('u3', 'central', 'C3', -30, 5, false);
    add('u3', 'airport', 'B2', -75, 8, false);
    add('u4', 'mall', 'D5', -6, 2, false);
    add('u4', 'central', 'A9', -22, 1, false);
    add('u5', 'campus', 'B3', -48, 6, false);
    add('u5', 'airport', 'C5', -3, 2, false);
    add('u3', 'mall', 'A12', -1, 3, false); // active now
    add('u4', 'central', 'D2', 2, 2, false); // upcoming
    add('u5', 'mall', 'B7', 5, 4, false); // upcoming
    // slots with a live or upcoming booking are never "taken" underneath
    state.bookings.forEach((b) => {
      const s = slots[b.lotId].find((x) => x.id === b.slotId);
      if (s && s.status === 'taken') s.status = 'free';
    });
    return state;
  }

  let state = null;
  const listeners = [];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const s = JSON.parse(raw); if (s && s.v === VER) return s; }
    } catch (e) { /* fall through to seed */ }
    return seed();
  }
  PS.save = function () { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ } };
  PS.reset = function () { try { localStorage.removeItem(KEY); } catch (e) {} state = seed(); PS.save(); PS.emit(); };

  /* ---------- pub/sub ---------- */
  PS.subscribe = function (fn) { listeners.push(fn); return function () { const i = listeners.indexOf(fn); if (i > -1) listeners.splice(i, 1); }; };
  PS.emit = function () { listeners.slice().forEach((fn) => { try { fn(); } catch (e) { console.error(e); } }); };

  /* ---------- lots and slots ---------- */
  PS.lots = function () { return LOTS; };
  PS.lot = function (id) { return LOTS.find((l) => l.id === id); };
  PS.slots = function (lotId) { return state.slots[lotId] || []; };
  PS.bookings = function () { return state.bookings; };
  PS.users = function () { return state.users; };
  PS.user = function (id) { return state.users.find((u) => u.id === id); };

  PS.phase = function (b, now) {
    now = now || Date.now();
    if (b.status === 'cancelled') return 'cancelled';
    if (now >= b.end) return 'completed';
    if (now >= b.start) return 'active';
    return 'upcoming';
  };
  /* A slot shows as "reserved" while a booking is running, and from one hour before it starts.
     Bookings further ahead do not block the map; the booking screen still refuses overlapping times. */
  PS.HOLD_BEFORE = 60 * 60e3;
  PS.slotView = function (lotId, slot) {
    if (slot.status === 'blocked') return 'blocked';
    const now = Date.now();
    const held = state.bookings.some((b) => b.lotId === lotId && b.slotId === slot.id && b.status !== 'cancelled' && b.end > now && b.start - PS.HOLD_BEFORE <= now);
    if (held) return 'reserved';
    return slot.status;
  };
  PS.stats = function (lotId) {
    const list = PS.slots(lotId);
    let free = 0, taken = 0, reserved = 0, blocked = 0;
    list.forEach((s) => {
      const v = PS.slotView(lotId, s);
      if (v === 'free') free++; else if (v === 'taken') taken++; else if (v === 'reserved') reserved++; else blocked++;
    });
    const usable = list.length - blocked;
    return { total: list.length, free: free, taken: taken, reserved: reserved, blocked: blocked, usable: usable, occupancy: usable ? Math.round(((taken + reserved) / usable) * 100) : 0 };
  };
  PS.totals = function () {
    const t = { total: 0, free: 0, taken: 0, reserved: 0, blocked: 0, usable: 0 };
    LOTS.forEach((l) => { const s = PS.stats(l.id); Object.keys(t).forEach((k) => (t[k] += s[k])); });
    t.occupancy = t.usable ? Math.round(((t.taken + t.reserved) / t.usable) * 100) : 0;
    return t;
  };

  /* ---------- pricing and conflicts ---------- */
  PS.isPeak = function (startMs) { const h = new Date(startMs).getHours(); return (h >= 8 && h < 10) || (h >= 17 && h < 19); };
  PS.priceFor = function (lot, startMs, hours) {
    const mult = PS.isPeak(startMs) ? 1.25 : 1;
    const base = lot.rate * hours;
    return { base: base, mult: mult, peak: mult > 1, total: Math.round(base * mult) };
  };
  PS.conflict = function (lotId, slotId, s, e, ignoreId) {
    return state.bookings.find((b) => b.lotId === lotId && b.slotId === slotId && b.status !== 'cancelled' && b.id !== ignoreId && s < b.end && e > b.start) || null;
  };

  /* ---------- auth ---------- */
  PS.currentUser = function () { return state.session ? PS.user(state.session) : null; };
  PS.login = function (email, pw, role) {
    const u = state.users.find((x) => x.email === String(email).trim().toLowerCase());
    if (!u) return { ok: false, field: 'email', error: 'We could not find an account with that email.' };
    if (u.pw !== pw) return { ok: false, field: 'pw', error: 'That password is not correct. Check it and try again.' };
    if (role && u.role !== role) return { ok: false, field: 'email', error: role === 'admin' ? 'This account is a driver account. Switch to "Driver" above.' : 'This account is an operator account. Switch to "Operator" above.' };
    state.session = u.id; PS.save(); return { ok: true, user: u };
  };
  PS.register = function (name, email, pw) {
    email = String(email).trim().toLowerCase();
    if (state.users.some((x) => x.email === email)) return { ok: false, field: 'email', error: 'An account with this email already exists. Try signing in.' };
    const u = { id: 'u' + (state.users.length + 1) + Date.now().toString(36), name: name.trim(), email: email, pw: pw, role: 'driver', plate: '' };
    state.users.push(u); state.session = u.id; PS.save(); return { ok: true, user: u };
  };
  PS.logout = function () { state.session = null; PS.save(); };
  PS.savePlate = function (plate) { const u = PS.currentUser(); if (u) { u.plate = plate; PS.save(); } };

  /* ---------- bookings ---------- */
  PS.createBooking = function (d) {
    const lot = PS.lot(d.lotId);
    const slot = PS.slots(d.lotId).find((s) => s.id === d.slotId);
    if (!lot || !slot) return { ok: false, error: 'That slot no longer exists.' };
    if (slot.status === 'blocked') return { ok: false, error: 'This slot is closed for maintenance.' };
    const end = d.start + d.hours * HOUR;
    const c = PS.conflict(d.lotId, d.slotId, d.start, end);
    if (c) return { ok: false, error: 'Slot ' + d.slotId + ' is already booked ' + PS.fmtTime(c.start) + ' to ' + PS.fmtTime(c.end) + '.' };
    const p = PS.priceFor(lot, d.start, d.hours);
    const b = { id: 'PS-' + (++state.counter), userId: d.userId, lotId: d.lotId, slotId: d.slotId, plate: d.plate, start: d.start, end: end, hours: d.hours, total: p.total, pay: d.pay, status: 'booked', created: Date.now() };
    state.bookings.push(b); PS.save(); PS.emit();
    return { ok: true, booking: b };
  };
  PS.cancelBooking = function (id) { const b = state.bookings.find((x) => x.id === id); if (!b) return false; b.status = 'cancelled'; PS.save(); PS.emit(); return true; };
  PS.restoreBooking = function (id) {
    const b = state.bookings.find((x) => x.id === id); if (!b) return { ok: false };
    const c = PS.conflict(b.lotId, b.slotId, b.start, b.end, b.id);
    if (c) return { ok: false, error: 'Someone booked that slot in the meantime.' };
    b.status = 'booked'; PS.save(); PS.emit(); return { ok: true };
  };
  PS.extendQuote = function (b, add) {
    const lot = PS.lot(b.lotId);
    const mult = PS.isPeak(b.end) ? 1.25 : 1; // the added hours are priced by when they start
    const extra = Math.round(lot.rate * add * mult);
    const newEnd = b.end + add * HOUR;
    if (b.hours + add > PS.MAX_HOURS) return { ok: false, error: 'The longest stay is ' + PS.MAX_HOURS + ' hours.' };
    const c = PS.conflict(b.lotId, b.slotId, b.end, newEnd, b.id);
    if (c) return { ok: false, error: 'Slot ' + b.slotId + ' is booked from ' + PS.fmtTime(c.start) + ', so it cannot be extended that far.' };
    return { ok: true, extra: extra, newEnd: newEnd };
  };
  PS.extendBooking = function (id, add) {
    const b = state.bookings.find((x) => x.id === id); if (!b) return { ok: false, error: 'Booking not found.' };
    const q = PS.extendQuote(b, add); if (!q.ok) return q;
    b.end = q.newEnd; b.hours += add; b.total += q.extra; PS.save(); PS.emit(); return { ok: true, extra: q.extra };
  };

  /* ---------- admin ---------- */
  PS.toggleBlock = function (lotId, slotId) {
    const s = PS.slots(lotId).find((x) => x.id === slotId); if (!s) return;
    s.status = s.status === 'blocked' ? 'free' : 'blocked'; PS.save(); PS.emit();
  };
  PS.addSlot = function (lotId) {
    const lot = PS.lot(lotId), list = PS.slots(lotId);
    if (list.length >= 72) return { ok: false, error: 'This lot is at its 72-slot limit.' };
    const s = makeSlot(lot, list.length, 'free'); s.type = 'std'; list.push(s); PS.save(); PS.emit(); return { ok: true, slot: s };
  };
  PS.removeSlot = function (lotId, slotId) {
    const list = PS.slots(lotId), i = list.findIndex((x) => x.id === slotId);
    if (i < 0) return { ok: false, error: 'Slot not found.' };
    const now = Date.now();
    if (state.bookings.some((b) => b.lotId === lotId && b.slotId === slotId && b.status !== 'cancelled' && b.end > now)) return { ok: false, error: 'Slot ' + slotId + ' has a live or upcoming booking. Cancel it first.' };
    list.splice(i, 1); PS.save(); PS.emit(); return { ok: true };
  };
  PS.setRate = function (lotId, rate) { PS.lot(lotId).rate = rate; PS.save(); PS.emit(); };
  PS.recent = function () { return state.recent; };
  PS.addRecent = function (q) {
    q = q.trim(); if (!q) return;
    state.recent = [q].concat(state.recent.filter((x) => x.toLowerCase() !== q.toLowerCase())).slice(0, 4); PS.save();
  };

  /* ---------- live demo feed: cars arriving and leaving ---------- */
  let timer = null;
  PS.startLive = function () {
    if (timer) return;
    timer = setInterval(function () {
      const n = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const lot = LOTS[Math.floor(Math.random() * LOTS.length)];
        const list = PS.slots(lot.id);
        const s = list[Math.floor(Math.random() * list.length)];
        if (!s || s.status === 'blocked' || PS.slotView(lot.id, s) === 'reserved') continue;
        s.status = s.status === 'taken' ? 'free' : 'taken';
      }
      PS.save(); PS.emit();
    }, 4000);
  };

  /* ---------- formatting ---------- */
  const pad = (n) => (n < 10 ? '0' : '') + n;
  PS.fmtTime = function (ms) { const d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  PS.fmtDay = function (ms) {
    const d = new Date(ms), t = new Date();
    const same = (a, b) => a.toDateString() === b.toDateString();
    const y = new Date(t); y.setDate(t.getDate() - 1); const tm = new Date(t); tm.setDate(t.getDate() + 1);
    if (same(d, t)) return 'Today'; if (same(d, y)) return 'Yesterday'; if (same(d, tm)) return 'Tomorrow';
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  };
  PS.money = function (n) { return 'Rs ' + Number(n).toLocaleString('en-US'); };
  PS.dateInput = function (ms) { const d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  PS.timeInput = function (ms) { return PS.fmtTime(ms); };
  PS.parseStart = function (dateStr, timeStr) { if (!dateStr || !timeStr) return NaN; return new Date(dateStr + 'T' + timeStr).getTime(); };

  state = load();
  PS.save();
})();
