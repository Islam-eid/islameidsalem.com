/* Office assistant: guided questions with reviewed answers, hand-off to WhatsApp. */
(() => {
  const lg = document.documentElement.lang, AR = lg === 'ar', ZH = lg.startsWith('zh');
  const T = o => AR ? o[0] : (ZH ? o[2] : o[1]);
  const UP = AR ? '' : '../';            // articles live in the Arabic root only
  const WA = 'https://wa.me/201000047857?text=';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const SVC = id => ({ href: 'service-' + id + '.html', label: ['صفحة الخدمة', 'Service page', '服务页面'] });
  const TOOL = (href, l) => ({ href, label: l });
  const ART = (slug) => ({ href: UP + 'article-' + slug + '.html', label: ['اقرأ المقال', 'Read the article (Arabic)', '阅读文章（阿拉伯语）'] });

  const C = [
    { id: 'form', icon: '', n: ['تأسيس الشركات والسجلات', 'Company formation and registers', '公司设立与登记'], q: [
      { q: ['ما الأشكال القانونية المتاحة لتأسيس شركة في مصر؟', 'Which legal forms can I use to set up a business in Egypt?', '在埃及设立企业有哪些法律形式？'],
        a: ['أشهرها: المنشأة الفردية، وشركة الشخص الواحد، والشركة ذات المسئولية المحدودة، وشركات الأشخاص (التضامن والتوصية البسيطة)، وشركة المساهمة. ويتحدد الأنسب حسب عدد الشركاء ورأس المال وطبيعة النشاط ومدى المسئولية التي يتحملها الشريك.', 'The most common are the sole proprietorship, the one-person company, the limited liability company, partnerships (general and limited) and the joint stock company. The right choice depends on the number of partners, the capital, the activity and how far each partner\'s liability should extend.', '常见形式包括：个人独资企业、一人有限公司、有限责任公司、合伙企业（普通合伙与有限合伙）以及股份有限公司。选择哪种形式取决于合伙人数量、资本规模、经营活动性质以及合伙人承担责任的范围。'],
        go: [SVC('formation'), ART('llc-formation')] },
      { q: ['ما المستندات المطلوبة للتأسيس؟', 'What documents do I need to set up a company?', '设立公司需要哪些文件？'],
        a: ['صور بطاقات الرقم القومي للشركاء أو لصاحب المنشأة، وعقد إيجار أو تمليك المقر، والاسم التجاري المقترح ونوع النشاط ورأس المال، وشهادة بنكية برأس المال إذا تطلبها الشكل القانوني. وقد تطلب أوراق إضافية حسب النشاط.', 'Copies of the national ID cards of the partners or owner, a lease or ownership contract for the premises, the proposed trade name, activity and capital, and a bank capital certificate where the legal form requires it. Some activities need further papers.', '合伙人或业主的身份证复印件、经营场所的租赁或产权合同、拟用商号、经营范围和注册资本，以及法律形式要求时的银行验资证明。部分行业还需提供其他文件。'],
        go: [SVC('formation')] },
      { q: ['كم يستغرق تأسيس الشركة؟', 'How long does company formation take?', '公司设立需要多长时间？'],
        a: ['تختلف المدة حسب الشكل القانوني ونوع النشاط واكتمال المستندات، وبعد مراجعة بياناتك نحدد لك المدة والخطوات كتابة قبل البدء.', 'It depends on the legal form, the activity and whether the documents are complete. Once we review your details, we set out the steps and timeline in writing before we start.', '所需时间因法律形式、经营活动和文件是否齐全而异。我们审阅您的资料后，会在开始前以书面形式说明步骤和时间安排。'],
        go: [SVC('formation')] },
      { q: ['ليس لدي مقر، فهل يمكنني التأسيس؟', 'I have no premises. Can I still set up a company?', '我没有办公场所，可以设立公司吗？'],
        a: ['نعم، من خلال خدمة المقر الافتراضي التي يقدمها المكتب بالتعاقد مع شركة EnterSoft، وتتيح عنوانا معتمدا للتأسيس والتعامل مع الجهات.', 'Yes, through the virtual office service the office provides under its agreement with EnterSoft, which gives you an approved address for formation and official dealings.', '可以。本事务所与 EnterSoft 合作提供虚拟办公室服务，为您提供可用于公司设立和对外办理事务的认可地址。'],
        go: [SVC('virtual-office')] },
      { q: ['كيف أقيد شركتي في سجل المستوردين أو المصدرين؟', 'How do I register my company as an importer or exporter?', '如何办理进口商或出口商登记？'],
        a: ['يتولى المكتب تجهيز ملف القيد ومتابعته حتى صدور الشهادة، بعد التأكد من استيفاء الشروط المطلوبة للنشاط والشكل القانوني.', 'The office prepares the registration file and follows it through to the certificate, after checking that the requirements for your activity and legal form are met.', '本事务所在核实您的经营活动和法律形式符合要求后，负责准备登记材料并跟进至证书签发。'],
        go: [SVC('trade-registers')] },
      { q: ['هل تساعدون في القيد بالاتحاد المصري لمقاولي التشييد والبناء؟', 'Do you help with registration at the Egyptian Federation for Construction and Building Contractors?', '你们是否协助办理埃及建筑承包商联合会登记？'],
        a: ['نعم، نجهز ملف القيد والتصنيف ونتابع إجراءاته، وهو مطلوب لشركات المقاولات للتعامل مع المناقصات والجهات.', 'Yes. We prepare the registration and grading file and follow the procedure; contractors need it to bid and to deal with official bodies.', '是的。我们准备登记与分级材料并跟进手续，承包企业参与投标及与相关机构往来需具备该登记。'],
        go: [SVC('contractors-federation')] },
    ] },
    { id: 'tax', icon: '', n: ['الضرائب والفاتورة الإلكترونية', 'Tax and e-invoicing', '税务与电子发票'], q: [
      { q: ['ما الإقرارات الضريبية التي تقدمها المنشأة؟', 'Which tax returns does a business file?', '企业需要申报哪些税？'],
        a: ['أهمها: الإقرار السنوي لضريبة الدخل، وإقرار ضريبة القيمة المضافة الشهري للمسجلين، وتوريد ضريبة المرتبات المستقطعة من العاملين، ونماذج الخصم والتحصيل تحت حساب الضريبة. وتختلف المواعيد حسب نوع الضريبة.', 'The main ones are the annual income tax return, the monthly VAT return for registered businesses, payroll tax withheld from employees, and withholding tax forms. Deadlines vary by tax.', '主要包括：年度所得税申报、已登记企业的月度增值税申报、代扣代缴员工工资个税，以及预扣税表格。各税种的申报期限不同。'],
        go: [SVC('tax')] },
      { q: ['متى يقدم إقرار ضريبة الدخل السنوي؟', 'When is the annual income tax return due?', '年度所得税申报何时截止？'],
        a: ['للأشخاص الطبيعيين قبل نهاية مارس من كل عام عن السنة السابقة، وللشركات خلال الأربعة أشهر التالية لانتهاء سنتها المالية، أي قبل نهاية أبريل للسنة المنتهية في 31 ديسمبر.', 'Individuals file by the end of March each year for the previous year. Companies file within four months of the end of their financial year, so by the end of April for a year ending 31 December.', '个人须在每年 3 月底前申报上一年度所得；公司须在财政年度结束后四个月内申报，即 12 月 31 日结束的年度须在次年 4 月底前申报。'],
        go: [SVC('tax'), ART('income-tax-2026')] },
      { q: ['متى يجب التسجيل في ضريبة القيمة المضافة؟', 'When must I register for VAT?', '何时必须办理增值税登记？'],
        a: ['يلتزم بالتسجيل من تبلغ قيمة مبيعاته من السلع والخدمات الخاضعة 500 ألف جنيه خلال الاثني عشر شهرا السابقة، ويلتزم بعض الأنشطة بالتسجيل أيا كان حجم المبيعات. والسعر العام للضريبة 14%.', 'Registration is required once taxable sales of goods and services reach EGP 500,000 in the previous twelve months, and some activities must register whatever their sales. The general rate is 14%.', '过去十二个月应税商品和服务销售额达到 50 万埃镑即须登记；部分行业无论销售额多少都必须登记。增值税一般税率为 14%。'],
        go: [ART('vat-registration'), TOOL('tools.html#vat', ['حاسبة القيمة المضافة', 'VAT calculator', '增值税计算器'])] },
      { q: ['ما الفاتورة الإلكترونية ومن يلتزم بها؟', 'What is the e-invoice and who must use it?', '什么是电子发票？哪些企业必须使用？'],
        a: ['منظومة تصدر فيها الفواتير بين المنشآت وتسجل لحظيا لدى مصلحة الضرائب، وأصبحت ملزمة للممولين المسجلين وفق المراحل التي أعلنتها المصلحة، ويقابلها الإيصال الإلكتروني في البيع للأفراد. ويتولى المكتب التسجيل وتكويد الأصناف والربط.', 'It is a system in which business invoices are issued and registered with the Tax Authority in real time. It is mandatory for registered taxpayers under the phases the Authority announced, with the e-receipt covering sales to individuals. The office handles registration, item coding and integration.', '电子发票是企业间开具的发票实时向税务局登记的系统，已按税务局公布的阶段对登记纳税人强制实施，面向个人的销售则使用电子收据。本事务所负责办理注册、商品编码和系统对接。'],
        go: [SVC('e-invoicing'), TOOL('gs1.html', ['الأكواد الدولية للفاتورة الإلكترونية', 'International codes for e-invoicing', '电子发票国际编码'])] },
      { q: ['وصلني نموذج ربط أو تقدير من المأمورية، فماذا أفعل؟', 'I received an assessment form from the tax office. What should I do?', '我收到了税务机关的核定通知，该怎么办？'],
        a: ['تواصل مع المكتب فورا وأرسل صورة النموذج، فللاعتراض والطعن مواعيد محددة تبدأ من تاريخ الاستلام، وفواتها يجعل التقدير نهائيا. ونراجع أسس التقدير ونعد الاعتراض ونتابعه حتى انتهاء النزاع.', 'Contact the office at once and send a copy of the form. Objections and appeals have fixed deadlines counted from the date you received it, and missing them makes the assessment final. We review the basis of the assessment, prepare the objection and follow it to the end of the dispute.', '请立即联系本事务所并发送通知副本。异议和申诉自收到之日起有固定期限，逾期核定即成为最终结果。我们会审查核定依据、准备异议材料并跟进至争议解决。'],
        go: [SVC('tax-disputes'), ART('tax-assessment-form')] },
      { q: ['لدي فحص ضريبي قريب، فكيف أستعد؟', 'I have a tax inspection coming. How do I prepare?', '即将接受税务稽查，该如何准备？'],
        a: ['أرسل النموذج الذي وصلك في أقرب وقت. نراجع الدفاتر والمستندات قبل الفحص، ونجهز المطابقات المطلوبة، ونحضر معك، ونرد على النماذج في مواعيدها.', 'Send the form you received as early as you can. We review your books and documents before the inspection, prepare the reconciliations, attend with you and answer the forms on time.', '请尽早发送您收到的通知。我们会在稽查前审核账簿和凭证、准备所需的核对资料、陪同您出席，并按期答复相关表格。'],
        go: [SVC('tax')] },
      { q: ['ما المستندات المطلوبة للإقرار السنوي؟', 'What do I need for the annual return?', '年度申报需要准备哪些资料？'],
        a: ['فواتير المبيعات والمشتريات عن السنة، وكشوف الحسابات البنكية، وبيان المرتبات والتأمينات، وآخر إقرار مقدم، وأي نماذج وردت من المأمورية.', 'Sales and purchase invoices for the year, bank statements, payroll and social insurance records, your last return and any forms from the tax office.', '全年销售与采购发票、银行对账单、工资与社保记录、上一次申报表，以及税务机关发来的任何表格。'],
        go: [SVC('tax')] },
      { q: ['كم ضريبة الدخل على مرتبي؟', 'How much income tax is on my salary?', '我的工资要交多少个税？'],
        a: ['تحسب وفق شرائح القانون 7 لسنة 2024 بعد خصم حصة العامل في التأمينات والإعفاء الشخصي 20 ألف جنيه سنويا. استخدم الحاسبة لمعرفة الضريبة والصافي بدقة.', 'It is worked out on the bands of Law 7 of 2024, after the employee\'s social insurance share and the EGP 20,000 annual personal exemption. Use the calculator for the exact tax and net pay.', '按 2024 年第 7 号法律的税率级距计算，先扣除员工社保个人部分和每年 20,000 埃镑的个人免税额。请使用计算器得出准确的税额和实发工资。'],
        go: [TOOL('tools.html#income', ['حاسبة ضريبة الدخل', 'Income tax calculator', '所得税计算器']), TOOL('net-salary.html', ['حاسبة صافي المرتب', 'Net salary calculator', '实发工资计算器'])] },
    ] },
    { id: 'audit', icon: '', n: ['المراجعة والقوائم المالية', 'Audit and financial statements', '审计与财务报表'], q: [
      { q: ['هل شركتي ملزمة بمراجعة الحسابات؟', 'Is my company required to have an audit?', '我的公司必须审计吗？'],
        a: ['شركات الأموال، ومنها شركات المساهمة والشركات ذات المسئولية المحدودة وشركات الشخص الواحد، ملزمة بتعيين مراقب حسابات ومراجعة قوائمها المالية سنويا. وتحتاج المنشآت الأخرى إلى المراجعة عند طلب البنوك أو الجهات أو الشركاء.', 'Capital companies, including joint stock companies, limited liability companies and one-person companies, must appoint an auditor and have their financial statements audited every year. Other businesses need an audit when banks, official bodies or partners ask for one.', '资合公司，包括股份有限公司、有限责任公司和一人有限公司，必须聘请审计师并每年审计财务报表。其他企业在银行、政府机构或合伙人要求时也需要审计。'],
        go: [SVC('audit')] },
      { q: ['ما الفرق بين إعداد القوائم المالية ومراجعتها؟', 'What is the difference between preparing and auditing financial statements?', '编制财务报表与审计财务报表有何区别？'],
        a: ['الإعداد يعني تجهيز الميزانية وقائمة الدخل والإيضاحات من دفاتر المنشأة، أما المراجعة ففحص مستقل لهذه القوائم ينتهي بتقرير يبدي فيه المراقب رأيه في مدى عدالتها.', 'Preparation means producing the balance sheet, income statement and notes from the books. An audit is an independent examination of those statements that ends with the auditor\'s report giving an opinion on whether they are fairly presented.', '编制是根据企业账簿编出资产负债表、利润表及附注；审计则是对这些报表进行独立检查，并出具审计报告，就报表是否公允表达意见。'],
        go: [SVC('financial-statements'), SVC('audit')] },
      { q: ['البنك طلب قوائم مالية معتمدة، فماذا أفعل؟', 'The bank wants certified financial statements. What do I do?', '银行要求经认证的财务报表，该怎么办？'],
        a: ['نعد القوائم أو نراجعها ونعتمدها من محاسب قانوني مقيد بالسجل العام، بالشكل الذي تطلبه البنوك والجهات الحكومية.', 'We prepare or audit the statements and have them certified by a chartered accountant on the General Register, in the format banks and government bodies require.', '我们编制或审计报表，并由在总登记册注册的执业会计师按照银行和政府机构要求的格式进行认证。'],
        go: [SVC('certification')] },
      { q: ['هل تتولون إمساك الدفاتر شهريا؟', 'Do you keep the books every month?', '你们提供每月记账服务吗？'],
        a: ['نعم، نسجل القيود ونعد الدفاتر والتقارير الشهرية، فتكون حساباتك منتظمة وجاهزة للإقرارات والفحص والقوائم السنوية.', 'Yes. We post the entries and produce the books and monthly reports, so your accounts are in order and ready for returns, inspections and the annual statements.', '是的。我们记录分录、编制账簿和月度报告，让您的账目规范，随时可用于纳税申报、税务稽查和年度报表。'],
        go: [SVC('bookkeeping')] },
      { q: ['كيف أقيم الوضع المالي لشركتي سريعا؟', 'How can I quickly gauge my company\'s financial position?', '如何快速了解公司的财务状况？'],
        a: ['استخدم أداة تحليل النسب المالية بإدخال أرقام الميزانية وقائمة الدخل، فتظهر لك نسب السيولة والربحية والنشاط والرفع المالي مع شرح كل نسبة.', 'Use the financial ratio tool: enter your balance sheet and income statement figures to see liquidity, profitability, activity and leverage ratios, each with a short note.', '使用财务比率分析工具：输入资产负债表和利润表数据，即可查看流动性、盈利能力、营运能力和偿债能力比率，并附简要说明。'],
        go: [TOOL('ratios.html', ['تحليل النسب المالية', 'Ratio analysis', '财务比率分析'])] },
    ] },
    { id: 'zakat', icon: '', n: ['الزكاة والتأمينات الاجتماعية', 'Zakat and social insurance', '天课与社会保险'], q: [
      { q: ['كيف تحسب زكاة عروض التجارة؟', 'How is zakat on trade goods worked out?', '商品天课如何计算？'],
        a: ['تجمع قيمة البضاعة بسعر السوق والنقدية والديون المرجو تحصيلها، ويطرح منها ما على التاجر من ديون حالة، فإذا بلغ الباقي النصاب (قيمة 85 جراما من الذهب عيار 24) وحال عليه الحول وجبت الزكاة بنسبة 2.5%.', 'Add the market value of stock, cash and collectible debts, then deduct debts currently due. If the balance reaches the nisab (the value of 85 g of 24-carat gold) and a lunar year has passed, zakat of 2.5% is due.', '将存货的市场价值、现金及可收回的债权相加，减去当期应付债务；若余额达到起征额（85 克 24K 黄金的价值）且已满一个太阴年，则按 2.5% 缴纳天课。'],
        go: [TOOL('tools.html#zakat', ['حاسبة الزكاة', 'Zakat calculator', '天课计算器']), SVC('zakat')] },
      { q: ['ما نسب الاشتراك في التأمينات الاجتماعية؟', 'What are the social insurance contribution rates?', '社会保险缴费比例是多少？'],
        a: ['وفق القانون 148 لسنة 2019: حصة العامل 11% وحصة صاحب العمل 18.75% من أجر الاشتراك، في حدود الحدين الأدنى والأقصى اللذين يعدلان سنويا، وهما 2,700 و16,700 جنيه شهريا من أول يناير 2026.', 'Under Law 148 of 2019, the employee pays 11% and the employer 18.75% of the insurable wage, within minimum and maximum limits revised every year: EGP 2,700 and 16,700 a month from 1 January 2026.', '根据 2019 年第 148 号法律，员工缴纳缴费工资的 11%，雇主缴纳 18.75%，缴费工资设有每年调整的上下限，自 2026 年 1 月 1 日起为每月 2,700 至 16,700 埃镑。'],
        go: [TOOL('net-salary.html', ['حاسبة صافي المرتب', 'Net salary calculator', '实发工资计算器']), SVC('social-insurance')] },
      { q: ['متى أسجل العاملين في التأمينات؟', 'When should I register my employees for social insurance?', '何时为员工办理社保登记？'],
        a: ['يلتزم صاحب العمل بالتأمين على العامل من تاريخ التحاقه بالعمل، والتأخير يعرض المنشأة لمبالغ إضافية. ويتولى المكتب التسجيل والاستمارات والمتابعة الشهرية.', 'The employer must insure each worker from the date they start work, and delays expose the business to additional charges. The office handles registration, forms and monthly follow-up.', '雇主须自员工入职之日起为其参保，延误会导致企业承担额外费用。本事务所负责办理登记、表格及每月跟进。'],
        go: [SVC('social-insurance')] },
    ] },
    { id: 'invest', icon: '', n: ['دراسات الجدوى والاستثمار', 'Feasibility and investment', '可行性研究与投资'], q: [
      { q: ['ماذا تتضمن دراسة الجدوى؟', 'What does a feasibility study include?', '可行性研究包括哪些内容？'],
        a: ['دراسة السوق والطلب، والدراسة الفنية للطاقة والمعدات والموقع، والدراسة المالية بالتكاليف والإيرادات والتدفقات ومؤشرات صافي القيمة الحالية ومعدل العائد وفترة الاسترداد، مع تحليل الحساسية، بالصيغة التي تطلبها الجهة المقدمة إليها.', 'A market and demand study, a technical study of capacity, equipment and location, and a financial study of costs, revenue, cash flows and measures such as NPV, IRR and payback, with sensitivity analysis, in the format the receiving body requires.', '包括市场与需求研究；产能、设备和选址的技术研究；以及成本、收入、现金流和净现值、内部收益率、回收期等指标的财务研究，并附敏感性分析，格式符合提交机构的要求。'],
        go: [SVC('feasibility'), TOOL('project-eval.html', ['تقييم المشروعات', 'Investment appraisal', '投资项目评估'])] },
      { q: ['كم تستغرق دراسة الجدوى؟', 'How long does a feasibility study take?', '可行性研究需要多长时间？'],
        a: ['تتوقف على حجم المشروع والبيانات المتاحة، وتحدد في العرض بعد معرفة تفاصيل المشروع والجهة التي ستقدم إليها الدراسة.', 'It depends on the size of the project and the data available. The timeline is set in the proposal once we know the project and who the study is for.', '取决于项目规模和现有数据，在了解项目详情及研究提交对象后，于报价中确定时间。'],
        go: [SVC('feasibility')] },
      { q: ['أريد أرضا صناعية أو ترخيصا صناعيا، فهل تساعدون؟', 'I want industrial land or an industrial licence. Can you help?', '我想申请工业用地或工业许可，你们能协助吗？'],
        a: ['نعم، نجهز ملف المشروع والدراسة المطلوبة ونتابع الإجراءات مع الهيئة العامة للتنمية الصناعية والجهات المعنية حتى التخصيص والترخيص.', 'Yes. We prepare the project file and the required study and follow the procedure with the Industrial Development Authority and other bodies through to allocation and licensing.', '可以。我们准备项目材料和所需研究，并与工业发展局及相关机构跟进手续，直至完成用地分配和许可。'],
        go: [SVC('industrial-investment')] },
    ] },
    { id: 'office', icon: '', n: ['التعامل مع المكتب', 'Working with the office', '与事务所合作'], q: [
      { q: ['كيف تحدد الأتعاب؟', 'How are fees set?', '费用如何确定？'],
        a: ['تتحدد وفق نوع الخدمة وحجم النشاط والمستندات، وبعد جلسة التعارف يصلك عرض مكتوب بالأتعاب والمدة قبل البدء.', 'By the service, the size of the business and the volume of documents. After the first meeting you get a written proposal with the fee and timeline before work starts.', '根据服务类型、业务规模和文件数量确定。首次会面后，我们会在开始工作前向您提供载明费用和时间的书面报价。'],
        go: [] },
      { q: ['هل تتعاملون مع عملاء من محافظات أخرى أو من خارج مصر؟', 'Do you work with clients in other governorates or abroad?', '你们是否为其他省份或海外客户服务？'],
        a: ['نعم. يجري استلام المستندات والمتابعة وتسليم الأعمال عبر واتساب والبريد الإلكتروني والهاتف، مع لقاءات في المكتب أو لدى العميل عند الحاجة.', 'Yes. Documents, follow-up and delivery are handled by WhatsApp, email and phone, with meetings at the office or on site when needed.', '是的。文件收取、进度跟进和成果交付均可通过 WhatsApp、电子邮件和电话完成，必要时可在事务所或客户现场会面。'],
        go: [] },
      { q: ['هل تبقى بياناتي سرية؟', 'Is my data kept confidential?', '我的资料会保密吗？'],
        a: ['نعم. تحفظ مستنداتك وبياناتك في المكتب، ولا تطلع عليها أي جهة إلا بما يقتضيه القانون أو بموافقتك.', 'Yes. Your documents and data stay in the office and are shared only where the law requires or with your consent.', '会的。您的文件和资料保存在事务所，除法律要求或经您同意外，不会向任何机构披露。'],
        go: [] },
      { q: ['كيف أحجز موعدا؟', 'How do I book an appointment?', '如何预约？'],
        a: ['راسلنا على واتساب أو اتصل على 01000047857، مع ذكر نوع النشاط والخدمة المطلوبة، ونحدد معك الموعد المناسب في المكتب أو عن بعد.', 'Message us on WhatsApp or call +20 10000 47 8 57 with your activity and the service you need, and we will set a time at the office or online.', '请通过 WhatsApp 联系我们或致电 +20 10000 47 8 57，说明您的业务类型和所需服务，我们将与您约定到所或线上会面时间。'],
        go: [{ href: 'contact.html', label: ['صفحة التواصل', 'Contact page', '联系页面'] }] },
    ] },
  ];

  const L = {
    hi: ['مرحبًا 👋 كيف يمكنني مساعدتك اليوم؟', 'Hello 👋 How can I help you today?', '您好 👋 今天有什么可以帮您？'],
    title: ['مساعد المكتب', 'Office assistant', '事务所助手'],
    sub: ['اختر موضوعا لتظهر لك الأسئلة', 'Pick a topic to see the questions', '选择主题查看常见问题'],
    back: ['رجوع', 'Back', '返回'], home: ['كل الموضوعات', 'All topics', '全部主题'],
    wa: ['اسأل المحاسب على واتساب', 'Ask the accountant on WhatsApp', '通过 WhatsApp 咨询会计师'],
    other: ['سؤال آخر؟ تحدث معنا', 'Another question? Talk to us', '其他问题？与我们联系'],
    note: ['إجابات عامة للتوضيح، ولكل حالة تفاصيلها التي نراجعها معك.', 'General answers for guidance; every case has details we review with you.', '以上为一般性说明，具体情况需与我们进一步核实。'],
    open: ['فتح المساعد', 'Open the assistant', '打开助手'], close: ['إغلاق', 'Close', '关闭'],
    ask: ['السلام عليكم، أستفسر عن: ', 'Hello, I have a question about: ', '您好，我想咨询：'],
  };

  const BOT = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V5"/><circle cx="12" cy="4" r="1.2"/><circle cx="9" cy="13" r="1.2" fill="currentColor"/><circle cx="15" cy="13" r="1.2" fill="currentColor"/><path d="M9.5 16.2h5M2 12.5v2.5M22 12.5v2.5"/></svg>';
  const box = document.createElement('div');
  box.className = 'asst';
  box.innerHTML = `
    <div class="asst-tip" hidden><button type="button" class="asst-x" aria-label="${T(L.close)}">×</button><span>${T(L.hi)}</span></div>
    <section class="asst-panel" role="dialog" aria-label="${T(L.title)}" hidden>
      <header><span class="asst-av">${BOT}</span><div><b>${T(L.title)}</b><small>${T(L.sub)}</small></div><button type="button" class="asst-close" aria-label="${T(L.close)}">×</button></header>
      <div class="asst-body" aria-live="polite"></div>
    </section>
    <button type="button" class="asst-btn" aria-label="${T(L.open)}" aria-expanded="false">${BOT}</button>`;
  document.body.appendChild(box);
  const $ = s => box.querySelector(s), body = $('.asst-body'), panel = $('.asst-panel'), btn = $('.asst-btn'), tip = $('.asst-tip');

  const waLink = q => WA + encodeURIComponent(T(L.ask) + q);
  const home = () => {
    body.innerHTML = `<p class="asst-msg">${T(L.hi)}</p><div class="asst-cats">${C.map(c => `<button type="button" data-c="${c.id}">${T(c.n)}</button>`).join('')}</div>
      <a class="asst-wa" href="${waLink(T(L.title))}" target="_blank" rel="noopener">${T(L.other)}</a>`;
    body.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => cat(b.dataset.c)));
  };
  const cat = id => {
    const c = C.find(x => x.id === id);
    body.innerHTML = `<button type="button" class="asst-back">${T(L.home)}</button><p class="asst-h">${T(c.n)}</p>
      <div class="asst-qs">${c.q.map((q, i) => `<button type="button" data-q="${i}">${T(q.q)}</button>`).join('')}</div>`;
    body.querySelector('.asst-back').addEventListener('click', home);
    body.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => ans(c, +b.dataset.q)));
    body.scrollTop = 0;
  };
  const ans = (c, i) => {
    const q = c.q[i];
    body.innerHTML = `<button type="button" class="asst-back">${T(L.back)}</button>
      <p class="asst-you">${esc(T(q.q))}</p><div class="asst-a"><p>${T(q.a)}</p>
      <div class="asst-go">${q.go.map(g => `<a href="${g.href}">${T(g.label)}</a>`).join('')}
      <a class="wa" href="${waLink(T(q.q))}" target="_blank" rel="noopener">${T(L.wa)}</a></div></div>
      <p class="asst-note">${T(L.note)}</p>`;
    body.querySelector('.asst-back').addEventListener('click', () => cat(c.id));
    body.scrollTop = 0;
  };

  const setOpen = on => {
    panel.hidden = !on; btn.setAttribute('aria-expanded', on); box.classList.toggle('on', on);
    if (on) { tip.hidden = true; if (!body.children.length) home(); panel.querySelector('button').focus({ preventScroll: true }); }
  };
  btn.addEventListener('click', () => setOpen(panel.hidden));
  $('.asst-close').addEventListener('click', () => { setOpen(false); btn.focus(); });
  tip.querySelector('span').addEventListener('click', () => setOpen(true));
  $('.asst-x').addEventListener('click', () => { tip.hidden = true; try { sessionStorage.setItem('asstTip', '1'); } catch (e) {} });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); } });
  let seen = false; try { seen = sessionStorage.getItem('asstTip') === '1'; } catch (e) {}
  if (!seen) setTimeout(() => { if (panel.hidden) tip.hidden = false; }, 3500);
})();
