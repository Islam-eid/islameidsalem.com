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
    header && header.classList.toggle('scrolled', y > 24);
    prog && prog.style.setProperty('--p', p);
    if (top) { top.style.setProperty('--p', p); top.classList.toggle('on', y > 600); }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (top) top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---------- reveal on scroll ---------- */
  const groups = ['.head', '.creds li', '.qcard', '.art', '.prose-a>*', '.ledger>li', '.steps li', '.svc', '.tip', '.faq details', '.trust>div', '.oc', '.who-list li', '.dl', '.split>*', '.cgrid>*', '.band .wrap>*', '.rest', '.more', '.disc', '.note', 'footer .wrap>div'];
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    groups.forEach(sel => {
      const els = $$(sel);
      els.forEach(el => {
        if (el.getBoundingClientRect().top < innerHeight * .92) return; // already visible: no flash
        const sibs = [...el.parentElement.children].filter(c => c.matches(sel));
        el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6));
        el.classList.add('rv');
        io.observe(el);
      });
    });
  }

  /* ---------- hero: mouse spotlight + emblem tilt ---------- */
  const hero = $('.hero'), emblem = $('.emblem');
  if (hero && finePointer && !reduce) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      hero.style.setProperty('--mx', x + 'px'); hero.style.setProperty('--my', y + 'px');
      if (emblem) {
        const nx = x / r.width - .5, ny = y / r.height - .5;
        emblem.style.setProperty('--rx', (nx * 14).toFixed(2) + 'deg');
        emblem.style.setProperty('--ry', (-ny * 14).toFixed(2) + 'deg');
      }
    });
    hero.addEventListener('pointerleave', () => { if (emblem) { emblem.style.setProperty('--rx', '0deg'); emblem.style.setProperty('--ry', '0deg'); } });
  }

  /* ---------- card glow follows the mouse ---------- */
  if (finePointer) $$('.tip').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--cx', (e.clientX - r.left) + 'px'); c.style.setProperty('--cy', (e.clientY - r.top) + 'px');
  }));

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
    const hov = 'a,button,summary,select,input,textarea,label,.oc,.tip';
    document.addEventListener('pointerover', e => cur.classList.toggle('hov', !!e.target.closest(hov)));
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
