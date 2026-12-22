/* GS1 / EGS item codes: check digits, barcodes, structure, e-invoice codes. */
(() => {
  const root = document.getElementById('gs1-app'); if (!root) return;
  const lg = document.documentElement.lang, AR = lg === 'ar', ZH = lg.startsWith('zh');
  const tr = (a, e, z) => AR ? a : (ZH ? z : e);
  const $ = s => root.querySelector(s);
  const digits = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const TYPES = { 8: 'GTIN-8 (EAN-8)', 12: 'GTIN-12 (UPC-A)', 13: 'GTIN-13 (EAN-13)', 14: 'GTIN-14 (ITF-14)' };
  const check = body => { let s = 0; [...body].reverse().forEach((d, i) => { s += +d * (i % 2 ? 1 : 3); }); return (10 - s % 10) % 10; };

  /* ---------- barcode drawing ---------- */
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
  const Rr = L.map(p => [...p].map(b => b === '1' ? '0' : '1').join(''));
  const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  function bitsEAN(code) {
    if (code.length === 12) code = '0' + code;
    if (code.length === 13) {
      const p = PAR[+code[0]]; let b = '101';
      for (let i = 1; i <= 6; i++) b += (p[i - 1] === 'L' ? L : G)[+code[i]];
      b += '01010'; for (let i = 7; i <= 12; i++) b += Rr[+code[i]];
      return { bits: b + '101', guards: [0, 1, 2, 45, 46, 47, 48, 49, 92, 93, 94] };
    }
    let b = '101'; for (let i = 0; i < 4; i++) b += L[+code[i]];
    b += '01010'; for (let i = 4; i < 8; i++) b += Rr[+code[i]];
    return { bits: b + '101', guards: [0, 1, 2, 31, 32, 33, 34, 35, 64, 65, 66] };
  }
  const ITF = ['nnwwn', 'wnnnw', 'nwnnw', 'wwnnn', 'nnwnw', 'wnwnn', 'nwwnn', 'nnnww', 'wnnwn', 'nwnwn'];
  function svgFor(code) {
    const H = 78, pad = 12;
    if (code.length === 14) {
      let els = [], x = pad + 10; const n = 2, w = 5;
      const bar = (wd, dark) => { if (dark) els.push(`<rect x="${x}" y="8" width="${wd}" height="${H}"/>`); x += wd; };
      [n, n, n, n].forEach((wd, i) => bar(wd, i % 2 === 0));
      for (let i = 0; i < 14; i += 2) {
        const a = ITF[+code[i]], b = ITF[+code[i + 1]];
        for (let k = 0; k < 5; k++) { bar(a[k] === 'w' ? w : n, true); bar(b[k] === 'w' ? w : n, false); }
      }
      bar(w, true); bar(n, false); bar(n, true);
      const W = x + pad + 10;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + 34}" width="${W * 1.6}" role="img" aria-label="${code}"><rect width="100%" height="100%" fill="#fff"/><rect x="4" y="4" width="${W - 8}" height="${H + 8}" fill="none" stroke="#000" stroke-width="4"/><g fill="#000">${els.join('')}</g><text x="${W / 2}" y="${H + 28}" font-family="monospace" font-size="15" text-anchor="middle">${code}</text></svg>`;
    }
    const { bits, guards } = bitsEAN(code), m = 2, W = bits.length * m + pad * 2 + 14;
    const rects = [...bits].map((b, i) => b === '1' ? `<rect x="${pad + 10 + i * m}" y="6" width="${m}" height="${H + (guards.includes(i) ? 8 : 0)}"/>` : '').join('');
    let txt;
    const ty = H + 24, mid = c => pad + 10 + c * m;
    if (code.length === 8) txt = `<text x="${mid(17)}" y="${ty}">${code.slice(0, 4)}</text><text x="${mid(50)}" y="${ty}">${code.slice(4)}</text>`;
    else { const c = code.length === 12 ? '0' + code : code; txt = `<text x="${pad + 2}" y="${ty}">${c[0]}</text><text x="${mid(24)}" y="${ty}">${c.slice(1, 7)}</text><text x="${mid(70)}" y="${ty}">${c.slice(7)}</text>`; }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + 32}" width="${W * 1.6}" role="img" aria-label="${code}"><rect width="100%" height="100%" fill="#fff"/><g fill="#000">${rects}</g><g font-family="monospace" font-size="15" text-anchor="middle" fill="#000">${txt}</g></svg>`;
  }

  /* ---------- prefixes (GS1 member organisation that issued the prefix) ---------- */
  const PFX = [
    [0, 19, 'الولايات المتحدة وكندا', 'United States and Canada', '美国和加拿大'], [30, 39, 'الولايات المتحدة (أدوية)', 'United States (drugs)', '美国（药品）'],
    [60, 139, 'الولايات المتحدة وكندا', 'United States and Canada', '美国和加拿大'], [200, 299, 'استخدام داخلي محدود', 'Restricted internal use', '限内部使用'],
    [300, 379, 'فرنسا', 'France', '法国'], [400, 440, 'ألمانيا', 'Germany', '德国'], [450, 459, 'اليابان', 'Japan', '日本'], [490, 499, 'اليابان', 'Japan', '日本'],
    [460, 469, 'روسيا', 'Russia', '俄罗斯'], [500, 509, 'المملكة المتحدة', 'United Kingdom', '英国'], [608, 608, 'البحرين', 'Bahrain', '巴林'],
    [611, 611, 'المغرب', 'Morocco', '摩洛哥'], [613, 613, 'الجزائر', 'Algeria', '阿尔及利亚'], [619, 619, 'تونس', 'Tunisia', '突尼斯'],
    [621, 621, 'سوريا', 'Syria', '叙利亚'], [622, 622, 'مصر', 'Egypt', '埃及'], [624, 624, 'ليبيا', 'Libya', '利比亚'], [625, 625, 'الأردن', 'Jordan', '约旦'],
    [626, 626, 'إيران', 'Iran', '伊朗'], [627, 627, 'الكويت', 'Kuwait', '科威特'], [628, 628, 'السعودية', 'Saudi Arabia', '沙特阿拉伯'], [629, 629, 'الإمارات', 'United Arab Emirates', '阿联酋'],
    [690, 699, 'الصين', 'China', '中国'], [800, 839, 'إيطاليا', 'Italy', '意大利'], [840, 849, 'إسبانيا', 'Spain', '西班牙'],
    [868, 869, 'تركيا', 'Türkiye', '土耳其'], [880, 880, 'كوريا الجنوبية', 'South Korea', '韩国'], [890, 890, 'الهند', 'India', '印度'],
    [977, 977, 'دوريات (ISSN)', 'Periodicals (ISSN)', '期刊（ISSN）'], [978, 979, 'كتب (ISBN)', 'Books (ISBN)', '图书（ISBN）'],
  ];
  const pfxName = p => { const f = PFX.find(([a, b]) => p >= a && p <= b); return f ? tr(f[2], f[3], f[4]) : tr('جهة أخرى من أعضاء GS1', 'Another GS1 member organisation', '其他 GS1 成员组织'); };

  /* ---------- UI ---------- */
  const DATA_URL = new URL('gpc-ar.json', document.currentScript ? document.currentScript.src : location.href).href;
  const tabs = [
    ['search', tr('البحث عن الكود', 'Code search', '编码搜索')],
    ['gen', tr('رقم التحقق والباركود', 'Check digit and barcode', '校验码与条码')],
    ['read', tr('فحص كود وشرح بنيته', 'Check a code and read it', '校验并解读条码')],
    ['egs', tr('كود EGS للفاتورة الإلكترونية', 'EGS code for e-invoicing', '电子发票 EGS 编码')],
    ['learn', tr('دليل التكويد', 'Coding guide', '编码指南')],
  ];
  root.innerHTML = `
    <div class="gtabs" role="tablist">${tabs.map(([k, l], i) => `<button role="tab" type="button" data-t="${k}" aria-selected="${i === 0}">${l}</button>`).join('')}</div>
    <div class="gpanel" data-p="search">
      <div class="gsearch">
        <label class="gs-box"><span class="sr">${tr('ابحث باسم الصنف أو الكود', 'Search by item name or code', '按商品名称或编码搜索')}</span>
          <input id="s-q" type="search" autocomplete="off" placeholder="${tr('اكتب اسم الصنف أو جزءا منه أو رقم الكود، مثل: زيت، أحذية، 10000', 'Type an item name (in Arabic) or a code number, e.g. 10000', '输入商品名称（阿拉伯语）或编码，例如 10000')}"></label>
        <p class="gs-meta" id="s-meta" aria-live="polite"></p>
        <ol class="gs-list" id="s-list"></ol>
        <button class="btn line" type="button" id="s-more" hidden style="color:var(--navy)">${tr('عرض المزيد', 'Show more', '显示更多')}</button>
        <p class="fnote">${tr('أكواد تصنيف المنتجات العالمي GPC (Brick) المستخدمة في منظومة الفاتورة الإلكترونية، ويربط بها كل صنف عند تسجيله بكود GS1 أو EGS. الأسماء بالعربية، ويفضل الرجوع إلى بوابة مصلحة الضرائب لتأكيد الكود قبل التسجيل.', 'GS1 Global Product Classification (GPC brick) codes used in the e-invoicing system; every item registered with a GS1 or EGS code is linked to one. Names are in Arabic; confirm the code on the Tax Authority portal before registering.', '电子发票系统使用的 GS1 全球产品分类（GPC 细类）编码，以 GS1 或 EGS 编码登记的每个商品都需对应一个 GPC 编码。名称为阿拉伯语，登记前请在税务局门户网站确认。')}</p>
      </div>
    </div>
    <div class="gpanel" data-p="gen" hidden>
      <div class="calc">
        <form class="cform" novalidate onsubmit="return false">
          <label>${tr('نوع الكود', 'Code type', '编码类型')}<select id="g-type">${Object.entries(TYPES).map(([n, l]) => `<option value="${n}"${n === '13' ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
          <label><span id="g-lbl"></span><input id="g-body" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="622123456789"></label>
          <p class="fnote">${tr('أدخل الأرقام بدون رقم التحقق الأخير، وتحسبه الأداة وفق طريقة GS1 (أوزان 3 و1).', 'Enter the digits without the final check digit; the tool works it out with the GS1 method (weights 3 and 1).', '输入不含最后一位校验码的数字，工具按 GS1 方法（权重 3 与 1）计算。')}</p>
        </form>
        <div class="cres g-res" aria-live="polite"><div class="big"><span id="g-full">—</span><small>${tr('الكود الكامل', 'Full code', '完整编码')}</small></div><div class="g-bc" id="g-bc"></div><button class="btn line" type="button" id="g-dl" hidden style="color:var(--onN)">${tr('تنزيل الباركود SVG', 'Download barcode (SVG)', '下载条码（SVG）')}</button></div>
      </div>
    </div>
    <div class="gpanel" data-p="read" hidden>
      <div class="calc">
        <form class="cform" novalidate onsubmit="return false">
          <label>${tr('الكود الكامل', 'Full code', '完整编码')}<input id="r-code" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="6221234567890"></label>
          <p class="fnote">${tr('يقبل 8 أو 12 أو 13 أو 14 رقما.', 'Accepts 8, 12, 13 or 14 digits.', '支持 8、12、13 或 14 位数字。')}</p>
        </form>
        <div class="cres" id="r-out" aria-live="polite"><p class="znote">${tr('اكتب الكود لتظهر النتيجة.', 'Type a code to see the result.', '输入编码即可查看结果。')}</p></div>
      </div>
    </div>
    <div class="gpanel" data-p="egs" hidden>
      <div class="calc">
        <form class="cform" novalidate onsubmit="return false">
          <label>${tr('رقم التسجيل الضريبي (9 أرقام)', 'Tax registration number (9 digits)', '税务登记号（9 位）')}<input id="e-rin" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="123456789"></label>
          <label>${tr('الكود الداخلي للصنف', 'Internal item code', '内部商品编码')}<input id="e-int" autocomplete="off" dir="ltr" placeholder="ITEM0001"></label>
          <p class="fnote">${tr('الكود الداخلي من حروف إنجليزية وأرقام، يختاره الممول ولا يتكرر لصنفين.', 'The internal code uses Latin letters and digits, chosen by the taxpayer and unique to each item.', '内部编码由拉丁字母和数字组成，由纳税人自定，每个商品唯一。')}</p>
        </form>
        <div class="cres" aria-live="polite"><div class="big"><span id="e-out" dir="ltr">—</span><small>${tr('كود EGS', 'EGS code', 'EGS 编码')}</small></div><p class="znote" id="e-note"></p><button class="btn line" type="button" id="e-copy" hidden style="color:var(--onN)">${tr('نسخ الكود', 'Copy the code', '复制编码')}</button></div>
      </div>
    </div>
    <div class="gpanel" data-p="learn" hidden>
      <div class="glearn">
        ${[
          [tr('ما هو GTIN؟', 'What is a GTIN?', '什么是 GTIN？'), tr('الرقم العالمي لتعريف المنتج، تصرفه منظمة GS1 للشركات المشتركة فيها. في مصر تصرفه GS1 مصر، ويبدأ عادة بالبادئة 622. يتكون من بادئة الشركة ثم مرجع الصنف ثم رقم تحقق.', 'The global product number, assigned by GS1 to its member companies. In Egypt it is issued by GS1 Egypt and usually starts with prefix 622. It consists of the company prefix, the item reference and a check digit.', '全球贸易项目代码，由 GS1 分配给其成员企业。在埃及由 GS1 埃及发放，通常以前缀 622 开头，由企业前缀、商品项目代码和校验码组成。')],
          [tr('البادئة لا تعني بلد المنشأ', 'The prefix is not the country of origin', '前缀不代表原产国'), tr('أول ثلاثة أرقام تدل على جهة GS1 التي أصدرت البادئة للشركة، لا على مكان التصنيع. منتج مصنوع في الصين قد يحمل كودا يبدأ بـ 622 إذا كان مالك العلامة مسجلا في GS1 مصر.', 'The first three digits show which GS1 organisation issued the prefix, not where the product was made. A product made in China can carry a 622 code if the brand owner is registered with GS1 Egypt.', '前三位表示发放前缀的 GS1 组织，而非生产地。中国生产的商品，如品牌所有者在 GS1 埃及注册，也可使用 622 开头的编码。')],
          [tr('GS1 أم EGS في الفاتورة الإلكترونية؟', 'GS1 or EGS on the e-invoice?', '电子发票用 GS1 还是 EGS？'), tr('تقبل منظومة الفاتورة الإلكترونية نوعين لتكويد الأصناف: كود GS1 للمنتجات التي تحمل باركود عالميا، أو كود EGS الداخلي بصيغة EG-رقم التسجيل-الكود الداخلي. وفي الحالتين يربط الصنف بكود تصنيف GPC المناسب ويسجل على بوابة مصلحة الضرائب قبل استخدامه في الفواتير.', 'The e-invoicing system accepts two ways of coding items: a GS1 code for products that carry a global barcode, or an internal EGS code in the form EG-registration number-internal code. Either way, the item is linked to the right GPC classification code and registered on the Tax Authority portal before it appears on invoices.', '电子发票系统接受两种商品编码方式：带有全球条码商品使用 GS1 编码，或采用 EG-登记号-内部编码 格式的 EGS 内部编码。两种方式都需将商品对应到合适的 GPC 分类代码，并在税务局门户注册后方可用于发票。')],
          [tr('أخطاء شائعة', 'Common mistakes', '常见错误'), tr('تكرار الكود الداخلي لصنفين مختلفين، واختيار تصنيف GPC عام لا يصف الصنف، واستخدام كود GS1 لم يصدر باسم الشركة، وإدخال الأصناف في الفواتير قبل اعتماد تسجيلها.', 'Reusing one internal code for two items, picking a broad GPC class that does not describe the item, using a GS1 code not issued to the company, and invoicing items before their registration is approved.', '两个不同商品使用同一内部编码；选用过于宽泛、不能描述商品的 GPC 分类；使用并非发给本公司的 GS1 编码；商品注册获批前即开具发票。')],
        ].map(([h, p]) => `<article><h3>${h}</h3><p>${p}</p></article>`).join('')}
      </div>
    </div>`;

  root.querySelectorAll('.gtabs button').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('.gtabs button').forEach(x => x.setAttribute('aria-selected', x === b));
    root.querySelectorAll('.gpanel').forEach(p => { p.hidden = p.dataset.p !== b.dataset.t; });
  }));

  let lastSvg = '', lastCode = '';
  const gen = () => {
    const n = +$('#g-type').value, body = digits($('#g-body').value);
    $('#g-lbl').textContent = tr(`أول ${n - 1} رقما`, `First ${n - 1} digits`, `前 ${n - 1} 位数字`);
    if (body.length !== n - 1) {
      $('#g-full').textContent = '—'; $('#g-bc').innerHTML = body ? `<p class="znote">${tr(`أدخلت ${body.length} من ${n - 1} رقما.`, `You entered ${body.length} of ${n - 1} digits.`, `已输入 ${body.length} / ${n - 1} 位。`)}</p>` : ''; $('#g-dl').hidden = true; return;
    }
    lastCode = body + check(body); lastSvg = svgFor(lastCode);
    $('#g-full').textContent = lastCode; $('#g-bc').innerHTML = lastSvg; $('#g-dl').hidden = false;
  };
  ['input', 'change'].forEach(e => { $('#g-type').addEventListener(e, gen); $('#g-body').addEventListener(e, gen); });
  $('#g-dl').addEventListener('click', () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lastSvg], { type: 'image/svg+xml' }));
    a.download = 'barcode-' + lastCode + '.svg'; a.click();
  });
  gen();

  $('#r-code').addEventListener('input', () => {
    const c = digits($('#r-code').value), out = $('#r-out');
    if (!c) { out.innerHTML = `<p class="znote">${tr('اكتب الكود لتظهر النتيجة.', 'Type a code to see the result.', '输入编码即可查看结果。')}</p>`; return; }
    if (![8, 12, 13, 14].includes(c.length)) { out.innerHTML = `<p class="znote">${tr(`عدد الأرقام ${c.length}، والمقبول 8 أو 12 أو 13 أو 14.`, `${c.length} digits; 8, 12, 13 or 14 are accepted.`, `共 ${c.length} 位；仅支持 8、12、13 或 14 位。`)}</p>`; return; }
    const body = c.slice(0, -1), want = check(body), ok = want === +c.slice(-1);
    const c13 = c.length === 12 ? '0' + c : c.length === 14 ? c.slice(1) : c;
    const p3 = c.length === 8 ? null : +c13.slice(0, 3);
    let seg = '';
    if (c.length === 14) seg = `<span class="s0">${c[0]}</span>`;
    if (c.length === 8) seg += `<span class="s1">${c.slice(0, 3)}</span><span class="s2">${c.slice(3, 7)}</span>`;
    else { const s = c.length === 14 ? c.slice(1) : c; const k = c.length === 12 ? 2 : 3; seg += `<span class="s1">${s.slice(0, k)}</span><span class="s2">${s.slice(k, -1)}</span>`; }
    seg += `<span class="s3">${c.slice(-1)}</span>`;
    out.innerHTML = `
      <div class="big"><span class="${ok ? 'okc' : 'badc'}">${ok ? tr('الكود سليم', 'Valid code', '编码有效') : tr('رقم التحقق خطأ', 'Wrong check digit', '校验码错误')}</span><small>${TYPES[c.length]}</small></div>
      <p class="gseg" dir="ltr">${seg}</p>
      <dl class="kv">
        ${c.length === 14 ? `<dt>${tr('مؤشر العبوة', 'Packaging indicator', '包装指示符')}</dt><dd>${c[0]}</dd>` : ''}
        ${p3 !== null ? `<dt>${tr('جهة إصدار البادئة', 'Prefix issued by', '前缀发放机构')}</dt><dd>${pfxName(p3)} (${String(p3).padStart(3, '0')})</dd>` : `<dt>${tr('البادئة', 'Prefix', '前缀')}</dt><dd>${c.slice(0, 3)}</dd>`}
        <dt>${tr('بادئة الشركة ومرجع الصنف', 'Company prefix and item reference', '企业前缀与商品项目代码')}</dt><dd dir="ltr">${c.length === 8 ? c.slice(3, 7) : (c.length === 14 ? c.slice(1) : c).slice(c.length === 12 ? 2 : 3, -1)}</dd>
        <dt>${tr('رقم التحقق', 'Check digit', '校验码')}</dt><dd>${c.slice(-1)}${ok ? '' : ` → ${tr('الصحيح', 'should be', '应为')} ${want}`}</dd>
      </dl>
      <div class="g-bc">${ok ? svgFor(c) : ''}</div>`;
  });

  const egs = () => {
    const rin = digits($('#e-rin').value), raw = $('#e-int').value.trim(), int = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const note = $('#e-note'), out = $('#e-out');
    const probs = [];
    if (rin.length !== 9) probs.push(tr('رقم التسجيل الضريبي 9 أرقام.', 'The tax registration number has 9 digits.', '税务登记号为 9 位数字。'));
    if (!int) probs.push(tr('أدخل الكود الداخلي.', 'Enter the internal code.', '请输入内部编码。'));
    if (raw && raw.toUpperCase().replace(/\s/g, '') !== int) probs.push(tr('حذفنا الرموز والمسافات والحروف غير الإنجليزية من الكود الداخلي.', 'Symbols, spaces and non-Latin letters were removed from the internal code.', '已删除内部编码中的符号、空格及非拉丁字母。'));
    out.textContent = rin.length === 9 && int ? `EG-${rin}-${int}` : '—';
    note.innerHTML = probs.map(esc).join('<br>');
    $('#e-copy').hidden = !(rin.length === 9 && int);
  };
  $('#e-rin').addEventListener('input', egs); $('#e-int').addEventListener('input', egs);
  $('#e-copy').addEventListener('click', () => {
    navigator.clipboard?.writeText($('#e-out').textContent).then(() => { $('#e-copy').textContent = tr('تم النسخ', 'Copied', '已复制'); setTimeout(() => { $('#e-copy').textContent = tr('نسخ الكود', 'Copy the code', '复制编码'); }, 1600); });
  });

  /* ---------- GPC code search ---------- */
  const AN = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
  let DB = null, hits = [], shown = 0;
  const load = () => DB ? Promise.resolve(DB) : fetch(DATA_URL).then(r => r.json()).then(d => (DB = d.map(([c, n]) => [String(c), n, AN(n)])));
  const list = $('#s-list'), meta = $('#s-meta'), more = $('#s-more');
  const row = ([c, n]) => `<li><button type="button" class="gs-copy" data-c="${c}" title="${tr('نسخ الكود', 'Copy the code', '复制编码')}"><b dir="ltr">${c}</b><span class="ic">⧉</span></button><span>${esc(n)}</span></li>`;
  const page = () => { const nx = hits.slice(shown, shown + 60); list.insertAdjacentHTML('beforeend', nx.map(row).join('')); shown += nx.length; more.hidden = shown >= hits.length; };
  const run = () => {
    const q = AN($('#s-q').value).trim();
    list.innerHTML = ''; shown = 0;
    if (q.length < 2) { meta.textContent = DB ? tr(`${DB.length.toLocaleString('ar-EG')} كود متاح للبحث`, `${DB.length.toLocaleString()} codes available`, `共 ${DB.length.toLocaleString()} 个编码`) : ''; more.hidden = true; return; }
    const terms = q.split(/\s+/).filter(Boolean);
    hits = DB.filter(([c, , a]) => terms.every(t => /^\d+$/.test(t) ? c.startsWith(t) || c.includes(t) : a.includes(t)));
    const t0 = terms.find(t => !/^\d+$/.test(t));
    const sc = a => !t0 ? 0 : a.startsWith(t0) || a.startsWith('ال' + t0) ? 0 : new RegExp('(^|[\\s/(–-])(ال)?' + t0.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(a) ? 1 : 2;
    hits.sort((x, y) => t0 ? sc(x[2]) - sc(y[2]) || x[1].length - y[1].length : x[0].localeCompare(y[0]));
    meta.textContent = hits.length ? tr(`عدد النتائج: ${hits.length.toLocaleString('ar-EG')}`, `${hits.length.toLocaleString()} results`, `${hits.length.toLocaleString()} 条结果`) : tr('لا توجد نتائج. جرّب كلمة أقصر أو مرادفا آخر.', 'No results. Try a shorter word or another term (names are in Arabic).', '没有结果。请尝试更短的词或其他说法（名称为阿拉伯语）。');
    page();
  };
  let tm; $('#s-q').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => load().then(run), 140); });
  more.addEventListener('click', page);
  list.addEventListener('click', e => {
    const b = e.target.closest('.gs-copy'); if (!b) return;
    navigator.clipboard?.writeText(b.dataset.c).then(() => { b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 1400); });
  });
  load().then(run).catch(() => { meta.textContent = tr('تعذر تحميل قاعدة الأكواد، أعد تحميل الصفحة.', 'The code list could not load. Reload the page.', '编码数据加载失败，请刷新页面。'); });
})();
