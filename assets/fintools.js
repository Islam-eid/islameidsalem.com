/* Financial tools: project appraisal, ratios, depreciation, net salary. */
(() => {
  const lg = document.documentElement.lang, AR = lg === 'ar', ZH = lg.startsWith('zh');
  const tr = (a, e, z) => AR ? a : (ZH ? z : e);
  const loc = AR ? 'ar-EG' : (ZH ? 'zh-CN' : 'en-US');
  const f2 = v => isFinite(v) ? v.toLocaleString(loc, { maximumFractionDigits: 2 }) : '—';
  const money = v => isFinite(v) ? f2(v) + tr(' جنيه', ' EGP', ' 埃镑') : '—';
  const pct = v => isFinite(v) ? (v * 100).toLocaleString(loc, { maximumFractionDigits: 2 }) + '%' : '—';
  const N = v => { const s = String(v ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,\s٬]/g, '').replace(/[^0-9.\-]/g, ''); const x = parseFloat(s); return isFinite(x) ? x : NaN; };
  const inp = (id, label, ph = '0', extra = '') => `<label>${label}<input id="${id}" inputmode="decimal" autocomplete="off" placeholder="${ph}" ${extra}></label>`;
  const yrs = n => tr(`${f2(n)} سنة`, `${f2(n)} years`, `${f2(n)} 年`);

  /* ================= project appraisal ================= */
  const P = document.getElementById('npv-app');
  if (P) {
    P.innerHTML = `<div class="calc">
      <form class="cform" novalidate onsubmit="return false">
        ${inp('p-inv', tr('الاستثمار المبدئي', 'Initial investment', '初始投资'), '1000000')}
        ${inp('p-rate', tr('معدل الخصم السنوي %', 'Annual discount rate %', '年折现率 %'), '20')}
        <div class="cf-head"><b>${tr('صافي التدفقات النقدية السنوية', 'Annual net cash flows', '年度净现金流')}</b><button class="btn line sm" type="button" id="p-add" style="color:var(--navy)">${tr('إضافة سنة', 'Add a year', '增加一年')}</button></div>
        <div id="p-rows" class="cf-rows"></div>
        <p class="fnote">${tr('اكتب التدفق الصافي لكل سنة، ويمكن أن يكون سالبا.', 'Enter the net flow for each year; it can be negative.', '输入每年的净现金流，可以为负数。')}</p>
      </form>
      <div class="cres" aria-live="polite">
        <div class="big"><span id="p-npv">—</span><small>${tr('صافي القيمة الحالية', 'Net present value (NPV)', '净现值（NPV）')}</small></div>
        <dl class="kv">
          <dt>${tr('معدل العائد الداخلي', 'Internal rate of return (IRR)', '内部收益率（IRR）')}</dt><dd id="p-irr">—</dd>
          <dt>${tr('مؤشر الربحية', 'Profitability index', '盈利指数')}</dt><dd id="p-pi">—</dd>
          <dt>${tr('فترة الاسترداد', 'Payback period', '投资回收期')}</dt><dd id="p-pb">—</dd>
          <dt>${tr('فترة الاسترداد المخصومة', 'Discounted payback', '折现回收期')}</dt><dd id="p-dpb">—</dd>
        </dl>
        <p class="znote" id="p-verdict"></p>
        <div class="cf-chart" id="p-chart"></div>
      </div></div>`;
    const rows = P.querySelector('#p-rows');
    const addRow = v => {
      const n = rows.children.length + 1, d = document.createElement('div'); d.className = 'cf-row';
      d.innerHTML = `<span>${tr('السنة', 'Year', '第')} ${n}${ZH ? ' 年' : ''}</span><input inputmode="decimal" autocomplete="off" placeholder="0" value="${v ?? ''}"><button type="button" aria-label="${tr('حذف', 'Remove', '删除')}">×</button>`;
      d.querySelector('button').addEventListener('click', () => { d.remove(); [...rows.children].forEach((r, i) => { r.firstChild.textContent = `${tr('السنة', 'Year', '第')} ${i + 1}${ZH ? ' 年' : ''}`; }); calc(); });
      d.querySelector('input').addEventListener('input', calc); rows.appendChild(d);
    };
    [300000, 350000, 400000, 400000, 450000].forEach(addRow);
    P.querySelector('#p-add').addEventListener('click', () => { addRow(''); rows.lastChild.querySelector('input').focus(); });
    ['p-inv', 'p-rate'].forEach(id => P.querySelector('#' + id).addEventListener('input', calc));
    P.querySelector('#p-inv').value = '1000000'; P.querySelector('#p-rate').value = '20';
    function calc() {
      const I = N(P.querySelector('#p-inv').value), r = N(P.querySelector('#p-rate').value) / 100;
      const cf = [...rows.querySelectorAll('input')].map(i => N(i.value) || 0);
      const $ = id => P.querySelector('#' + id);
      if (!(I > 0) || !isFinite(r) || !cf.length) { ['p-npv', 'p-irr', 'p-pi', 'p-pb', 'p-dpb'].forEach(i => { $(i).textContent = '—'; }); $('p-verdict').textContent = ''; $('p-chart').innerHTML = ''; return; }
      const npvAt = k => cf.reduce((a, c, t) => a + c / Math.pow(1 + k, t + 1), -I);
      const npv = npvAt(r), pv = npv + I;
      let irr = NaN, lo = -0.99, hi = 10;
      if (npvAt(lo) * npvAt(hi) < 0) { for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; (npvAt(lo) * npvAt(m) <= 0) ? hi = m : lo = m; } irr = (lo + hi) / 2; }
      const pay = disc => { let left = I; for (let t = 0; t < cf.length; t++) { const c = disc ? cf[t] / Math.pow(1 + r, t + 1) : cf[t]; if (c >= left && c > 0) return t + left / c; left -= c; } return NaN; };
      const pb = pay(false), dpb = pay(true);
      $('p-npv').textContent = money(npv); $('p-npv').className = npv >= 0 ? 'okc' : 'badc';
      $('p-irr').textContent = pct(irr); $('p-pi').textContent = f2(pv / I);
      $('p-pb').textContent = isFinite(pb) ? yrs(pb) : tr('لا يسترد خلال المدة', 'Not recovered in the period', '期内无法收回');
      $('p-dpb').textContent = isFinite(dpb) ? yrs(dpb) : tr('لا يسترد خلال المدة', 'Not recovered in the period', '期内无法收回');
      $('p-verdict').textContent = npv >= 0
        ? tr('صافي القيمة الحالية موجب: المشروع يغطي تكلفة رأس المال عند معدل الخصم المستخدم.', 'NPV is positive: the project covers the cost of capital at the rate used.', '净现值为正：按所用折现率，项目可覆盖资本成本。')
        : tr('صافي القيمة الحالية سالب: التدفقات لا تغطي تكلفة رأس المال عند معدل الخصم المستخدم.', 'NPV is negative: the flows do not cover the cost of capital at the rate used.', '净现值为负：按所用折现率，现金流不足以覆盖资本成本。');
      let cum = -I; const pts = [cum, ...cf.map(c => (cum += c))], mx = Math.max(...pts.map(Math.abs)) || 1;
      $('p-chart').innerHTML = `<small>${tr('الرصيد التراكمي للتدفقات', 'Cumulative cash position', '累计现金头寸')}</small><div class="cfb">${pts.map((v, i) => `<i class="${v >= 0 ? 'p' : 'n'}" style="--h:${Math.abs(v) / mx * 100}%" title="${i}: ${f2(v)}"><em>${i}</em></i>`).join('')}</div>`;
    }
    calc();
  }

  /* ================= financial ratios ================= */
  const R = document.getElementById('ratio-app');
  if (R) {
    const F = [
      ['ca', tr('الأصول المتداولة', 'Current assets', '流动资产')], ['cl', tr('الخصوم المتداولة', 'Current liabilities', '流动负债')],
      ['inv', tr('المخزون', 'Inventory', '存货')], ['cash', tr('النقدية وما في حكمها', 'Cash and equivalents', '现金及现金等价物')],
      ['ar', tr('العملاء والمدينون', 'Trade receivables', '应收账款')], ['ta', tr('إجمالي الأصول', 'Total assets', '资产总额')],
      ['tl', tr('إجمالي الالتزامات', 'Total liabilities', '负债总额')], ['eq', tr('حقوق الملكية', 'Equity', '所有者权益')],
      ['rev', tr('صافي المبيعات', 'Net sales', '销售净额')], ['cogs', tr('تكلفة المبيعات', 'Cost of sales', '销售成本')],
      ['op', tr('الربح التشغيلي', 'Operating profit', '营业利润')], ['int', tr('مصروف الفوائد', 'Interest expense', '利息费用')],
      ['np', tr('صافي الربح', 'Net profit', '净利润')],
    ];
    R.innerHTML = `<div class="ratio-wrap"><form class="cform" novalidate onsubmit="return false"><div class="rgrid">${F.map(([k, l]) => inp('r-' + k, l)).join('')}</div>
      <p class="fnote">${tr('اكتب الأرقام من الميزانية وقائمة الدخل لنفس السنة. النسب التي تنقصها أرقام لا تظهر.', 'Enter figures from the balance sheet and income statement for the same year. Ratios missing figures are not shown.', '请填写同一年度资产负债表和利润表中的数字。缺少数据的比率不显示。')}</p></form>
      <div id="r-out" class="rout" aria-live="polite"></div></div>`;
    const G = [
      [tr('السيولة', 'Liquidity', '流动性'), [
        [tr('نسبة التداول', 'Current ratio', '流动比率'), v => v.ca / v.cl, 'x', tr('تقيس قدرة المنشأة على سداد التزاماتها قصيرة الأجل؛ وتعد بين 1.5 و2 مريحة في كثير من الأنشطة.', 'Ability to meet short-term obligations; 1.5 to 2 is comfortable in many sectors.', '衡量偿还短期债务的能力；许多行业 1.5 至 2 较为稳妥。')],
        [tr('نسبة السيولة السريعة', 'Quick ratio', '速动比率'), v => (v.ca - v.inv) / v.cl, 'x', tr('تستبعد المخزون؛ وأقل من 1 يعني الاعتماد على بيع المخزون للسداد.', 'Excludes inventory; below 1 means relying on selling stock to pay.', '剔除存货；低于 1 表示需依赖出售存货偿债。')],
        [tr('نسبة النقدية', 'Cash ratio', '现金比率'), v => v.cash / v.cl, 'x', tr('الجزء من الالتزامات المتداولة الذي يمكن سداده فورا.', 'The share of current liabilities that can be paid at once.', '可立即偿付的流动负债比例。')]]],
      [tr('الربحية', 'Profitability', '盈利能力'), [
        [tr('هامش مجمل الربح', 'Gross margin', '毛利率'), v => (v.rev - v.cogs) / v.rev, '%', tr('ما يتبقى من كل جنيه مبيعات بعد تكلفة البضاعة.', 'What is left of each pound of sales after the cost of goods.', '每单位销售额扣除销售成本后的剩余。')],
        [tr('هامش الربح التشغيلي', 'Operating margin', '营业利润率'), v => v.op / v.rev, '%', tr('كفاءة التشغيل قبل الفوائد والضرائب.', 'Operating efficiency before interest and tax.', '扣除利息和税前的经营效率。')],
        [tr('هامش صافي الربح', 'Net margin', '净利率'), v => v.np / v.rev, '%', tr('الربح النهائي من كل جنيه مبيعات.', 'Final profit on each pound of sales.', '每单位销售额的最终利润。')],
        [tr('العائد على الأصول', 'Return on assets', '资产收益率'), v => v.np / v.ta, '%', tr('كفاءة استخدام الأصول في تحقيق الربح.', 'How well assets generate profit.', '资产创造利润的效率。')],
        [tr('العائد على حقوق الملكية', 'Return on equity', '净资产收益率'), v => v.np / v.eq, '%', tr('ما يحققه الملاك على أموالهم المستثمرة.', 'What owners earn on the money they invested.', '所有者投入资金的回报。')]]],
      [tr('النشاط', 'Activity', '营运能力'), [
        [tr('معدل دوران الأصول', 'Asset turnover', '总资产周转率'), v => v.rev / v.ta, 'x', tr('المبيعات المحققة لكل جنيه من الأصول.', 'Sales generated by each pound of assets.', '每单位资产产生的销售额。')],
        [tr('معدل دوران المخزون', 'Inventory turnover', '存货周转率'), v => v.cogs / v.inv, 'x', tr('عدد مرات بيع المخزون وتجديده خلال السنة.', 'How many times inventory is sold and replaced in the year.', '一年内存货售出并补充的次数。')],
        [tr('متوسط فترة التخزين', 'Days in inventory', '存货周转天数'), v => 365 * v.inv / v.cogs, 'd', tr('عدد الأيام التي يبقى فيها المخزون قبل بيعه.', 'Days inventory is held before it is sold.', '存货售出前平均持有天数。')],
        [tr('متوسط فترة التحصيل', 'Days sales outstanding', '应收账款周转天数'), v => 365 * v.ar / v.rev, 'd', tr('متوسط عدد الأيام لتحصيل مستحقات العملاء.', 'Average days to collect from customers.', '收回客户款项的平均天数。')]]],
      [tr('الرفع المالي', 'Leverage', '偿债能力'), [
        [tr('نسبة الالتزامات إلى حقوق الملكية', 'Debt to equity', '负债权益比'), v => v.tl / v.eq, 'x', tr('اعتماد المنشأة على أموال الغير مقارنة بأموال الملاك.', 'Reliance on outside money compared with owners\' money.', '外部资金相对所有者资金的依赖程度。')],
        [tr('نسبة المديونية', 'Debt ratio', '资产负债率'), v => v.tl / v.ta, '%', tr('نسبة الأصول الممولة بالالتزامات.', 'The share of assets financed by liabilities.', '由负债提供资金的资产比例。')],
        [tr('تغطية الفوائد', 'Interest cover', '利息保障倍数'), v => v.op / v.int, 'x', tr('عدد مرات تغطية الربح التشغيلي لمصروف الفوائد؛ وأقل من 1.5 مؤشر ضغط.', 'Times operating profit covers interest; below 1.5 signals strain.', '营业利润覆盖利息的倍数；低于 1.5 表示压力较大。')]]],
    ];
    const show = (x, u) => !isFinite(x) ? null : u === '%' ? pct(x) : u === 'd' ? tr(`${f2(Math.round(x))} يوم`, `${f2(Math.round(x))} days`, `${f2(Math.round(x))} 天`) : f2(x) + (AR ? ' مرة' : ZH ? ' 倍' : 'x');
    const calc = () => {
      const v = {}; F.forEach(([k]) => { v[k] = N(R.querySelector('#r-' + k).value); });
      const html = G.map(([g, items]) => {
        const rows = items.map(([n, fn, u, d]) => { let x; try { x = fn(v); } catch { x = NaN; } const s = show(x, u); return s ? `<li><div><b>${n}</b><small>${d}</small></div><span>${s}</span></li>` : ''; }).join('');
        return rows ? `<section><h3>${g}</h3><ul>${rows}</ul></section>` : '';
      }).join('');
      R.querySelector('#r-out').innerHTML = html || `<p class="znote">${tr('اكتب الأرقام لتظهر النسب.', 'Enter figures to see the ratios.', '输入数字即可查看比率。')}</p>`;
    };
    R.querySelectorAll('input').forEach(i => i.addEventListener('input', calc)); calc();
  }

  /* ================= depreciation ================= */
  const D = document.getElementById('dep-app');
  if (D) {
    D.innerHTML = `<div class="calc">
      <form class="cform" novalidate onsubmit="return false">
        ${inp('d-cost', tr('تكلفة الأصل', 'Asset cost', '资产原值'), '500000')}
        ${inp('d-salv', tr('القيمة التخريدية', 'Residual value', '残值'), '50000')}
        ${inp('d-life', tr('العمر الإنتاجي بالسنوات', 'Useful life in years', '使用年限（年）'), '5')}
        <label>${tr('طريقة الإهلاك', 'Method', '折旧方法')}<select id="d-m">
          <option value="sl">${tr('القسط الثابت', 'Straight line', '直线法')}</option>
          <option value="ddb">${tr('القسط المتناقص المضاعف', 'Double declining balance', '双倍余额递减法')}</option>
          <option value="db">${tr('القسط المتناقص بنسبة ثابتة', 'Declining balance at a fixed rate', '固定比率余额递减法')}</option>
          <option value="syd">${tr('مجموع أرقام السنوات', 'Sum of the years\' digits', '年数总和法')}</option></select></label>
        <label id="d-rate-w" hidden>${tr('نسبة الإهلاك السنوية %', 'Annual rate %', '年折旧率 %')}<input id="d-rate" inputmode="decimal" placeholder="25"></label>
      </form>
      <div class="cres" aria-live="polite">
        <div class="big"><span id="d-first">—</span><small>${tr('إهلاك السنة الأولى', 'First-year depreciation', '第一年折旧')}</small></div>
        <table class="tbl dark"><thead><tr><th>${tr('السنة', 'Year', '年度')}</th><th>${tr('الإهلاك', 'Depreciation', '折旧额')}</th><th>${tr('مجمع الإهلاك', 'Accumulated', '累计折旧')}</th><th>${tr('القيمة الدفترية', 'Book value', '账面价值')}</th></tr></thead><tbody id="d-rows"></tbody></table>
      </div></div>`;
    const $ = id => D.querySelector('#' + id);
    $('d-cost').value = 500000; $('d-salv').value = 50000; $('d-life').value = 5;
    const calc = () => {
      const C = N($('d-cost').value), S = N($('d-salv').value) || 0, L = Math.round(N($('d-life').value)), m = $('d-m').value;
      $('d-rate-w').hidden = m !== 'db';
      if (!(C > 0) || !(L >= 1) || L > 100 || S >= C) { $('d-first').textContent = '—'; $('d-rows').innerHTML = ''; return; }
      const out = []; let bv = C, acc = 0;
      for (let y = 1; y <= L; y++) {
        let d;
        if (m === 'sl') d = (C - S) / L;
        else if (m === 'syd') d = (C - S) * (L - y + 1) / (L * (L + 1) / 2);
        else {
          const rate = m === 'ddb' ? 2 / L : (N($('d-rate').value) || 0) / 100;
          d = bv * rate;
          if (m === 'ddb') d = Math.max(d, (bv - S) / (L - y + 1));
          if (y === L) d = bv - S;
        }
        d = Math.max(0, Math.min(d, bv - S)); acc += d; bv -= d; out.push([y, d, acc, bv]);
      }
      $('d-first').textContent = money(out[0][1]);
      $('d-rows').innerHTML = out.map(r => `<tr><td>${f2(r[0])}</td><td>${f2(r[1])}</td><td>${f2(r[2])}</td><td>${f2(r[3])}</td></tr>`).join('');
    };
    D.querySelectorAll('input,select').forEach(i => { i.addEventListener('input', calc); i.addEventListener('change', calc); }); calc();
  }

  /* ================= net salary ================= */
  const S = document.getElementById('net-app');
  if (S) {
    const MIN = 2700, MAX = 16700, EE = 0.11, ER = 0.1875;  // Law 148/2019, limits from 1 January 2026
    S.innerHTML = `<div class="calc">
      <form class="cform" novalidate onsubmit="return false">
        ${inp('n-gross', tr('إجمالي المرتب الشهري', 'Gross monthly salary', '月工资总额'), '15000')}
        ${inp('n-ins', tr('أجر الاشتراك التأميني (اختياري)', 'Insurable wage (optional)', '社保缴费工资（可选）'), tr('يساوي الإجمالي إن ترك فارغا', 'Equals the gross if left empty', '留空则等于工资总额'))}
        <label class="chk"><input type="checkbox" id="n-insured" checked> ${tr('مؤمن عليه في التأمينات الاجتماعية', 'Covered by social insurance', '已参加社会保险')}</label>
        <p class="fnote">${tr('حصة العامل 11% وحصة صاحب العمل 18.75% من أجر الاشتراك، في حدود 2,700 و16,700 جنيه شهريا من أول يناير 2026. الضريبة وفق القانون 7 لسنة 2024 مع الإعفاء الشخصي 20,000 جنيه سنويا.', 'Employee share 11% and employer share 18.75% of the insurable wage, between EGP 2,700 and 16,700 a month from 1 January 2026. Tax under Law 7 of 2024 with the EGP 20,000 annual personal exemption.', '员工承担 11%、雇主承担 18.75%，按社保缴费工资计算，自 2026 年 1 月 1 日起每月介于 2,700 至 16,700 埃镑。个税按 2024 年第 7 号法律计算，个人年免税额 20,000 埃镑。')}</p>
      </form>
      <div class="cres" aria-live="polite">
        <div class="big"><span id="n-net">—</span><small>${tr('صافي المرتب الشهري', 'Net monthly salary', '月实发工资')}</small></div>
        <dl class="kv">
          <dt>${tr('حصة العامل في التأمينات', 'Employee social insurance', '员工社保')}</dt><dd id="n-ee">—</dd>
          <dt>${tr('ضريبة كسب العمل الشهرية', 'Monthly salary tax', '月工资个税')}</dt><dd id="n-tax">—</dd>
          <dt>${tr('حصة صاحب العمل في التأمينات', 'Employer social insurance', '雇主社保')}</dt><dd id="n-er">—</dd>
          <dt>${tr('التكلفة الشهرية على صاحب العمل', 'Monthly cost to the employer', '雇主月用工成本')}</dt><dd id="n-cost">—</dd>
        </dl>
      </div></div>`;
    const $ = id => S.querySelector('#' + id);
    $('n-gross').value = 15000;
    const bands = x => {
      if (x <= 600000) return [[0, 40000, 0], [40000, 55000, .10], [55000, 70000, .15], [70000, 200000, .20], [200000, 400000, .225], [400000, Infinity, .25]];
      if (x <= 700000) return [[0, 55000, .10], [55000, 70000, .15], [70000, 200000, .20], [200000, 400000, .225], [400000, Infinity, .25]];
      if (x <= 800000) return [[0, 70000, .15], [70000, 200000, .20], [200000, 400000, .225], [400000, Infinity, .25]];
      if (x <= 900000) return [[0, 200000, .20], [200000, 400000, .225], [400000, Infinity, .25]];
      if (x <= 1200000) return [[0, 400000, .225], [400000, Infinity, .25]];
      return [[0, 1200000, .25], [1200000, Infinity, .275]];
    };
    const tax = base => { if (base <= 0) return 0; base = Math.floor(base / 10) * 10; return bands(base).reduce((a, [f, t, r]) => a + Math.max(0, Math.min(base, t) - f) * r, 0); };
    const calc = () => {
      const g = N($('n-gross').value);
      if (!(g > 0)) { ['n-net', 'n-ee', 'n-tax', 'n-er', 'n-cost'].forEach(i => { $(i).textContent = '—'; }); return; }
      const on = $('n-insured').checked, iw = Math.min(MAX, Math.max(MIN, N($('n-ins').value) > 0 ? N($('n-ins').value) : g));
      const ee = on ? iw * EE : 0, er = on ? iw * ER : 0;
      const mt = tax((g - ee) * 12 - 20000) / 12;
      $('n-net').textContent = money(g - ee - mt); $('n-ee').textContent = money(ee); $('n-tax').textContent = money(mt);
      $('n-er').textContent = money(er); $('n-cost').textContent = money(g + er);
    };
    S.querySelectorAll('input').forEach(i => { i.addEventListener('input', calc); i.addEventListener('change', calc); }); calc();
  }
})();
