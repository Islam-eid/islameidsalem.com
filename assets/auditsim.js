/* Audit simulator: six stages of an audit engagement, two decisions each. */
(() => {
  const root = document.getElementById('sim-app'); if (!root) return;
  const lg = document.documentElement.lang, AR = lg === 'ar', ZH = lg.startsWith('zh');
  const T = o => AR ? o[0] : (ZH ? o[2] : o[1]);

  const CASE = [
    'شركة دلتا للصناعات الغذائية شركة ذات مسئولية محدودة بالإسماعيلية، إيراداتها السنوية نحو 80 مليون جنيه وصافي ربحها نحو 6 ملايين جنيه، ويمثل المخزون جزءا كبيرا من أصولها. كلّفتك الشركة بمراجعة قوائمها المالية عن السنة المنتهية في 31 ديسمبر.',
    'Delta Food Industries is a limited liability company in Ismailia with annual revenue of about EGP 80 million and net profit of about EGP 6 million; inventory is a large share of its assets. The company has asked you to audit its financial statements for the year ended 31 December.',
    '三角洲食品工业公司是位于伊斯梅利亚的一家有限责任公司，年收入约 8,000 万埃镑，净利润约 600 万埃镑，存货在资产中占比较大。公司委托你审计其截至 12 月 31 日止年度的财务报表。',
  ];

  const S = [
    { n: ['قبول التكليف', 'Accepting the engagement', '承接业务'], q: [
      { q: ['قبل أن تبدأ أي عمل ميداني في دلتا، ما الخطوة الأساسية؟', 'Before any fieldwork at Delta, what is the essential step?', '在三角洲公司开展任何外勤工作之前，最基本的步骤是什么？'],
        o: [['الاتفاق كتابة على شروط التكليف في خطاب ارتباط بعد التأكد من الاستقلال', 'Agree the terms of the engagement in writing in an engagement letter, after confirming independence', '确认独立性后，以业务约定书书面约定业务条款'],
            ['البدء مباشرة في جرد المخزون لكسب الوقت', 'Start counting inventory straight away to save time', '为节省时间立即开始盘点存货'],
            ['إرسال مسودة تقرير المراجعة للإدارة', 'Send a draft audit report to management', '向管理层发送审计报告草稿'],
            ['طلب كشوف الحسابات من البنوك', 'Ask the banks for account statements', '向银行索取对账单']],
        a: 0, e: ['خطاب الارتباط يحدد مسئوليات المراجع والإدارة ونطاق العمل، ويسبقه التأكد من الاستقلال ومن قدرة المكتب على أداء المهمة.', 'The engagement letter sets out the responsibilities of the auditor and management and the scope of the work; independence and the firm\'s capacity to do the job are checked first.', '业务约定书明确审计师与管理层的责任及工作范围；在此之前需确认独立性及事务所的执业能力。'] },
      { q: ['اكتشفت أن أحد أعضاء فريق المراجعة يملك حصة في دلتا. ما التصرف الصحيح؟', 'You learn that a member of the audit team owns shares in Delta. What is the right action?', '你发现审计团队中有一名成员持有三角洲公司的股份，正确的做法是什么？'],
        o: [['الاستمرار مع الإفصاح عن ذلك في تقرير المراجعة', 'Carry on and disclose it in the audit report', '继续工作，并在审计报告中披露'],
            ['استبعاده من فريق المراجعة وتوثيق الإجراء في ملف المهمة', 'Remove the member from the team and document the action in the file', '将该成员调离审计团队，并在工作底稿中记录'],
            ['تجاهل الأمر لأن الحصة صغيرة', 'Ignore it because the holding is small', '持股较少，可忽略'],
            ['تخفيض الأتعاب لتعويض الأثر', 'Lower the fee to offset the effect', '降低审计收费以抵消影响']],
        a: 1, e: ['الملكية المباشرة في العميل تهدد الاستقلال مهما كان حجمها، ولا يكفي الإفصاح؛ العلاج هو إبعاد العضو وتوثيق ذلك.', 'A direct holding in the client threatens independence whatever its size, and disclosure is not enough; the remedy is to remove the member and document it.', '直接持有客户股份无论多少都会威胁独立性，仅披露不够；应将该成员调离并记录。'] },
    ] },
    { n: ['التخطيط والأهمية النسبية', 'Planning and materiality', '计划与重要性'], q: [
      { q: ['أرباح دلتا مستقرة عبر السنوات. أي أساس أنسب لتحديد الأهمية النسبية للقوائم ككل؟', 'Delta\'s profits are stable over the years. Which basis suits overall materiality best?', '三角洲公司历年利润稳定。确定财务报表整体重要性最合适的基准是什么？'],
        o: [['رأس المال المصدر', 'Issued share capital', '已发行股本'],
            ['عدد العاملين', 'Number of employees', '员工人数'],
            ['نسبة من الربح قبل الضريبة، في حدود 5%', 'A percentage of profit before tax, around 5%', '税前利润的一定比例，约 5%'],
            ['قيمة الأصول الثابتة فقط', 'Fixed assets alone', '仅固定资产']],
        a: 2, e: ['حين يكون الربح مستقرا ومحل اهتمام مستخدمي القوائم، يعد الربح قبل الضريبة أساسا مناسبا، وتستخدم نسبة في حدود 5% في الممارسة الشائعة.', 'When profit is stable and is what users of the statements focus on, profit before tax is a suitable basis; around 5% is common practice.', '当利润稳定且为报表使用者关注的重点时，税前利润是合适的基准，实务中常用约 5%。'] },
      { q: ['قيّمت خطر التحريف في المخزون بأنه مرتفع. كيف يؤثر ذلك على خطة العمل؟', 'You assess the risk of misstatement in inventory as high. How does this affect the plan?', '你评估存货重大错报风险为高。这对审计计划有何影响？'],
        o: [['تقليل الاختبارات لأن الإدارة على دراية بالمشكلة', 'Do fewer tests because management knows about the issue', '因管理层已知悉问题而减少测试'],
            ['زيادة الاختبارات التفصيلية وتوسيع العينات والاقتراب من تاريخ الميزانية', 'Do more detailed tests, larger samples and work closer to the year end', '增加细节测试、扩大样本并更接近资产负债表日执行'],
            ['الاعتماد على إقرار الإدارة بصحة المخزون', 'Rely on management\'s statement that inventory is correct', '依赖管理层关于存货正确的声明'],
            ['لا أثر لتقييم الخطر على الخطة', 'Risk assessment has no effect on the plan', '风险评估对计划没有影响']],
        a: 1, e: ['كلما ارتفع الخطر المقدر قل خطر الاكتشاف المقبول، فيحتاج المراجع أدلة أكثر وأقوى: اختبارات تفصيلية أوسع وتوقيت أقرب لنهاية السنة.', 'The higher the assessed risk, the lower the acceptable detection risk, so the auditor needs more and stronger evidence: wider detailed tests timed closer to the year end.', '评估的风险越高，可接受的检查风险越低，审计师需要更多、更有力的证据：更广的细节测试，时间更接近年末。'] },
    ] },
    { n: ['فهم المنشأة وتقييم المخاطر', 'Understanding the entity and assessing risk', '了解被审计单位与评估风险'], q: [
      { q: ['ارتفعت مبيعات آخر أسبوع في السنة 40% عن المعتاد. على أي خطر يدل ذلك؟', 'Sales in the last week of the year rose 40% above normal. What risk does this suggest?', '年末最后一周的销售额比平时高出 40%，这提示了什么风险？'],
        o: [['خطر في تقييم الأصول الثابتة', 'A risk in valuing fixed assets', '固定资产计价风险'],
            ['خطر في رأس المال', 'A risk in share capital', '股本风险'],
            ['خطر في توقيت الاعتراف بالإيراد وقطع المبيعات', 'A risk in the timing of revenue recognition and sales cut-off', '收入确认时点与销售截止风险'],
            ['لا يدل على خطر', 'It suggests no risk', '不提示任何风险']],
        a: 2, e: ['الارتفاع غير المعتاد قرب نهاية السنة قد يعني تسجيل مبيعات تخص السنة التالية لتحسين النتائج، فهو مؤشر على خطر القطع.', 'An unusual jump near the year end may mean next year\'s sales were booked early to improve results, which points to a cut-off risk.', '年末异常增长可能意味着为改善业绩而提前确认下一年度的销售，提示存在截止风险。'] },
      { q: ['كيف تتعامل معايير المراجعة مع الاعتراف بالإيراد عند تقييم خطر الغش؟', 'How do auditing standards treat revenue recognition when assessing fraud risk?', '在评估舞弊风险时，审计准则如何看待收入确认？'],
        o: [['يفترض أنه ينطوي على خطر غش ما لم يوثق المراجع سببا لاستبعاد ذلك', 'It is presumed to carry a fraud risk unless the auditor documents a reason to rebut it', '除非审计师记录了推翻的理由，否则推定存在舞弊风险'],
            ['يعد منخفض الخطر في الشركات الصناعية', 'It is treated as low risk in manufacturing companies', '在制造企业中视为低风险'],
            ['لا يفحص إلا إذا طلبت الإدارة', 'It is examined only if management asks', '仅在管理层要求时检查'],
            ['يكفي فيه الاستفسار من مدير المبيعات', 'Asking the sales manager is enough', '询问销售经理即可']],
        a: 0, e: ['المعايير تفترض وجود خطر غش في الاعتراف بالإيراد، ومن يرى غير ذلك عليه أن يوثق أسبابه.', 'The standards presume a fraud risk in revenue recognition; an auditor who concludes otherwise must document why.', '审计准则推定收入确认存在舞弊风险；如审计师得出不同结论，须记录理由。'] },
    ] },
    { n: ['الاستجابة للمخاطر وجمع الأدلة', 'Responding to risk and gathering evidence', '应对风险与获取证据'], q: [
      { q: ['ما أقوى دليل على وجود أرصدة العملاء في نهاية السنة؟', 'What is the strongest evidence that customer balances exist at the year end?', '证明年末应收账款余额存在的最有力证据是什么？'],
        o: [['كشف بالأرصدة تعده الإدارة', 'A list of balances prepared by management', '管理层编制的余额清单'],
            ['مصادقات يرسلها المراجع للعملاء وترد إليه مباشرة', 'Confirmations the auditor sends to customers and receives back directly', '由审计师寄发并直接收回的函证'],
            ['استفسار شفهي من المحاسب', 'A verbal enquiry with the accountant', '口头询问会计'],
            ['صور الفواتير الداخلية', 'Copies of internal invoices', '内部发票复印件']],
        a: 1, e: ['الدليل الخارجي الذي يحصل عليه المراجع مباشرة أقوى من الدليل الداخلي ومن الاستفسار.', 'External evidence obtained directly by the auditor is stronger than internal evidence or enquiry.', '审计师直接从外部获取的证据比内部证据或询问更有力。'] },
      { q: ['لاختبار خطر قطع المبيعات الذي لاحظته، ما الإجراء الأنسب؟', 'To test the sales cut-off risk you noticed, which procedure fits best?', '为测试你发现的销售截止风险，最合适的程序是什么？'],
        o: [['قراءة محاضر مجلس المديرين فقط', 'Read the board minutes only', '仅阅读董事会会议纪要'],
            ['إعادة احتساب الإهلاك', 'Recalculate depreciation', '重新计算折旧'],
            ['جرد الخزينة', 'Count the cash', '盘点库存现金'],
            ['مطابقة أذون التسليم بالفواتير قبل نهاية السنة وبعدها بأيام', 'Match delivery notes with invoices for the days before and after the year end', '核对年末前后数日的发货单与发票']],
        a: 3, e: ['اختبار القطع يربط تاريخ خروج البضاعة بتاريخ تسجيل الإيراد في الأيام المحيطة بنهاية السنة.', 'A cut-off test links the date goods left with the date revenue was recorded around the year end.', '截止测试将年末前后货物发出日期与收入入账日期进行核对。'] },
    ] },
    { n: ['إتمام المراجعة', 'Completing the audit', '完成审计'], q: [
      { q: ['بعد نهاية السنة وقبل التقرير أفلس عميل رئيسي كان رصيده قائما في 31 ديسمبر. ما المعالجة؟', 'After the year end and before the report, a major customer with a balance at 31 December goes bankrupt. What is the treatment?', '年末后、报告日前，一名在 12 月 31 日有余额的主要客户破产。应如何处理？'],
        o: [['حدث لاحق يستوجب تعديل القوائم وزيادة مخصص الديون المشكوك فيها', 'An adjusting subsequent event: amend the statements and increase the allowance for doubtful debts', '调整事项：修改报表并增加坏账准备'],
            ['يتجاهل لأنه وقع بعد تاريخ الميزانية', 'Ignore it because it happened after the balance sheet date', '因发生在资产负债表日后而忽略'],
            ['يؤجل إلى قوائم السنة التالية', 'Leave it to next year\'s statements', '留待下一年度报表处理'],
            ['يكتفى بخطاب للعميل', 'Just write to the customer', '仅向客户发函']],
        a: 0, e: ['الإفلاس يكشف عن حالة كانت قائمة في تاريخ الميزانية وهي ضعف قدرة العميل على السداد، فهو حدث معدِّل.', 'The bankruptcy reveals a condition that existed at the balance sheet date, the customer\'s weak ability to pay, so it is an adjusting event.', '破产揭示了资产负债表日已存在的情况，即客户偿付能力不足，因此属于调整事项。'] },
      { q: ['ما دور خطاب إقرارات الإدارة؟', 'What is the role of the management representation letter?', '管理层声明书的作用是什么？'],
        o: [['يغني عن المصادقات والجرد', 'It replaces confirmations and counts', '可替代函证和盘点'],
            ['دليل مكمل لا يغني عن الأدلة الكافية الأخرى', 'Supporting evidence that does not replace other sufficient evidence', '补充证据，不能替代其他充分的证据'],
            ['إجراء اختياري حسب رغبة الإدارة', 'An optional step at management\'s choice', '由管理层自愿决定的可选程序'],
            ['يوقعه المراجع ويرسله للإدارة', 'The auditor signs it and sends it to management', '由审计师签署后发给管理层']],
        a: 1, e: ['الإقرارات المكتوبة مطلوبة لكنها لا تكفي وحدها ولا تحل محل الإجراءات اللازمة لجمع الأدلة.', 'Written representations are required but are not enough on their own and do not replace the procedures needed to gather evidence.', '书面声明是必要的，但单独不足以构成充分证据，也不能替代必要的审计程序。'] },
    ] },
    { n: ['تقرير المراجعة', 'The audit report', '审计报告'], q: [
      { q: ['رفضت الإدارة تصحيح تحريف جوهري في تقييم المخزون، لكنه محصور في هذا البند. ما الرأي؟', 'Management refuses to correct a material misstatement in inventory valuation, confined to that item. What opinion?', '管理层拒绝更正存货计价中的重大错报，但仅限于该项目。应发表何种意见？'],
        o: [['رأي غير متحفظ', 'Unmodified opinion', '无保留意见'],
            ['رأي عكسي', 'Adverse opinion', '否定意见'],
            ['رأي متحفظ', 'Qualified opinion', '保留意见'],
            ['الامتناع عن إبداء الرأي', 'Disclaimer of opinion', '无法表示意见']],
        a: 2, e: ['التحريف جوهري لكنه غير منتشر في القوائم، فيصدر المراجع رأيا متحفظا.', 'The misstatement is material but not pervasive, so the auditor issues a qualified opinion.', '错报重大但不具有广泛性，因此发表保留意见。'] },
      { q: ['لم تتمكن من حضور جرد المخزون الذي يمثل 60% من الأصول ولا توجد إجراءات بديلة. ما الرأي؟', 'You could not attend the count of inventory that is 60% of assets, and no alternative procedures exist. What opinion?', '你无法监盘占资产 60% 的存货，且无替代程序。应发表何种意见？'],
        o: [['الامتناع عن إبداء الرأي', 'Disclaimer of opinion', '无法表示意见'],
            ['رأي متحفظ', 'Qualified opinion', '保留意见'],
            ['رأي غير متحفظ مع فقرة لفت انتباه', 'Unmodified opinion with an emphasis of matter', '带强调事项段的无保留意见'],
            ['رأي عكسي', 'Adverse opinion', '否定意见']],
        a: 0, e: ['عدم القدرة على الحصول على أدلة بشأن بند جوهري ومنتشر يؤدي إلى الامتناع عن إبداء الرأي، لأن المراجع لا يعرف هل يوجد تحريف أم لا.', 'Being unable to obtain evidence on a material and pervasive item leads to a disclaimer, because the auditor cannot tell whether a misstatement exists.', '无法就重大且具有广泛性的项目获取证据时，应发表无法表示意见，因为审计师无法判断是否存在错报。'] },
    ] },
  ];

  const total = S.reduce((a, s) => a + s.q.length, 0);
  let si = 0, qi = 0, ans = [];
  const L = ['أ', 'ب', 'ج', 'د'], LE = ['A', 'B', 'C', 'D'];
  const pos = () => S.slice(0, si).reduce((a, s) => a + s.q.length, 0) + qi;

  function steps() {
    return `<ol class="sim-steps">${S.map((s, i) => `<li class="${i < si ? 'done' : i === si ? 'now' : ''}"><span>${i + 1}</span><b>${T(s.n)}</b></li>`).join('')}</ol>`;
  }
  function start() {
    root.innerHTML = `<div class="sim-card sim-intro">
      <h2>${T(['حالة المراجعة', 'The audit case', '审计案例'])}</h2><p>${T(CASE)}</p>
      <p class="fnote">${T(['ستمر بست مراحل، في كل مرحلة قراران. بعد كل إجابة ترى الشرح، وفي النهاية تقييمك.', 'You will go through six stages with two decisions each. After every answer you see the explanation, and at the end your assessment.', '你将经历六个阶段，每个阶段两个决策。每次作答后可看到解析，最后获得评估结果。'])}</p>
      <button class="btn gold" type="button" id="sim-go">${T(['ابدأ المحاكاة', 'Start the simulation', '开始模拟'])}</button></div>`;
    root.querySelector('#sim-go').addEventListener('click', () => { si = 0; qi = 0; ans = []; ask(); });
  }
  function ask() {
    const s = S[si], q = s.q[qi];
    root.innerHTML = steps() + `<div class="sim-card">
      <div class="sim-meta"><span>${T(['المرحلة', 'Stage', '阶段'])} ${si + 1}: ${T(s.n)}</span><span>${pos() + 1} / ${total}</span></div>
      <div class="sim-bar"><i style="width:${pos() / total * 100}%"></i></div>
      <h2>${T(q.q)}</h2>
      <div class="sim-opts">${q.o.map((o, i) => `<button type="button" data-i="${i}"><span>${AR ? L[i] : LE[i]}</span>${T(o)}</button>`).join('')}</div>
      <div class="sim-fb" aria-live="polite"></div></div>`;
    root.querySelectorAll('.sim-opts button').forEach(b => b.addEventListener('click', () => pick(+b.dataset.i)));
    root.querySelector('.sim-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function pick(i) {
    const q = S[si].q[qi], ok = i === q.a;
    ans.push({ s: si, ok });
    root.querySelectorAll('.sim-opts button').forEach(b => {
      b.disabled = true; const k = +b.dataset.i;
      if (k === q.a) b.classList.add('right'); else if (k === i) b.classList.add('wrong');
    });
    const last = si === S.length - 1 && qi === S[si].q.length - 1;
    root.querySelector('.sim-fb').innerHTML = `<p class="${ok ? 'okc' : 'badc'}"><b>${ok ? T(['إجابة صحيحة', 'Correct', '回答正确']) : T(['إجابة غير صحيحة', 'Not correct', '回答错误'])}</b></p><p>${T(q.e)}</p>
      <button class="btn gold" type="button" id="sim-next">${last ? T(['عرض التقييم', 'See the assessment', '查看评估']) : T(['التالي', 'Next', '下一题'])}</button>`;
    root.querySelector('#sim-next').addEventListener('click', () => {
      if (last) return finish();
      qi++; if (qi >= S[si].q.length) { si++; qi = 0; } ask();
    });
  }
  function finish() {
    const right = ans.filter(a => a.ok).length, p = Math.round(right / total * 100);
    const lvl = p >= 85 ? T(['ممتاز: قراراتك متسقة مع معايير المراجعة', 'Excellent: your decisions are in line with the auditing standards', '优秀：你的决策符合审计准则'])
      : p >= 65 ? T(['جيد: راجع المراحل التي أخطأت فيها', 'Good: review the stages where you went wrong', '良好：请复习答错的阶段'])
      : T(['يحتاج إلى مراجعة: أعد قراءة الشروح ثم كرر المحاكاة', 'Needs review: read the explanations again and repeat the simulation', '需加强：请重读解析后再次模拟']);
    root.innerHTML = `<div class="sim-card sim-end">
      <div class="sim-score" style="--p:${p}"><b>${p}%</b><small>${right} / ${total}</small></div>
      <h2>${lvl}</h2>
      <ul class="sim-res">${S.map((s, i) => { const r = ans.filter(a => a.s === i && a.ok).length; return `<li><span>${T(s.n)}</span><b class="${r === s.q.length ? 'okc' : r ? '' : 'badc'}">${r} / ${s.q.length}</b></li>`; }).join('')}</ul>
      <button class="btn gold" type="button" id="sim-again">${T(['إعادة المحاكاة', 'Run it again', '重新模拟'])}</button></div>`;
    root.querySelector('#sim-again').addEventListener('click', () => { si = 0; qi = 0; ans = []; ask(); });
  }
  start();
})();
