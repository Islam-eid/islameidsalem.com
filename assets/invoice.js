/* Invoice review: rule checks + Isolation Forest, all in the browser. */
(() => {
  const root = document.getElementById('inv-app'); if (!root) return;
  const lg = document.documentElement.lang, AR = lg === 'ar', ZH = lg.startsWith('zh');
  const tr = (a, e, z) => AR ? a : (ZH ? z : e);
  const loc = AR ? 'ar-EG' : (ZH ? 'zh-CN' : 'en-US');
  const fmt = v => (isFinite(v) ? v : 0).toLocaleString(loc, { maximumFractionDigits: 2 });
  const $ = s => root.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  let XL = null;
  const loadXL = () => XL ? Promise.resolve(XL) : new Promise((ok, bad) => {
    const s = document.createElement('script'); s.src = XLSX_URL;
    s.onload = () => { XL = window.XLSX; ok(XL); }; s.onerror = () => bad(new Error('xlsx'));
    document.head.appendChild(s);
  });

  const FIELDS = [
    ['no', tr('رقم الفاتورة', 'Invoice number', '发票号码'), /(رقم|no|num|number|#|号)/i, /(فاتور|invoice|inv|发票)/i],
    ['date', tr('التاريخ', 'Date', '日期'), /(تاريخ|date|日期)/i],
    ['party', tr('العميل أو الرقم الضريبي', 'Customer or tax ID', '客户或税号'), /(عميل|العميل|مورد|customer|client|buyer|supplier|party|tax ?id|rin|ضريبي|客户|税号)/i],
    ['net', tr('القيمة قبل الضريبة', 'Net amount', '税前金额'), /(قبل|صافي|net|subtotal|amount|القيمة|税前|金额)/i],
    ['vat', tr('ضريبة القيمة المضافة', 'VAT', '增值税'), /(ضريب|vat|tax|增值税|税额)/i],
    ['total', tr('الإجمالي', 'Total', '合计'), /(إجمالي|اجمالي|الإجمالي|total|gross|合计|总额)/i],
  ];

  let rows = [], heads = [], map = {}, result = null;

  /* ---------- parsing ---------- */
  const toNum = v => {
    if (typeof v === 'number') return v;
    if (v == null) return NaN;
    const s = String(v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,\s٬]/g, '').replace(/[^0-9.\-]/g, '');
    return s === '' ? NaN : parseFloat(s);
  };
  const toDate = v => {
    if (v instanceof Date && !isNaN(v)) return v;
    if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Math.round((v - 25569) * 864e5));
    if (!v) return null;
    const s = String(v).trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    let m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
    if (m) return new Date(+m[1], m[2] - 1, +m[3]);
    m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/);
    if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return new Date(y, m[2] - 1, +m[1]); }
    const d = new Date(s); return isNaN(d) ? null : d;
  };
  const dstr = d => d ? d.toLocaleDateString(loc, { year: 'numeric', month: '2-digit', day: '2-digit' }) : '—';

  function guess() {
    map = {}; const used = new Set();
    FIELDS.forEach(([k, , re, re2]) => {
      let best = -1;
      heads.forEach((h, i) => {
        if (used.has(i)) return;
        const n = String(h);
        if (re.test(n) && (!re2 || re2.test(n) || k !== 'no') && best < 0) best = i;
      });
      if (k === 'no' && best < 0) heads.forEach((h, i) => { if (best < 0 && !used.has(i) && /(فاتور|invoice|发票)/i.test(h)) best = i; });
      if (best >= 0) { map[k] = best; used.add(best); }
    });
  }

  async function readFile(file) {
    $('.inv-msg').textContent = tr('جار قراءة الملف…', 'Reading the file…', '正在读取文件…');
    try {
      const X = await loadXL();
      const wb = X.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const aoa = X.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }).filter(r => r.some(c => c !== ''));
      if (aoa.length < 2) throw new Error('empty');
      heads = aoa[0].map((h, i) => String(h || tr('عمود ', 'Column ', '列 ') + (i + 1)));
      rows = aoa.slice(1);
      guess(); renderMap(file.name);
    } catch (e) {
      $('.inv-msg').textContent = e.message === 'xlsx'
        ? tr('تعذر تحميل قارئ ملفات Excel. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.', 'The Excel reader could not load. Check your connection and try again.', '无法加载 Excel 读取组件，请检查网络后重试。')
        : tr('لم نتمكن من قراءة الملف. استخدم ملف Excel أو CSV صفه الأول عناوين الأعمدة.', 'The file could not be read. Use an Excel or CSV file whose first row holds the column headings.', '无法读取文件。请使用第一行为列标题的 Excel 或 CSV 文件。');
    }
  }

  function renderMap(name) {
    const opts = sel => `<option value="">${tr('غير موجود', 'Not in file', '文件中没有')}</option>` + heads.map((h, i) => `<option value="${i}"${sel === i ? ' selected' : ''}>${esc(h)}</option>`).join('');
    $('.inv-map').innerHTML = `
      <p class="inv-file"><b>${esc(name)}</b> · ${fmt(rows.length)} ${tr('فاتورة', 'invoices', '张发票')}</p>
      <p class="fnote">${tr('راجع ربط الأعمدة ثم ابدأ الفحص.', 'Check how the columns are matched, then run the review.', '请核对各列的对应关系，然后开始检查。')}</p>
      <div class="inv-grid">${FIELDS.map(([k, label]) => `<label>${label}<select data-k="${k}">${opts(map[k])}</select></label>`).join('')}</div>
      <div class="inv-row2">
        <label>${tr('حساسية كشف الشذوذ', 'Anomaly sensitivity', '异常检测灵敏度')}<select id="inv-sens">
          <option value="0.03">${tr('منخفضة', 'Low', '低')}</option><option value="0.05" selected>${tr('متوسطة', 'Medium', '中')}</option><option value="0.1">${tr('مرتفعة', 'High', '高')}</option></select></label>
      </div>
      <button class="btn gold" type="button" id="inv-run">${tr('ابدأ الفحص', 'Run the review', '开始检查')}</button>`;
    $('.inv-msg').textContent = '';
    root.querySelectorAll('.inv-map select[data-k]').forEach(s => s.addEventListener('change', () => { map[s.dataset.k] = s.value === '' ? undefined : +s.value; }));
    $('#inv-run').addEventListener('click', run);
  }

  /* ---------- Isolation Forest ---------- */
  function iforest(X, trees = 120, sample = 256) {
    const n = X.length, d = X[0].length, psi = Math.min(sample, n);
    const c = m => m > 2 ? 2 * (Math.log(m - 1) + 0.5772156649) - 2 * (m - 1) / m : (m === 2 ? 1 : 0);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const build = (idx, depth, lim) => {
      if (depth >= lim || idx.length <= 1) return { size: idx.length };
      const f = Math.floor(rnd() * d);
      let lo = Infinity, hi = -Infinity; idx.forEach(i => { const v = X[i][f]; if (v < lo) lo = v; if (v > hi) hi = v; });
      if (lo === hi) return { size: idx.length };
      const s = lo + rnd() * (hi - lo);
      return { f, s, l: build(idx.filter(i => X[i][f] < s), depth + 1, lim), r: build(idx.filter(i => X[i][f] >= s), depth + 1, lim) };
    };
    const path = (x, t, e) => t.size !== undefined ? e + c(t.size) : path(x, x[t.f] < t.s ? t.l : t.r, e + 1);
    const lim = Math.ceil(Math.log2(psi)), forest = [];
    for (let k = 0; k < trees; k++) {
      const idx = []; for (let j = 0; j < psi; j++) idx.push(Math.floor(rnd() * n));
      forest.push(build(idx, 0, lim));
    }
    return X.map(x => Math.pow(2, -(forest.reduce((a, t) => a + path(x, t, 0), 0) / trees) / c(psi)));
  }

  /* ---------- review ---------- */
  const R = {
    dupNo: [tr('رقم فاتورة مكرر', 'Duplicate invoice number', '发票号码重复'), 35],
    dupBill: [tr('احتمال فاتورة مكررة (نفس العميل والقيمة والتاريخ)', 'Possible duplicate billing (same customer, amount and date)', '可能重复开票（客户、金额、日期相同）'), 30],
    vat: [tr('الضريبة لا تطابق سعرا معروفا (14% أو 5% أو صفر)', 'VAT does not match a known rate (14%, 5% or 0%)', '税额与已知税率（14%、5% 或 0%）不符'), 30],
    sum: [tr('الإجمالي لا يساوي القيمة مضافا إليها الضريبة', 'Total does not equal net plus VAT', '合计不等于税前金额加税额'), 30],
    neg: [tr('قيمة سالبة أو صفرية', 'Negative or zero amount', '金额为负或为零'), 25],
    miss: [tr('بيانات أساسية ناقصة', 'Missing key data', '关键信息缺失'), 15],
    round: [tr('مبلغ كبير مقرّب', 'Large round amount', '大额整数金额'), 10],
    fri: [tr('مؤرخة يوم جمعة', 'Dated on a Friday', '日期为星期五'), 8],
    out: [tr('خارج فترة الملف المعتادة', 'Outside the usual period of the file', '超出文件通常期间'), 15],
    amt: [tr('قيمة أعلى كثيرا من المعتاد في الملف', 'Amount far above the usual range in the file', '金额远高于文件中的正常水平'), 30],
    ml: [tr('نمط غير معتاد مقارنة ببقية الفواتير', 'Unusual pattern compared with the other invoices', '与其他发票相比模式异常'), 25],
  };

  function run() {
    const g = (r, k) => map[k] === undefined ? undefined : r[map[k]];
    const sens = +document.getElementById('inv-sens').value;
    const inv = rows.map((r, i) => {
      let net = toNum(g(r, 'net')), vat = toNum(g(r, 'vat')), tot = toNum(g(r, 'total'));
      if (isNaN(tot) && !isNaN(net)) tot = net + (isNaN(vat) ? 0 : vat);
      if (isNaN(net) && !isNaN(tot) && !isNaN(vat)) net = tot - vat;
      return { i, row: i + 2, no: g(r, 'no'), date: toDate(g(r, 'date')), party: String(g(r, 'party') ?? '').trim(), net, vat, tot, flags: new Set(), score: 0 };
    });
    // duplicates
    const cnt = (key) => { const m = new Map(); inv.forEach(v => { const k = key(v); if (k) m.set(k, (m.get(k) || 0) + 1); }); return m; };
    const noC = cnt(v => v.no !== undefined && v.no !== '' ? String(v.no).trim() : null);
    const billC = cnt(v => v.party && v.date && isFinite(v.tot) ? v.party + '|' + v.tot.toFixed(2) + '|' + v.date.toDateString() : null);
    // period: middle 98% of dates
    const ds = inv.filter(v => v.date).map(v => +v.date).sort((a, b) => a - b);
    const q = p => ds[Math.min(ds.length - 1, Math.max(0, Math.floor(p * (ds.length - 1))))];
    const lo = ds.length > 20 ? q(0.01) - 15 * 864e5 : -Infinity, hi = ds.length > 20 ? q(0.99) + 15 * 864e5 : Infinity;
    const partyC = cnt(v => v.party || null);
    inv.forEach(v => {
      const f = v.flags;
      if (v.no !== undefined && v.no !== '' && noC.get(String(v.no).trim()) > 1) f.add('dupNo');
      if (v.party && v.date && isFinite(v.tot) && billC.get(v.party + '|' + v.tot.toFixed(2) + '|' + v.date.toDateString()) > 1) f.add('dupBill');
      if (isFinite(v.net) && isFinite(v.vat) && v.net > 0) {
        const ok = [0.14, 0.05, 0].some(rt => Math.abs(v.vat - v.net * rt) <= Math.max(1, v.net * 0.002));
        if (!ok) f.add('vat');
      }
      if (map.total !== undefined && map.net !== undefined && map.vat !== undefined && isFinite(v.net) && isFinite(v.vat) && isFinite(v.tot) && Math.abs(v.net + v.vat - v.tot) > 1) f.add('sum');
      if ((isFinite(v.tot) && v.tot <= 0) || (isFinite(v.net) && v.net < 0)) f.add('neg');
      if ((map.no !== undefined && (v.no === '' || v.no == null)) || (map.date !== undefined && !v.date) || (map.party !== undefined && !v.party) || !isFinite(v.tot)) f.add('miss');
      if (isFinite(v.tot) && v.tot >= 10000 && v.tot % 1000 === 0) f.add('round');
      if (v.date && v.date.getDay() === 5) f.add('fri');
      if (v.date && (+v.date < lo || +v.date > hi)) f.add('out');
    });
    // robust outlier on amount (median / MAD of log totals)
    const lt = inv.filter(v => isFinite(v.tot) && v.tot > 0).map(v => Math.log10(v.tot)).sort((a, b) => a - b);
    if (lt.length >= 20) {
      const med = lt[Math.floor(lt.length / 2)], dev = lt.map(x => Math.abs(x - med)).sort((a, b) => a - b), mad = dev[Math.floor(dev.length / 2)] * 1.4826 || 1e-9;
      inv.forEach(v => { if (isFinite(v.tot) && v.tot > 0 && (Math.log10(v.tot) - med) / mad > 3.5) v.flags.add('amt'); });
    }
    // isolation forest on numeric profile
    const ok = inv.filter(v => isFinite(v.tot) && v.tot > 0);
    if (ok.length >= 30) {
      const X = ok.map(v => [
        Math.log10(v.tot + 1),
        isFinite(v.vat) && v.net > 0 ? v.vat / v.net : 0.14,
        v.date ? v.date.getDate() : 15,
        v.date ? v.date.getDay() : 3,
        v.party ? Math.log10(partyC.get(v.party) + 1) : 0,
      ]);
      const s = iforest(X);
      const sorted = [...s].sort((a, b) => b - a), cut = Math.max(0.56, sorted[Math.floor(sorted.length * sens)] || 1);
      ok.forEach((v, k) => { v.ml = s[k]; if (s[k] >= cut) v.flags.add('ml'); });
    }
    inv.forEach(v => { v.score = Math.min(100, [...v.flags].reduce((a, k) => a + R[k][1], 0)); });
    // numbering gaps
    const nums = [...noC.keys()].map(k => k.match(/(\d+)\s*$/)).filter(Boolean).map(m => +m[1]).sort((a, b) => a - b);
    let gaps = 0; for (let k = 1; k < nums.length; k++) { const d = nums[k] - nums[k - 1]; if (d > 1 && d < 1000) gaps += d - 1; }
    result = { inv, gaps, numbered: nums.length > inv.length * 0.8 };
    render();
  }

  const level = s => s >= 50 ? ['hi', tr('مرتفع', 'High', '高')] : s >= 25 ? ['md', tr('متوسط', 'Medium', '中')] : ['lo', tr('منخفض', 'Low', '低')];

  function render() {
    const { inv, gaps, numbered } = result;
    const MINOR = ['fri', 'round'];
    const flagged = inv.filter(v => [...v.flags].some(k => !MINOR.includes(k)) || v.flags.size >= 2).sort((a, b) => b.score - a.score);
    const total = inv.reduce((a, v) => a + (isFinite(v.tot) ? v.tot : 0), 0);
    const fv = flagged.reduce((a, v) => a + (isFinite(v.tot) ? v.tot : 0), 0);
    const hi = flagged.filter(v => v.score >= 50).length;
    const byK = Object.keys(R).map(k => [k, inv.filter(v => v.flags.has(k)).length]).filter(x => x[1]);
    const mx = Math.max(1, ...byK.map(x => x[1]));
    $('.inv-out').innerHTML = `
      <div class="inv-kpis">
        <div><b>${fmt(inv.length)}</b><span>${tr('فاتورة تم فحصها', 'invoices reviewed', '张发票已检查')}</span></div>
        <div><b>${fmt(flagged.length)}</b><span>${tr('فاتورة تحتاج مراجعة', 'invoices to review', '张发票需复核')}</span></div>
        <div><b>${fmt(hi)}</b><span>${tr('درجة خطر مرتفعة', 'high risk', '高风险')}</span></div>
        <div><b>${inv.length ? fmt(fv / (total || 1) * 100) : 0}%</b><span>${tr('من قيمة الفواتير', 'of invoice value', '占发票金额')}</span></div>
      </div>
      ${numbered && gaps ? `<p class="inv-gap">${tr('توجد فجوات في تسلسل أرقام الفواتير: ', 'There are gaps in the invoice numbering: ', '发票编号存在断号：')}<b>${fmt(gaps)}</b> ${tr('رقم مفقود.', 'missing numbers.', '个号码缺失。')}</p>` : ''}
      <div class="inv-bars">${byK.map(([k, n]) => `<div class="ib"><span>${R[k][0]}</span><i style="--w:${n / mx * 100}%"></i><b>${fmt(n)}</b></div>`).join('') || `<p>${tr('لم تظهر ملاحظات على الفواتير.', 'No findings on the invoices.', '未发现问题。')}</p>`}</div>
      <div class="inv-actions">
        <button class="btn gold" type="button" id="inv-print">${tr('طباعة التقرير', 'Print the report', '打印报告')}</button>
        <button class="btn line" type="button" id="inv-xlsx">${tr('تصدير Excel', 'Export to Excel', '导出 Excel')}</button>
      </div>
      <div class="tblw"><table class="tbl inv-tbl">
        <thead><tr><th>${tr('الصف', 'Row', '行')}</th><th>${tr('رقم الفاتورة', 'Invoice', '发票号')}</th><th>${tr('التاريخ', 'Date', '日期')}</th><th>${tr('العميل', 'Customer', '客户')}</th><th>${tr('الإجمالي', 'Total', '合计')}</th><th>${tr('الخطر', 'Risk', '风险')}</th><th>${tr('الملاحظات', 'Findings', '问题')}</th></tr></thead>
        <tbody>${flagged.slice(0, 500).map(v => { const [c, l] = level(v.score); return `<tr><td>${v.row}</td><td>${esc(v.no ?? '—')}</td><td>${dstr(v.date)}</td><td>${esc(v.party || '—')}</td><td>${fmt(v.tot)}</td><td><span class="rk ${c}">${l} · ${v.score}</span></td><td>${[...v.flags].map(k => R[k][0]).join(AR ? '، ' : (ZH ? '；' : '; '))}</td></tr>`; }).join('')}</tbody>
      </table></div>
      ${flagged.length > 500 ? `<p class="fnote">${tr('يعرض الجدول أعلى 500 فاتورة خطرا، والتصدير يشمل الكل.', 'The table shows the 500 highest-risk invoices; the export includes all of them.', '表格显示风险最高的 500 张发票，导出包含全部。')}</p>` : ''}
      <p class="disc">${tr('النتائج مؤشرات لتوجيه المراجعة وليست حكما نهائيا على صحة الفواتير.', 'Results point the review to where it is needed; they are not a final judgement on the invoices.', '结果仅用于指引复核方向，并非对发票的最终结论。')}</p>`;
    $('#inv-print').addEventListener('click', () => window.print());
    $('#inv-xlsx').addEventListener('click', () => exportX(flagged));
    $('.inv-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function exportX(list) {
    const X = await loadXL();
    const data = list.map(v => ({
      [tr('الصف', 'Row', '行')]: v.row, [tr('رقم الفاتورة', 'Invoice', '发票号')]: v.no ?? '', [tr('التاريخ', 'Date', '日期')]: v.date || '',
      [tr('العميل', 'Customer', '客户')]: v.party, [tr('القيمة قبل الضريبة', 'Net', '税前金额')]: isFinite(v.net) ? v.net : '',
      [tr('الضريبة', 'VAT', '税额')]: isFinite(v.vat) ? v.vat : '', [tr('الإجمالي', 'Total', '合计')]: isFinite(v.tot) ? v.tot : '',
      [tr('درجة الخطر', 'Risk score', '风险分')]: v.score, [tr('الملاحظات', 'Findings', '问题')]: [...v.flags].map(k => R[k][0]).join(' | '),
    }));
    const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.json_to_sheet(data), 'Review');
    X.writeFile(wb, 'invoice-review.xlsx');
  }

  async function sample() {
    const X = await loadXL();
    const names = ['شركة النور للتجارة', 'مؤسسة الفتح', 'شركة القناة للمقاولات', 'مصنع الشروق', 'شركة السلام للتوريدات', 'مكتبة الإسماعيلية', 'شركة البحر الأحمر'];
    let s = 3; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const out = [];
    for (let k = 0; k < 160; k++) {
      const d = new Date(2026, Math.floor(r() * 12), 1 + Math.floor(r() * 27));
      if (d.getDay() === 5) d.setDate(d.getDate() + 1);
      const net = Math.round((2000 + r() * 40000) * 100) / 100, vat = Math.round(net * 14) / 100;
      out.push({ 'رقم الفاتورة': 'INV-' + (1001 + k), 'التاريخ': d, 'العميل': names[Math.floor(r() * names.length)], 'القيمة قبل الضريبة': net, 'ضريبة القيمة المضافة': vat, 'الإجمالي': Math.round((net + vat) * 100) / 100 });
    }
    out[20]['رقم الفاتورة'] = 'INV-1015'; out[40]['ضريبة القيمة المضافة'] = 900; out[60]['الإجمالي'] = 1;
    out[80]['القيمة قبل الضريبة'] = 950000; out[80]['ضريبة القيمة المضافة'] = 133000; out[80]['الإجمالي'] = 1083000;
    out.splice(100, 1);
    const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.json_to_sheet(out, { cellDates: true }), 'Invoices');
    X.writeFile(wb, 'sample-invoices.xlsx');
  }

  const drop = $('.inv-drop'), input = $('#inv-file');
  input.addEventListener('change', () => input.files[0] && readFile(input.files[0]));
  ['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.add('on'); }));
  ['dragleave', 'drop'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.remove('on'); }));
  drop.addEventListener('drop', ev => ev.dataTransfer.files[0] && readFile(ev.dataTransfer.files[0]));
  $('#inv-sample').addEventListener('click', () => sample().catch(() => { $('.inv-msg').textContent = tr('تعذر إنشاء الملف النموذجي.', 'The sample file could not be created.', '无法生成示例文件。'); }));
})();
