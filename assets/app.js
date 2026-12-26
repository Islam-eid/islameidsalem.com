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
