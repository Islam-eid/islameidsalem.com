{
  const lg = document.documentElement.lang;
  const ar = lg === 'ar', zh = lg.startsWith('zh');
  const loc = ar ? 'ar-EG' : (zh ? 'zh-CN' : 'en-US');
  const tr = (a, e, z) => ar ? a : (zh ? z : e);
  const $ = id => document.getElementById(id);
  // Accept Arabic-Indic digits and thousands separators.
  const num = id => {
    const el = $(id); if (!el) return 0;
    const s = el.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫]/g, '.').replace(/[^0-9.]/g, '');
    const v = parseFloat(s); return isFinite(v) && v > 0 ? v : 0;
  };
  const money = v => v.toLocaleString(loc, { maximumFractionDigits: 2, minimumFractionDigits: 0 }) + tr(' جنيه', ' EGP', ' 埃镑');
  const pct = v => (v * 100).toLocaleString(loc, { maximumFractionDigits: 2 }) + '%';

  /* ---- Income tax: Article 8, Income Tax Law 91/2005 as replaced by Law 7/2024 ---- */
  // Returns [[from, to, rate], ...] for a given annual taxable income.
  function bands(x) {
    const full = [[0, 40000, 0], [40000, 55000, .10], [55000, 70000, .15], [70000, 200000, .20], [200000, 400000, .225], [400000, Infinity, .25]];
    if (x <= 600000) return full;
    if (x <= 700000) return [[0, 55000, .10], [55000, 70000, .15], [70000, 200000, .20], [200000, 400000, .225], [400000, Infinity, .25]];
    if (x <= 800000) return [[0, 70000, .15], [70000, 200000, .20], [200000, 400000, .225], [400000, Infinity, .25]];
    if (x <= 900000) return [[0, 200000, .20], [200000, 400000, .225], [400000, Infinity, .25]];
    if (x <= 1200000) return [[0, 400000, .225], [400000, Infinity, .25]];
    return [[0, 1200000, .25], [1200000, Infinity, .275]];
  }
  function income() {
    const per = +$('it-per').value;               // 12 = monthly input, 1 = annual
    const gross = num('it-amt') * per, ins = num('it-ins') * per;
    let base = gross - ins - ($('it-sal').checked ? 20000 : 0);
    base = Math.max(0, Math.floor(base / 10) * 10); // net income rounded down to the nearest 10 EGP
    let tax = 0; const rows = [];
    for (const [a, b, r] of bands(base)) {
      if (base <= a) break;
      const part = Math.min(base, b) - a, tx = part * r; tax += tx;
      const label = b === Infinity || base < b
        ? (ar ? `${a.toLocaleString(loc)} – ${base.toLocaleString(loc)}` : `${a.toLocaleString(loc)} – ${base.toLocaleString(loc)}`)
        : `${a.toLocaleString(loc)} – ${b.toLocaleString(loc)}`;
      rows.push(`<tr><td>${label}</td><td>${pct(r)}</td><td>${tx.toLocaleString(loc, { maximumFractionDigits: 2 })}</td></tr>`);
    }
    const has = gross > 0;
    $('it-base').textContent = has ? money(base) : '—';
    $('it-y').textContent = has ? money(tax) : '—';
    $('it-m').textContent = has ? money(tax / 12) : '—';
    $('it-eff').textContent = has && base > 0 ? pct(tax / base) : '—';
    $('it-rows').innerHTML = has ? rows.join('') : '';
  }

  /* ---- VAT ---- */
  function vat() {
    const a = num('v-amt'), r = +$('v-rate').value / 100, add = $('v-mode').value === 'add';
    const net = add ? a : a / (1 + r), gross = add ? a * (1 + r) : a;
    const has = a > 0;
    $('v-tax').textContent = has ? money(gross - net) : '—';
    $('v-net').textContent = has ? money(net) : '—';
    $('v-gross').textContent = has ? money(gross) : '—';
  }

  /* ---- Zakat: 2.5% once the base reaches 85 g of 24-carat gold ---- */
  function zakat() {
    const base = num('z-cash') + num('z-goods') + num('z-recv') - num('z-liab');
    const gold = num('z-gold'), nisab = gold * 85;
    const filled = ['z-cash', 'z-goods', 'z-recv'].some(id => num(id) > 0);
    $('z-base').textContent = filled ? money(Math.max(0, base)) : '—';
    $('z-nisab').textContent = gold ? money(nisab) : tr('أدخل سعر الذهب', 'Enter the gold price', '请输入金价');
    let note = '', due = '—';
    if (filled && gold) {
      if (base >= nisab) { due = money(base * .025); note = tr('بلغ الوعاء النصاب، وتجب الزكاة متى حال عليه الحول.', 'The base has reached the nisab; zakat is due once a lunar year has passed.', '计算基数已达到起征额，满一个太阴年即应缴纳天课。'); }
      else { due = money(0); note = tr('الوعاء أقل من النصاب، فلا تجب الزكاة.', 'The base is below the nisab, so no zakat is due.', '计算基数低于起征额，无需缴纳天课。'); }
    } else if (filled) note = tr('أدخل سعر جرام الذهب لحساب النصاب.', 'Enter the gold price to work out the nisab.', '请输入每克金价以计算起征额。');
    $('z-due').textContent = due;
    $('z-note').textContent = note;
  }

  const bind = (form, fn) => { const f = $(form); if (!f) return; f.addEventListener('input', fn); f.addEventListener('change', fn); f.addEventListener('submit', e => e.preventDefault()); fn(); };
  bind('f-income', income); bind('f-vat', vat); bind('f-zakat', zakat);
}
