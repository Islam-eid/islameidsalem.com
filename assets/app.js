{
  const root = document.documentElement;
  const body = document.body;
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- mobile drawer ---------- */
  const menu = $('#menu'), nav = $('#nav'), scrim = $('.scrim'), closeBtn = $('#close');
  function openNav(open) {
    if (!nav) return;
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    body.classList.toggle('lock', open);
    if (open) { scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on')); (closeBtn || nav.querySelector('a')).focus(); }
    else { scrim.classList.remove('on'); setTimeout(() => { if (!nav.classList.contains('open')) scrim.hidden = true; }, 350); menu.focus({ preventScroll: true }); }
  }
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

  /* ---------- hero neurons: cells wake near the pointer and pass the signal on to the logo ---------- */
  const cv = $('.neuro');
  if (cv && cv.getContext) {
    const hero = cv.closest('.hero'), logo = $('.emblem img'), text = $('.hero h1').parentElement, c = cv.getContext('2d');
    const TAU = Math.PI * 2, REST = '#8FA3CF', GOLD = '#DDC08E';
    let W, H, dpr, cells = [], axons = [], sparks = [], core, mouse = null, raf = 0, seen = true, last = 0, next = 1200, fire = 0;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const mix = (a, b, t) => a + (b - a) * t;

    // one cell drawn once: a soft body whose branches taper and fork, in a resting and an awake colour
    const paint = (r, col, s0, glow) => {
      const R = r * 9, k = document.createElement('canvas'); k.width = k.height = Math.ceil(R * 2 * dpr);
      const g = k.getContext('2d'); g.scale(dpr, dpr); g.translate(R, R); g.lineCap = 'round'; g.strokeStyle = g.fillStyle = col;
      const keep = seed; seed = s0;
      const branch = (x, y, a, len, w, depth) => {
        const n = 9; let turn = (rnd() - .5) * .16;
        for (let i = 0; i < n; i++) {
          const f = 1 - i / n * .62; a += turn + (rnd() - .5) * .34;
          const nx = x + Math.cos(a) * len / n, ny = y + Math.sin(a) * len / n;
          g.globalAlpha = .35 + .6 * f * (depth ? .7 : 1); g.lineWidth = Math.max(.5, w * f);
          g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny;
          if (depth < 2 && (i === 3 || i === 6)) branch(x, y, a + (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .5), len * (.5 - depth * .1), w * f * .7, depth + 1);
        }
        g.globalAlpha = .8; g.beginPath(); g.arc(x, y, Math.max(.8, w * .32), 0, TAU); g.fill();
      };
      if (glow) { const h = g.createRadialGradient(0, 0, 0, 0, 0, r * 5); h.addColorStop(0, '#C9A56A66'); h.addColorStop(1, '#C9A56A00'); g.fillStyle = h; g.beginPath(); g.arc(0, 0, r * 5, 0, TAU); g.fill(); g.fillStyle = col; }
      const m = 5 + Math.floor(rnd() * 2), a0 = rnd() * TAU, pts = [];
      for (let i = 0; i < m; i++) { const a = a0 + i / m * TAU + (rnd() - .5) * .5; pts.push(a); branch(Math.cos(a) * r * .8, Math.sin(a) * r * .8, a, r * (4.2 + rnd() * 2.2), r * .5, 0); }
      g.globalAlpha = 1; g.beginPath(); // body bulges toward each branch
      for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; let q = r * .92; pts.forEach(p => { const d = Math.cos(a - p); if (d > .7) q += r * .55 * ((d - .7) / .3) ** 2; }); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
      g.fill();
      g.fillStyle = '#141F36'; g.globalAlpha = .6; g.beginPath(); g.arc(0, 0, r * .46, 0, TAU); g.fill();
      g.fillStyle = col; g.globalAlpha = 1; g.beginPath(); g.arc(-r * .06, -r * .06, r * .2, 0, TAU); g.fill();
      seed = keep; return { k, R };
    };

    const build = () => {
      const h = hero.getBoundingClientRect(), box = e => { const r = e.getBoundingClientRect(); return { l: r.left - h.left, t: r.top - h.top, r: r.right - h.left, b: r.bottom - h.top }; };
      W = h.width; H = h.height; dpr = Math.min(devicePixelRatio || 1, 1.75);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const em = $('.emblem'), q = box(em), T = box(text), small = W < 861, lw = logo.offsetWidth, lh = logo.offsetHeight;
      core = { x: (q.l + q.r) / 2, y: (q.t + q.b) / 2, rx: lw * .5 + 8, ry: lh * .5 + 8 };
      seed = 11; cells = []; axons = []; sparks = [];
      const want = small ? 28 : Math.round(Math.min(44, W * H / 24000)), gap = small ? 62 : 104;
      for (let i = 0; i < 2600 && cells.length < want; i++) {
        const x = rnd() * W, y = rnd() * H;
        const inText = x > T.l - 24 && x < T.r + 24 && y > T.t - 14 && y < T.b + 14;
        if (inText || Math.hypot((x - core.x) / (core.rx + (small ? 26 : 46)), (y - core.y) / (core.ry + (small ? 26 : 46))) < 1) continue;
        const near = Math.max(0, 1 - Math.hypot(x - core.x, y - core.y) / (small ? 260 : 460)), need = gap * mix(1.35, .92, near);
        if (cells.some(o => Math.hypot(o.x - x, o.y - y) < need)) continue;
        const r = (small ? 4.2 : 5.2) + rnd() * (small ? 2.6 : 4.6) * mix(.5, 1, near), s = 1 + Math.floor(rnd() * 1e6);
        // cells beside the words stay faint
        const side = x > T.l - 60 && x < T.r + 60 ? .4 : mix(.62, 1, near);
        cells.push({ x, y, bx: x, by: y, r, dim: side, e: 0, wait: 0, ph: rnd() * TAU, out: [], a: paint(r, REST, s, false), b: paint(r, GOLD, s, true) });
      }
      const link = (a, b) => { const o = { a, b, bend: (rnd() - .5) * .5, e: 0 }; axons.push(o); a.out.push(o); if (b.out) b.out.push(o); };
      cells.forEach((a, i) => cells.map((b, j) => ({ b, j, d: Math.hypot(a.x - b.x, a.y - b.y) })).filter(o => o.j !== i).sort((m, n) => m.d - n.d).slice(0, 3)
        .forEach(o => { if (o.d < gap * 2.3 && !axons.some(x => (x.a === a && x.b === o.b) || (x.b === a && x.a === o.b))) link(a, o.b); }));
      [...cells].sort((a, b) => Math.hypot(a.x - core.x, a.y - core.y) - Math.hypot(b.x - core.x, b.y - core.y)).slice(0, small ? 5 : 8).forEach(a => link(a, core));
      if (location.hash === '#neuro-test') window.__neuro = { cells, axons, sparks: () => sparks.length, get mouse() { return mouse; } };
    };

    // where an axon starts, bends and ends right now
    const path = o => {
      let { x, y } = o.b; const a = o.a;
      if (o.b === core) { const t = Math.atan2((a.y - core.y) / core.ry, (a.x - core.x) / core.rx); x = core.x + Math.cos(t) * core.rx; y = core.y + Math.sin(t) * core.ry; }
      const dx = x - a.x, dy = y - a.y; return [a.x, a.y, a.x + dx * .5 - dy * o.bend, a.y + dy * .5 + dx * o.bend, x, y];
    };
    const at = (p, t) => { const u = 1 - t; return [u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]]; };
    const excite = (n, now, hops) => {
      if (n === core) { fire = 1; return; }
      if (now < n.wait) return;
      n.e = 1; n.wait = now + 900;
      if (hops > 0 && sparks.length < 90) n.out.forEach(o => sparks.push({ o, rev: o.b === n, t: 0, v: 1 / (420 + rnd() * 380), hops: hops - 1 }));
    };

    const frame = now => {
      raf = 0; const dt = Math.min(50, now - last || 16); last = now;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.lineCap = 'round';
      if (!reduce && now > next) { next = now + 1500 + rnd() * 1500; excite(cells[Math.floor(rnd() * cells.length)], now, 2); }
      let busy = sparks.length > 0 || fire > .01;
      const reach = W < 861 ? 130 : 210;
      cells.forEach(n => {
        let tx = n.bx, ty = n.by, near = 0;
        if (!reduce) { tx += Math.sin(now / 2600 + n.ph) * 5; ty += Math.cos(now / 3100 + n.ph * 1.7) * 5; }
        if (mouse) { const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy) || 1; near = Math.max(0, 1 - d / reach); near *= near * (3 - 2 * near); tx += dx / d * near * 22; ty += dy / d * near * 22; }
        const f = 1 - Math.exp(-dt / 160); n.x += (tx - n.x) * f; n.y += (ty - n.y) * f;
        n.e = Math.max(n.e * Math.exp(-dt / 620), near); n.near = near;
        if (near > .45) excite(n, now, 2);
        if (n.e > .01 || Math.abs(tx - n.x) > .2) busy = true;
      });
      axons.forEach(o => {
        const p = path(o), e = Math.max(o.a.e, o.b.e || 0) * .8, dim = Math.min(o.a.dim, o.b.dim || 1);
        c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]);
        c.globalAlpha = dim * .34; c.strokeStyle = REST; c.lineWidth = 1.1; c.stroke();
        if (e > .03) { c.globalAlpha = e * .7; c.strokeStyle = GOLD; c.lineWidth = 1.4; c.stroke(); }
      });
      // the pointer grows its own branches toward the closest cells
      if (mouse) cells.filter(n => n.near > .02).sort((a, b) => b.near - a.near).slice(0, 5).forEach(n => {
        const dx = n.x - mouse.x, dy = n.y - mouse.y, b = Math.sin(n.ph) * .3;
        c.globalAlpha = Math.min(1, n.near * 1.5); c.strokeStyle = GOLD; c.lineWidth = .8 + n.near * 1.6;
        c.beginPath(); c.moveTo(mouse.x, mouse.y); c.quadraticCurveTo(mouse.x + dx * .5 - dy * b, mouse.y + dy * .5 + dx * b, n.x, n.y); c.stroke();
      });
      cells.forEach(n => {
        c.save(); c.translate(n.x, n.y); if (!reduce) c.rotate(Math.sin(now / 4200 + n.ph) * .05);
        const { k, R } = n.a, z = R * (1 + n.e * .08);
        c.globalAlpha = n.dim * .78 * (1 - n.e * .8); c.drawImage(k, -z, -z, z * 2, z * 2);
        if (n.e > .02) { c.globalAlpha = Math.min(1, n.e * 1.1); c.drawImage(n.b.k, -z, -z, z * 2, z * 2); }
        c.restore();
      });
      sparks = sparks.filter(s => {
        s.t += dt * s.v; const p = path(s.o);
        for (let i = 0; i < 9; i++) { const t = Math.min(1, s.t) - i * .028; if (t < 0) break; const [x, y] = at(p, s.rev ? 1 - t : t); c.globalAlpha = (1 - i / 9) ** 2; c.fillStyle = i ? GOLD : '#FFF3D9'; c.beginPath(); c.arc(x, y, 2.7 - i * .2, 0, TAU); c.fill(); }
        if (s.t < 1) return true;
        excite(s.rev ? s.o.a : s.o.b, now, s.hops); return false;
      });
      c.globalAlpha = 1; fire *= Math.exp(-dt / 700); logo.style.setProperty('--fire', fire < .02 ? 0 : fire.toFixed(2));
      if (seen && !document.hidden && (!reduce || busy || mouse)) run();
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const point = e => { const r = hero.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; run(); };
    hero.addEventListener('pointermove', point, { passive: true });
    hero.addEventListener('pointerdown', e => { // a click or tap wakes the whole neighbourhood
      point(e); const m = mouse, now = performance.now();
      cells.forEach(n => { const d = Math.hypot(n.x - m.x, n.y - m.y); if (d < 320) setTimeout(() => { n.wait = 0; excite(n, performance.now(), 3); run(); }, d * 1.3); });
      if (e.pointerType !== 'mouse') setTimeout(() => { mouse = null; run(); }, 900);
    }, { passive: true });
    ['pointerleave', 'pointercancel'].forEach(k => hero.addEventListener(k, () => { mouse = null; run(); }));
    document.addEventListener('visibilitychange', run);
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) run(); }).observe(hero);
    let old = ''; const fit = () => { const k = hero.offsetWidth + 'x' + hero.offsetHeight; if (k !== old) { old = k; build(); run(); } };
    'ResizeObserver' in window ? new ResizeObserver(fit).observe(hero) : (fit(), addEventListener('resize', fit));
  }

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
    if (!e.viewTransition || !picked) return;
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
