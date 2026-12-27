{
  const root = document.documentElement;
  const body = document.body;
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- mobile drawer ---------- */
  const menu = $('#menu'), nav = $('#nav'), scrim = $('.scrim'), closeBtn = $('#close');
  const more = $('.more-t'), phone = matchMedia('(max-width: 860px)');
  function openNav(open) {
    if (!nav) return;
    nav.style.translate = ''; if (more) more.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    body.classList.toggle('lock', open);
    if (open) { scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on')); (closeBtn || nav.querySelector('a')).focus(); }
    else { scrim.classList.remove('on'); setTimeout(() => { if (!nav.classList.contains('open')) scrim.hidden = true; }, 350); (phone.matches && more ? more : menu).focus({ preventScroll: true }); }
  }
  if (more) more.addEventListener('click', () => openNav(!nav.classList.contains('open')));
  if (menu) menu.addEventListener('click', () => openNav(!nav.classList.contains('open')));
  if (closeBtn) closeBtn.addEventListener('click', () => openNav(false));
  if (scrim) scrim.addEventListener('click', () => openNav(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav && nav.classList.contains('open')) openNav(false); });
  if (nav) nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { if (nav.classList.contains('open')) openNav(false); }));
  matchMedia('(min-width: 1201px)').addEventListener('change', e => { if (e.matches && nav.classList.contains('open')) openNav(false); });

  /* ---------- scroll: header state, progress bar, back-to-top ---------- */
  const header = $('header'), prog = $('.progress'), top = $('.totop');
  let ticking = false;
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, y / max) : 0;
    // two thresholds: shrinking the header moves the page a little, one threshold would make it flicker
    header && header.classList.toggle('scrolled', header.classList.contains('scrolled') ? y > 8 : y > 90);
    prog && prog.style.setProperty('--p', p);
    if (top) { top.style.setProperty('--p', p); top.classList.toggle('on', y > 600); }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (top) top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---------- entrances: titles by word, rules, steps, icons, blocks ---------- */
  root.classList.add('anim');
  // Arabic letters join, so titles are split by word, never by letter
  const heads = [...$$('.head h2,.sgb h2,.svpage h2,.qcard h2')];
  heads.forEach(h => {
    if (h.children.length) return;
    const words = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    words.forEach((w, k) => { const sp = document.createElement('span'); sp.className = 'w'; sp.style.setProperty('--k', k); sp.textContent = w; h.append(sp, k < words.length - 1 ? ' ' : ''); });
  });
  const lists = [...$$('.steps')];
  lists.forEach(l => [...l.children].forEach((li, k) => li.style.setProperty('--k', k)));
  const icons = [...$$('main .ico')];
  icons.forEach(i => i.querySelectorAll('svg *').forEach(x => x.setAttribute('pathLength', '1')));
  const blocks = ['.creds li', '.qcard', '.art', '.ledger>li', '.sv', '.tl-row', '.faq details', '.trust>div', '.who-list li', '.dl', '.checks li', '.partner', '.sgb', '.split>*', '.band .wrap>*', '.rest', '.more', 'footer .wrap>div'];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const t = e.target; io.unobserve(t);
      if (t.matches('.ico')) t.classList.add('draw');
      else if (t.matches('.rv')) { t.classList.add('in'); setTimeout(() => t.classList.remove('rv', 'in'), 1300); }
      else t.classList.add('seen');
    }), { rootMargin: '0px 0px -9% 0px', threshold: .1 });
    [...heads, ...lists, ...icons].forEach(x => io.observe(x));
    blocks.forEach(sel => $$(sel).forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight * .92) return; // already on screen: leave it alone
      const sibs = [...el.parentElement.children].filter(c => c.matches(sel));
      el.style.setProperty('--d', Math.min(sibs.indexOf(el) % 6, 5));
      el.classList.add('rv'); io.observe(el);
    }));
  } else [...heads, ...lists].forEach(x => x.classList.add('seen'));

  /* ---------- pointer light on the navy ledger paper + emblem tilt ---------- */
  const emblem = $('.emblem');
  if (finePointer) $$('.hero,.phero,.sec.dark,.band').forEach(z => {
    let f = 0;
    z.addEventListener('pointermove', e => {
      if (f) return;
      f = requestAnimationFrame(() => {
        f = 0;
        const r = z.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        z.classList.add('lit');
        z.style.setProperty('--mx', x + 'px'); z.style.setProperty('--my', y + 'px');
        if (reduce) return;
        const nx = x / r.width - .5, ny = y / r.height - .5;
        z.style.setProperty('--nx', nx.toFixed(3)); z.style.setProperty('--ny', ny.toFixed(3));
        if (emblem && z.contains(emblem)) { emblem.style.setProperty('--rx', (nx * 14).toFixed(2) + 'deg'); emblem.style.setProperty('--ry', (-ny * 14).toFixed(2) + 'deg'); }
      });
    });
    z.addEventListener('pointerleave', () => {
      z.classList.remove('lit'); z.style.setProperty('--nx', 0); z.style.setProperty('--ny', 0);
      if (emblem && z.contains(emblem)) { emblem.style.setProperty('--rx', '0deg'); emblem.style.setProperty('--ry', '0deg'); }
    });
  });

  /* ---------- hero network: dots and links; the pointer pulls the links apart, then they join again ---------- */
  const cv = $('.neuro');
  if (cv && cv.getContext) {
    const hero = cv.closest('.hero'), logo = $('.emblem img'), text = $('.hero h1').parentElement, c = cv.getContext('2d');
    const TAU = Math.PI * 2, REST = '#9DB0DA', GOLD = '#DDC08E';
    let W, H, dpr, dots = [], links = [], waves = [], core, mouse = null, raf = 0, seen = true, last = 0, reach = 170;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const build = () => {
      const h = hero.getBoundingClientRect(), box = e => { const r = e.getBoundingClientRect(); return { l: r.left - h.left, t: r.top - h.top, r: r.right - h.left, b: r.bottom - h.top }; };
      W = h.width; H = h.height; dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const small = W < 861, q = box($('.emblem')), T = box(text), inText = (x, y) => x > T.l - 16 && x < T.r + 16 && y > T.t - 8 && y < T.b + 8;
      core = { x: (q.l + q.r) / 2, y: (q.t + q.b) / 2, rx: logo.offsetWidth * .5 + 14, ry: logo.offsetHeight * .5 + 14 };
      reach = small ? 105 : 170; seed = 23; dots = []; links = []; waves = [];
      const gap = small ? 40 : 56, want = Math.min(190, Math.round(W * H / (small ? 3800 : 6200)));
      for (let i = 0; i < 7000 && dots.length < want; i++) {
        const x = rnd() * W, y = rnd() * H;
        if (inText(x, y) || Math.hypot((x - core.x) / (core.rx + 10), (y - core.y) / (core.ry + 10)) < 1) continue;
        if (dots.some(o => Math.hypot(o.bx - x, o.by - y) < gap)) continue;
        const hub = rnd() < .16;
        dots.push({ x, y, bx: x, by: y, vx: 0, vy: 0, r: hub ? 4 + rnd() * 1.6 : 1.7 + rnd() * 1.3, hub, dim: x > T.l - 40 && x < T.r + 40 ? .5 : 1, ph: rnd() * TAU, hot: 0 });
      }
      const add = (a, b) => links.push({ a, b, d: Math.hypot(a.x - b.x, a.y - b.y), on: 1, cut: false, hot: 0, wait: 0 });
      dots.forEach((a, i) => dots.map((b, k) => ({ b, k, d: Math.hypot(a.x - b.x, a.y - b.y) })).filter(o => o.k !== i && o.d < gap * 2.5).sort((m, n) => m.d - n.d).slice(0, a.hub ? 6 : 3)
        .forEach(o => { if (!links.some(l => (l.a === a && l.b === o.b) || (l.b === a && l.a === o.b)) && !inText((a.x + o.b.x) / 2, (a.y + o.b.y) / 2)) add(a, o.b); }));
      // the closest dots hold on to the edge of the logo
      [...dots].sort((a, b) => Math.hypot(a.x - core.x, a.y - core.y) - Math.hypot(b.x - core.x, b.y - core.y)).slice(0, small ? 8 : 14).forEach(a => {
        const t = Math.atan2((a.y - core.y) / core.ry, (a.x - core.x) / core.rx), x = core.x + Math.cos(t) * core.rx, y = core.y + Math.sin(t) * core.ry;
        add(a, { x, y, bx: x, by: y, fixed: true, dim: 1, hot: 0 });
      });
      if (location.hash === '#net-test') window.__net = { dots, get links() { return links; } };
    };

    const frame = now => {
      raf = 0; const dt = Math.min(40, now - last || 16) / 16.7; last = now;
      let busy = waves.length > 0;
      waves = waves.filter(w => (w.r += 13 * dt) < w.max);
      dots.forEach(n => {
        let tx = n.bx, ty = n.by, heat = 0;
        if (!reduce) { tx += Math.sin(now / 2300 + n.ph) * 6; ty += Math.cos(now / 2700 + n.ph * 1.6) * 6; }
        n.vx += (tx - n.x) * .012 * dt; n.vy += (ty - n.y) * .012 * dt;
        if (mouse) {
          const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / reach);
          if (f) { n.vx += dx / d * f * 1.9 * dt; n.vy += dy / d * f * 1.9 * dt; heat = Math.min(1, f * 1.8); }
        }
        waves.forEach(w => { const dx = n.x - w.x, dy = n.y - w.y, d = Math.hypot(dx, dy) || 1; if (Math.abs(d - w.r) < 26) { const f = 1 - w.r / w.max; n.vx += dx / d * 3.2 * f * dt; n.vy += dy / d * 3.2 * f * dt; heat = Math.max(heat, f); } });
        const k = Math.pow(.88, dt); n.vx *= k; n.vy *= k; n.x += n.vx * dt; n.y += n.vy * dt;
        n.hot = Math.max(heat, n.hot * Math.pow(.965, dt));
        if (n.hot > .01 || Math.abs(n.vx) + Math.abs(n.vy) > .03) busy = true;
      });
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.lineCap = 'round';
      links.forEach(l => {
        const { a, b } = l, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        let hit = d > l.d * 1.45 + 14;
        if (mouse && !hit) { const t = Math.max(0, Math.min(1, ((mouse.x - a.x) * dx + (mouse.y - a.y) * dy) / (d * d))); hit = Math.hypot(a.x + dx * t - mouse.x, a.y + dy * t - mouse.y) < reach * .55; }
        if (!hit) waves.forEach(w => { if (Math.abs(Math.hypot((a.x + b.x) / 2 - w.x, (a.y + b.y) / 2 - w.y) - w.r) < 30 && w.r < w.max * .8) hit = true; });
        if (hit) { if (!l.cut) l.hot = 1; l.cut = true; l.wait = now + 260 + (a.ph || 0) * 70; } else if (l.cut && now > l.wait) { l.cut = false; l.hot = .8; }
        // let go fast, join again slowly
        l.on += ((l.cut ? 0 : 1) - l.on) * (1 - Math.pow(l.cut ? .8 : .95, dt)); l.hot *= Math.pow(.96, dt);
        if (l.cut || l.on < .99 || l.hot > .02) busy = true;
        if (l.on < .02) return;
        const e = Math.max(l.hot, a.hot * .8, b.hot * .8), h = l.on * .5;
        const draw = (col, al, w) => {
          c.strokeStyle = col; c.globalAlpha = al; c.lineWidth = w; c.beginPath();
          if (l.on > .985) { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); }
          else { c.moveTo(a.x, a.y); c.lineTo(a.x + dx * h, a.y + dy * h); c.moveTo(b.x, b.y); c.lineTo(b.x - dx * h, b.y - dy * h); }
          c.stroke();
        };
        const dim = Math.min(a.dim, b.dim); draw(REST, dim * .42 * (1 - e * .7), 1); if (e > .03) draw(GOLD, Math.min(1, e), 1.3);
        if (l.on > .04 && l.on < .97) { c.fillStyle = GOLD; c.globalAlpha = .9 * (1 - l.on) + .1; [[a.x + dx * h, a.y + dy * h], [b.x - dx * h, b.y - dy * h]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.4, 0, TAU); c.fill(); }); }
      });
      dots.forEach(n => {
        const e = n.hot;
        if (n.hub || e > .05) { c.globalAlpha = n.dim * (n.hub ? .16 : 0) + e * .22; c.fillStyle = GOLD; c.beginPath(); c.arc(n.x, n.y, n.r * 2.5 + e * 3, 0, TAU); c.fill(); }
        c.globalAlpha = n.dim * (n.hub ? 1 : .85); c.fillStyle = n.hub || e > .25 ? GOLD : REST; c.beginPath(); c.arc(n.x, n.y, n.r + e * .9, 0, TAU); c.fill();
      });
      c.globalAlpha = 1;
      if (seen && !document.hidden && (!reduce || busy)) run();
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const point = e => { const r = hero.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; run(); };
    hero.addEventListener('pointermove', point, { passive: true });
    hero.addEventListener('pointerdown', e => { // a click or tap sends a ring that breaks everything it crosses
      point(e); waves.push({ x: mouse.x, y: mouse.y, r: 10, max: W < 861 ? 260 : 460 }); run();
      if (e.pointerType !== 'mouse') setTimeout(() => { mouse = null; run(); }, 700);
    }, { passive: true });
    ['pointerleave', 'pointercancel'].forEach(k => hero.addEventListener(k, () => { mouse = null; run(); }));
    document.addEventListener('visibilitychange', run);
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) run(); }).observe(hero);
    let old = ''; const fit = () => { const k = hero.offsetWidth + 'x' + hero.offsetHeight; if (k !== old) { old = k; build(); run(); } };
    'ResizeObserver' in window ? new ResizeObserver(fit).observe(hero) : (fit(), addEventListener('resize', fit));
  }

  /* ---------- phone app: sheet drag, back, title in the bar, install, offline ---------- */
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  root.classList.toggle('app', standalone);
  const grip = $('.dnav-head');
  if (grip) {
    let y0 = null, dy = 0;
    grip.addEventListener('pointerdown', e => { if (!phone.matches || e.target.closest('button')) return; y0 = e.clientY; dy = 0; grip.setPointerCapture(e.pointerId); nav.style.transition = 'none'; });
    grip.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); nav.style.translate = '0 ' + dy + 'px'; });
    const end = () => { if (y0 === null) return; y0 = null; nav.style.transition = ''; if (dy > 80) openNav(false); else nav.style.translate = ''; };
    grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
  }
  const back = $('.aback');
  if (back) back.addEventListener('click', e => { // go back when the previous page is the parent page, otherwise open the parent
    const n = self.navigation, prev = n && n.canGoBack && n.entries()[n.currentEntry.index - 1];
    if (prev && prev.url && new URL(prev.url).pathname.replace(/index\.html$/, '') === new URL(back.href).pathname.replace(/index\.html$/, '')) { e.preventDefault(); history.back(); }
  });
  const pageTitle = $('.phero h1');
  if (pageTitle && 'IntersectionObserver' in window) new IntersectionObserver(e => body.classList.toggle('t-on', !e[0].isIntersecting && e[0].boundingClientRect.top < 80), { rootMargin: '-64px 0px 0px 0px' }).observe(pageTitle);
  $$('.tabs a[aria-current=page]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }));
  const quick = $('.quick'); // the assistant button steps aside while the quick tools are on screen
  if (quick && 'IntersectionObserver' in window) new IntersectionObserver(e => body.classList.toggle('q-in', e[0].isIntersecting)).observe(quick);
  const seg = $('.seg');
  if (seg && 'IntersectionObserver' in window) {
    const tabs = [...seg.children], mark = id => tabs.forEach(a => { const on = a.hash === '#' + id; if (on && !a.classList.contains('on') && phone.matches) seg.scrollTo({ left: a.offsetLeft - (seg.clientWidth - a.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); a.classList.toggle('on', on); });
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && mark(e.target.id)), { rootMargin: '-25% 0px -65% 0px' });
    tabs.forEach(a => { const g = $(a.hash); if (g) io.observe(g); });
  }
  const asstRow = $('.sx-asst'); if (asstRow) asstRow.addEventListener('click', () => { openNav(false); setTimeout(() => { const b = $('.asst-btn'); if (b && !$('.asst').classList.contains('on')) b.click(); }, 260); });
  const inst = $('.inst'), instRow = $('.sx-inst'), tip = $('.sx-tip');
  if (inst && instRow) {
    let ask = null; const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (standalone) instRow.hidden = true;
    let views = 1; try { views = +(sessionStorage.getItem('ies-v') || 0) + 1; sessionStorage.setItem('ies-v', views); } catch { /* private mode */ }
    const offer = () => { if (!standalone && phone.matches && views >= 2 && Date.now() - (+store.get('ies-inst') || 0) > 30 * 864e5) setTimeout(() => { inst.hidden = false; requestAnimationFrame(() => inst.classList.add('on')); }, 1500); };
    const hide = () => { inst.classList.remove('on'); setTimeout(() => { inst.hidden = true; }, 350); store.set('ies-inst', Date.now()); };
    const install = async () => {
      if (ask) { const p = ask; ask = null; p.prompt(); await p.userChoice.catch(() => {}); hide(); return; }
      hide(); if (!nav.classList.contains('open')) openNav(true);
      tip.textContent = ios ? tip.dataset.ios : tip.dataset.other; tip.hidden = false; tip.scrollIntoView({ block: 'nearest' });
    };
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; offer(); });
    addEventListener('appinstalled', () => { hide(); instRow.hidden = true; });
    if (ios) offer();
    instRow.addEventListener('click', install); $('.inst-go').addEventListener('click', install); $('.inst-x').addEventListener('click', hide);
  }
  const toast = $('.toast'), net = () => { if (toast) toast.hidden = navigator.onLine; };
  addEventListener('offline', net); addEventListener('online', net); if (!navigator.onLine) net();
  if ('serviceWorker' in navigator && /(^|\.)islameidsalem\.com$|^localhost$/.test(location.hostname)) addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('/sw.js'); const r = await navigator.serviceWorker.ready;
      if (!(navigator.connection && navigator.connection.saveData)) setTimeout(() => {
        const list = [...new Set([...$$('.tabs a,nav.main a')].filter(a => a.origin === location.origin).map(a => a.origin + a.pathname))];
        const files = [...$$('script[src],link[rel=stylesheet]')].map(x => x.src || x.href).filter(u => u.startsWith(location.origin));
        r.active.postMessage({ warm: [...files, ...list] });
      }, 3000);
    } catch { /* the site works without it */ }
  });

  /* ---------- cards: glow follows the pointer; buttons: fill starts at the pointer ---------- */
  if (finePointer) {
    const CARD = '.sv,.art,.qcard,.dl,.who-list li,.trust>div,.glearn article,.inv-how>div';
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest(CARD); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--cx', (e.clientX - r.left) + 'px'); c.style.setProperty('--cy', (e.clientY - r.top) + 'px');
    }, { passive: true });
    const ink = e => {
      const b = e.target.closest && e.target.closest('.btn'); if (!b || b.contains(e.relatedTarget)) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty('--bx', (e.clientX - r.left) + 'px'); b.style.setProperty('--by', (e.clientY - r.top) + 'px');
    };
    document.addEventListener('pointerover', ink); document.addEventListener('pointerout', ink);
  }

  /* ---------- nav: one marker glides between the items ---------- */
  if (nav) {
    const g = document.createElement('span'); g.className = 'glide'; g.setAttribute('aria-hidden', 'true'); nav.append(g); nav.classList.add('gl');
    const items = [...nav.querySelectorAll(':scope>a,.ddh>a')], cur = items.find(a => a.hasAttribute('aria-current'));
    const to = (a, jump) => {
      if (!a) { g.style.opacity = 0; return; }
      const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect(), pad = parseFloat(getComputedStyle(a).paddingLeft) || 0;
      if (jump) g.style.transition = 'none';
      g.style.opacity = 1; g.style.width = (r.width - pad * 2) + 'px'; g.style.transform = `translateX(${r.left - n.left + pad}px)`;
      if (jump) { g.offsetWidth; g.style.transition = ''; }
    };
    items.forEach(a => { a.addEventListener('pointerenter', () => to(a)); a.addEventListener('focus', () => to(a)); });
    nav.addEventListener('pointerleave', () => to(cur));
    nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) to(cur); });
    const place = () => to(cur, true);
    place(); document.fonts && document.fonts.ready.then(place); addEventListener('resize', place);
  }

  /* ---------- no stray transitions while the window is being resized ---------- */
  let rz; addEventListener('resize', () => { root.classList.add('rsz'); clearTimeout(rz); rz = setTimeout(() => root.classList.remove('rsz'), 160); });

  /* ---------- page to page: the clicked title becomes the next page's title ---------- */
  let picked = null;
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); picked = a && !a.hash && a.origin === location.origin ? a : null; });
  addEventListener('pageswap', e => {
    if (!e.viewTransition || !picked || phone.matches) return;
    const box = picked.closest('.sv,.art,.tl-row,.ledger>li'), t = box && box.querySelector('h3,.art-t');
    if (!t) return;
    const h = $('.phero h1'); if (h) h.style.viewTransitionName = 'none';
    t.style.viewTransitionName = 'ptitle';
    e.viewTransition.finished.finally(() => { t.style.viewTransitionName = ''; if (h) h.style.viewTransitionName = ''; });
  });

  /* ---------- magnetic buttons ---------- */
  if (finePointer && !reduce) $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  /* ---------- custom cursor ---------- */
  const cur = $('.cursor'), dot = $('.cursor-dot');
  if (cur && finePointer && !reduce) {
    let tx = -100, ty = -100, cx = -100, cy = -100, shown = false;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate(${tx}px,${ty}px)`;
      if (!shown) { shown = true; cx = tx; cy = ty; body.classList.add('cur'); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => { body.classList.remove('cur'); shown = false; });
    (function loop() {
      cx += (tx - cx) * .18; cy += (ty - cy) * .18;
      cur.style.transform = `translate(${cx}px,${cy}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', e => {
      const t = e.target, solid = t.closest('.btn,button,input,select,textarea,label,header,.asst,.fwa,iframe');
      const go = !solid && t.closest('a.sv,a.art,.ledger>li:has(a)');
      cur.classList.toggle('off', !!solid); cur.classList.toggle('go', !!go);
      cur.classList.toggle('hov', !solid && !go && !!t.closest('a,summary'));
    });
    addEventListener('pointerdown', () => cur.classList.add('down'));
    addEventListener('pointerup', () => cur.classList.remove('down'));
  }

  /* ---------- services page: highlight the chip of the section in view ---------- */
  const chips = $$('.jump a');
  if (chips.length && 'IntersectionObserver' in window) {
    const map = new Map([...chips].map(a => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      chips.forEach(c => c.classList.remove('on'));
      const a = map.get(e.target.id);
      if (a) { a.classList.add('on'); a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
    }), { rootMargin: '-35% 0px -60% 0px' });
    $$('.svc').forEach(s => spy.observe(s));
  }

  /* ---------- footer year ---------- */
  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- contact form → WhatsApp message ---------- */
  const form = $('#waform');
  if (form) form.addEventListener('submit', ev => {
    ev.preventDefault();
    const nameEl = $('#f-name');
    if (!nameEl.value.trim()) { nameEl.focus(); nameEl.setAttribute('aria-invalid', 'true'); return; }
    nameEl.removeAttribute('aria-invalid');
    const v = id => document.getElementById(id).value.trim();
    const lg = root.lang, T = (ar_, en_, zh_) => lg === 'ar' ? ar_ : (lg.startsWith('zh') ? zh_ : en_);
    const lines = [
      T('الاسم: ', 'Name: ', '姓名：') + v('f-name'),
      T('الخدمة: ', 'Service: ', '服务：') + v('f-svc'),
      v('f-act') ? T('النشاط: ', 'Business: ', '业务类型：') + v('f-act') : '',
      v('f-msg')
    ].filter(Boolean);
    const url = 'https://wa.me/201000047857?text=' + encodeURIComponent(lines.join('\n'));
    $('#wa-go').href = url;
    $('#wa-ready').hidden = false;
    window.open(url, '_blank', 'noopener') || (location.href = url);
  });
}

/* professional tools dropdown */
(() => {
  document.querySelectorAll('nav.main .dd').forEach(dd => {
    const btn = dd.querySelector('.ddt');
    const set = on => { dd.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); };
    btn.addEventListener('click', e => { e.stopPropagation(); set(!dd.classList.contains('open')); });
    document.addEventListener('click', e => { if (!dd.contains(e.target) && !matchMedia('(max-width:1200px)').matches) set(false); });
    dd.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); btn.focus(); } });
    dd.addEventListener('mouseleave', () => { if (!matchMedia('(max-width:1200px)').matches) set(false); });
  });
})();

/* brand lockup: make the name and the title under it the same width */
(() => {
  const fit = () => document.querySelectorAll('.brand>span').forEach(sp => {
    const b = sp.querySelector('b'), s = sp.querySelector('small');
    if (!b || !s || !s.offsetWidth) return;
    b.style.fontSize = ''; s.style.fontSize = ''; s.style.letterSpacing = '';
    const fb = parseFloat(getComputedStyle(b).fontSize), fs = parseFloat(getComputedStyle(s).fontSize);
    let ns = fs * b.offsetWidth / s.offsetWidth;
    if (ns >= 11 && ns <= 16) { s.style.fontSize = ns + 'px'; }
    else {
      ns = Math.min(16, Math.max(11, ns)); s.style.fontSize = ns + 'px';
      b.style.fontSize = Math.min(26, fb * s.offsetWidth / b.offsetWidth) + 'px';
    }
    const gap = b.offsetWidth - s.offsetWidth, chars = s.textContent.length;
    if (Math.abs(gap) > 1 && chars > 1) s.style.letterSpacing = (gap / chars) + 'px';
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
  addEventListener('resize', fit);
})();
