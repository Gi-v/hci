/* Hash router, top bar and page shell. */
(function () {
  'use strict';
  const PS = window.PS, S = PS.screens, icon = PS.icon, esc = PS.esc;
  const main = document.getElementById('main'), bar = document.getElementById('topbar');

  const routes = [
    { re: /^\/login$/, screen: 'auth', role: null },
    { re: /^\/find$/, screen: 'find', role: 'driver' },
    { re: /^\/lot\/([\w-]+)$/, screen: 'lot', role: 'driver' },
    { re: /^\/book\/([\w-]+)\/([\w-]+)$/, screen: 'book', role: 'driver' },
    { re: /^\/tickets$/, screen: 'tickets', role: 'driver' },
    { re: /^\/admin$/, screen: 'admin', role: 'admin' },
    { re: /^\/admin\/bookings$/, screen: 'adminBookings', role: 'admin' },
    { re: /^\/admin\/lots$/, screen: 'adminLots', role: 'admin' }
  ];
  const NAV = {
    driver: [['#/find', 'Find parking', 'search', /^\/(find|lot|book)/], ['#/tickets', 'My bookings', 'ticket', /^\/tickets/]],
    admin: [['#/admin', 'Dashboard', 'dash', /^\/admin$/], ['#/admin/bookings', 'Bookings', 'list', /^\/admin\/bookings/], ['#/admin/lots', 'Lots and rates', 'grid', /^\/admin\/lots/]]
  };
  let cleanup = null;

  function parse() {
    const raw = location.hash.replace(/^#/, '') || '/login';
    const i = raw.indexOf('?'), path = i < 0 ? raw : raw.slice(0, i), query = {};
    if (i >= 0) raw.slice(i + 1).split('&').forEach((p) => { const kv = p.split('='); if (kv[0]) query[kv[0]] = decodeURIComponent(kv[1] || ''); });
    return { path: path, query: query };
  }

  function drawBar(path, user, bare) {
    if (bare) { bar.innerHTML = ''; bar.hidden = true; return; }
    bar.hidden = false;
    const links = user ? NAV[user.role] : [];
    bar.innerHTML = '<div class="bar-in"><a class="brand" href="' + (user ? (user.role === 'admin' ? '#/admin' : '#/find') : 'index.html') + '" aria-label="ParkSmart home">' + PS.logo(false) + '</a>' +
      '<nav class="nav" aria-label="Main">' + links.map((l) => '<a href="' + l[0] + '"' + (l[3].test(path) ? ' aria-current="page"' : '') + '>' + icon(l[2], 18) + '<span>' + l[1] + '</span></a>').join('') + '</nav>' +
      '<div class="bar-right"><button type="button" class="icon-btn" id="help-btn" aria-label="Help and shortcuts">' + icon('help', 20) + '<span>Help</span></button>' +
      (user ? '<div class="who"><span class="avatar" aria-hidden="true">' + esc(user.name.charAt(0).toUpperCase()) + '</span><span class="who-name">' + esc(user.name) + '<small>' + (user.role === 'admin' ? 'Operator' : 'Driver') + '</small></span></div><button type="button" class="icon-btn" id="out-btn" aria-label="Sign out">' + icon('logout', 20) + '<span>Sign out</span></button>' : '') + '</div></div>';
    bar.querySelector('#help-btn').addEventListener('click', PS.help);
    const out = bar.querySelector('#out-btn');
    if (out) out.addEventListener('click', function () { PS.logout(); PS.toast('You have been signed out.', { type: 'success' }); location.hash = '#/login'; });
  }

  function render() {
    if (typeof cleanup === 'function') { cleanup(); cleanup = null; }
    PS.closeOverlay();
    const p = parse(), user = PS.currentUser();
    let route = null, params = [];
    for (const r of routes) { const m = p.path.match(r.re); if (m) { route = r; params = m.slice(1); break; } }
    if (!route) { drawBar(p.path, user); show(PS.notFound('The page "' + p.path + '" does not exist.'), user, p); return; }
    if (route.role && !user) { location.hash = '#/login?role=' + (route.role === 'admin' ? 'admin' : 'driver') + '&next=' + encodeURIComponent('#' + p.path); return; }
    if (route.role && user.role !== route.role) { location.hash = user.role === 'admin' ? '#/admin' : '#/find'; PS.toast('That page is for ' + (route.role === 'admin' ? 'operators' : 'drivers') + '.', { type: 'info' }); return; }
    if (route.screen === 'auth' && user) { location.hash = user.role === 'admin' ? '#/admin' : '#/find'; return; }
    const scr = S[route.screen]({ params: params, query: p.query, user: user });
    drawBar(p.path, user, scr.bare);
    show(scr, user, p);
  }

  function show(scr, user, p) {
    document.title = scr.title + ' | ParkSmart';
    main.className = scr.bare ? 'bare' : '';
    main.innerHTML = scr.html;
    if (scr.mount) { const c = scr.mount(main); if (typeof c === 'function') cleanup = c; }
    window.scrollTo(0, 0);
    const h = main.querySelector('#page-h1') || main.querySelector('h1,h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  window.addEventListener('hashchange', render);
  PS.startLive();
  render();
})();
