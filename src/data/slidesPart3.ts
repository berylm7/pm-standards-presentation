import { SlideData } from '../types/slides';

export const slidesPart3: SlideData[] = [
  // SLIDE 9: Case Study (1/4) — Mapping Chapter 1 to Siemens (PM@Siemens)
  {
    id: 9,
    sectionNumber: 5,
    sectionTitle: 'دراسة حالة: شركة سيمنز (PM@Siemens)',
    subSectionTitle: 'الشريحة 1/4 — إسقاط المبحث الأول: الإشكالية وتوحيد الممارسات',
    presenterStudent: 'دراسة الحالة · Siemens',
    layout: 'case-example',
    title: 'قياس تطبيق المعايير في شركة سيمنز: لماذا PM@Siemens؟',
    subtitle: 'إسقاط المبحث الأول — من تشتت آلاف المشاريع العالمية إلى لغة إدارية واحدة',
    academicCitation: 'Siemens AG — PM@Siemens Enterprise Project Management Framework',
    leadParagraph:
      'تُعد شركة سيمنز (Siemens) نموذجاً عالمياً رائداً في قياس وتطبيق المرجعيات الدولية عبر إطارها المؤسسي PM@Siemens.',
    cards: [
      {
        title: 'حجم التحدي العالمي في سيمنز',
        tag: '+190 دولة',
        points: [
          'تدير سيمنز آلاف المشاريع الهندسية والرقمية المعقدة سنوياً في أكثر من 190 دولة حول العالم.',
        ],
      },
      {
        title: 'إشكالية تشتت الأساليب قبل التوحيد',
        tag: 'فجوة التنسيق',
        points: [
          'أدى اختلاف طرق التخطيط والتقارير بين الفروع والقطاعات إلى صعوبة الرقابة وتفاوت نسب النجاح.',
        ],
      },
      {
        title: 'الحل: بناء مرجعية PM@Siemens الموحدة',
        tag: 'لغة عمل واحدة',
        points: [
          'صممت الشركة مرجعية داخلية تستند للمعايير الدولية لتوحيد المصطلحات والتقارير في جميع فروعها.',
        ],
      },
    ],
    keyTakeaway:
      'أثبتت سيمنز أن توحيد الممارسات عبر مرجعية قياسية هو الشرط الأول لضبط المشاريع متعددة الدول.',
  },

  // SLIDE 10: Case Study (2/4) — Mapping Chapter 2 to Siemens (PMBOK + PRINCE2 + IPMA ICB)
  {
    id: 10,
    sectionNumber: 5,
    sectionTitle: 'دراسة حالة: شركة سيمنز (PM@Siemens)',
    subSectionTitle: 'الشريحة 2/4 — إسقاط المبحث الثاني: PMBOK وPRINCE2 وIPMA',
    presenterStudent: 'دراسة الحالة · Siemens',
    layout: 'case-example',
    title: 'تكامل المرجعيات العالمية الثلاث داخل نموذج PM@Siemens',
    subtitle: 'إسقاط المبحث الثاني — كيف وزّعت سيمنز الأدوار بين PMBOK وPRINCE2 وIPMA ICB؟',
    academicCitation: 'PM@Siemens Architecture · PMI / PRINCE2 / IPMA Integration Study',
    leadParagraph:
      'لم تكتفِ سيمنز بمرجع واحد، بل ربطت كل مرجعية عالمية بوظيفتها الأقوى داخل هيكل إدارة مشاريعها.',
    cards: [
      {
        title: 'دور PMBOK: النطاق والمخاطر والقيمة',
        tag: 'PMI · التنفيذ والضبط',
        points: [
          'استلهمت منه إدارة النطاق، تحليل المخاطر الاستباقي، وضبط القيمة المستهدفة طوال دورة المشروع.',
        ],
      },
      {
        title: 'دور PRINCE2: البوابات المرحلية والجدوى',
        tag: 'Quality Gates',
        points: [
          'طبّقت بوابات جودة مرحلية (PM Milestones / Quality Gates) تُراجع فيها جدوى Business Case قبل التمويل.',
        ],
      },
      {
        title: 'دور IPMA ICB: تصنيف وتأهيل المديرين',
        tag: 'كفاءات القائد',
        points: [
          'اعتمدت نظام تصنيف لمديري المشاريع حسب كفاءاتهم السلوكية والتقنية والسياقية وتناسبها مع تعقيد المشروع.',
        ],
      },
    ],
    keyTakeaway:
      'الدمج بين PMBOK وPRINCE2 وIPMA داخل سيمنز يغطي معاً: العمليات، الحوكمة المالية، وكفاءة القائد.',
  },

  // SLIDE 11: Case Study (3/4) — Mapping Chapter 3 to Siemens (ISO 21502 + Scrum Hybrid)
  {
    id: 11,
    sectionNumber: 5,
    sectionTitle: 'دراسة حالة: شركة سيمنز (PM@Siemens)',
    subSectionTitle: 'الشريحة 3/4 — إسقاط المبحث الثالث: ISO 21502 وإطار Scrum الهجين',
    presenterStudent: 'دراسة الحالة · Siemens',
    layout: 'case-example',
    title: 'النموذج الهجين في سيمنز: حوكمة ISO 21502 مع مرونة Scrum',
    subtitle: 'إسقاط المبحث الثالث — التوازن بين الحوكمة العالمية وسرعة التحول الرقمي',
    academicCitation: 'Siemens Digital Industries · ISO 21502 & Agile Hybrid Transformation',
    leadParagraph:
      'واجهت سيمنز تحدي التحول الرقمي بابتكار نموذج هجين يجمع صلابة مواصفات ISO مع سرعة فرق Scrum.',
    cards: [
      {
        title: 'طبقة الحوكمة العالمية (ISO 21500 / 21502)',
        tag: 'توحيد الفروع',
        points: [
          'توحيد معايير الحوكمة، أدوار الرعاة، وتقارير الأداء والمنافع بين فروع الشركة في كافة القارات.',
        ],
      },
      {
        title: 'طبقة التنفيذ المرن (Scrum — Digital Industries)',
        tag: 'برمجيات صناعية',
        points: [
          'في قسم Siemens Digital Industries، تعمل فرق Scrum بسباقات قصيرة لتطوير البرمجيات الصناعية والمنصات الرقمية.',
        ],
      },
      {
        title: 'ثمرة الدمج الهجين في التحول الرقمي',
        tag: 'حوكمة + سرعة',
        points: [
          'استجابة فورية لمتطلبات العملاء الرقميين مع بقاء الميزانية والمخاطر تحت مظلة ISO القياسية.',
        ],
      },
    ],
    keyTakeaway:
      'أثبت قسم Siemens Digital Industries أن حوكمة ISO 21502 لا تعيق مرونة Scrum بل تحميها وتضبط عائدها.',
  },

  // SLIDE 12: Case Study (4/4) — Siemens Before vs After Measurement + Direct CTA to Battle Game
  {
    id: 12,
    sectionNumber: 5,
    sectionTitle: 'دراسة حالة: شركة سيمنز (PM@Siemens)',
    subSectionTitle: 'الشريحة 4/4 — لوحة القياس والتقييم (قبل vs بعد التطبيق)',
    presenterStudent: 'دراسة الحالة · Siemens',
    layout: 'case-example',
    title: 'لوحة قياس الأثر في سيمنز: قبل وبعد تطبيق المرجعيات الدولية',
    subtitle: 'تقييم مباشر لنتائج الدمج المعياري عبر المحاور الأربعة للبحث',
    academicCitation: 'تقييم مخرجات نموذج PM@Siemens للتحول الرقمي وإدارة المشاريع',
    leadParagraph:
      'تُظهر مقارنة الأداء قبل وبعد اعتماد PM@Siemens كيف انعكس تكامل المعايير الدولية على مؤشرات الكفاءة والالتزام.',
    cards: [
      {
        title: '1. توحيد لغة الإدارة عالمياً',
        tag: '+190 دولة',
        points: [
          'تجاوز تشتت النماذج وبناء لغة وتقارير موحدة عبر جميع قطاعات وفروع الشركة.',
        ],
      },
      {
        title: '2. تقليص تجاوز التكاليف والتأخير',
        tag: 'Quality Gates',
        points: [
          'كشف الانحرافات مبكراً عبر البوابات المرحلية ومراجعة الجدوى قبل استنزاف الميزانيات.',
        ],
      },
      {
        title: '3. رفع جاهزية المديرين عبر IPMA',
        tag: 'تأهيل الكفاءات',
        points: [
          'تعيين مديرين مؤهلين تقنياً وسلوكياً بما يتناسب مع درجة تعقيد ومخاطر كل مشروع.',
        ],
      },
      {
        title: '4. تسريع الإطلاق الرقمي عبر Scrum',
        tag: 'Digital Industries',
        points: [
          'إطلاق تحديثات المنصات والبرمجيات الصناعية بوتيرة أسرع وبمواءمة عالية مع العميل.',
        ],
      },
    ],
    keyTakeaway:
      'نموذج PM@Siemens يبرهن عملياً أن الدمج الذكي للمعايير يحقق الانضباط العالمي والمرونة الرقمية معاً.',
  },

  // SLIDE 13: Interactive 2D Game "معركة المعايير" (UNTOUCHED GAME ENGINE!)
  {
    id: 13,
    sectionNumber: 5,
    sectionTitle: 'دراسة الحالة — الجزء التفاعلي',
    subSectionTitle: 'لعبة معركة المعايير (8 موجات)',
    presenterStudent: 'تفاعل الجمهور',
    layout: 'battle-game',
    title: 'معركة المعايير: فارس إدارة المشاريع ضد زومبي الكتب',
    subtitle: 'شاشة واحدة موحدة للجوال والكمبيوتر — 8 موجات بعداد 10 ثوانٍ وتصويت مباشر متزامن',
    academicCitation: 'تقييم تفاعلي مستمد من البحث ودراسة الحالة (ISO 21502 · PMBOK 7 · PRINCE2 · IPMA ICB · Scrum)',
    leadParagraph:
      'في كل موجة يبدأ عداد تنازلي مدته 10 ثوانٍ يضغط خلاله الجميع على خيارهم (A, B, C) مباشرة من شاشة الجوال أو الكمبيوتر؛ وعند الصفر تظهر النسب المئوية وتنطلق الضربة لحظياً على جميع الشاشات.',
    cards: [
      {
        title: 'ميكانيكية الضرر والحسم المؤكد',
        tag: '100% HP · 8 موجات',
        points: [
          'أغلبية التصويت الصحيح تمنح الفارس هجوماً على الكتاب، وفي السؤال الثامن يُحسم الفوز أو الخسارة أو التعادل.',
        ],
      },
      {
        title: 'شاشة واحدة موحدة للجوال والبروجيكتور',
        tag: 'Dark Fantasy',
        points: [
          'ساحة القتال والعداد الزمني بالأعلى (62%)، والسؤال وأزرار اللمس الثلاثة بالأسفل (38%) بدون تمرير.',
        ],
      },
      {
        title: 'قفل المُقدّم والتزامن اللحظي',
        tag: 'PIN 5273',
        points: [
          'ينطلق السؤال والعداد المتزامن لدى جميع الطلبة فور تفعيل المُقدّم مع حماية تلقائية ضد ضعف الإنترنت.',
        ],
      },
    ],
    keyTakeaway:
      'التعلم التفاعلي المتزامن يثبّت التمييز الدقيق بين المرجعيات والمعايير الدولية في أذهان الطلبة.',
  },

  // SLIDE 14: Conclusion — 3 Key Findings + 3 Actionable Recommendations (Open Split)
  {
    id: 14,
    sectionNumber: 6,
    sectionTitle: 'الخاتمة',
    subSectionTitle: 'أبرز النتائج العلمية والتوصيات العملية',
    presenterStudent: 'الخاتمة',
    layout: 'closing',
    title: 'الخاتمة: 3 نتائج علمية رئيسية و3 توصيات عملية',
    subtitle: 'خلاصة مركزة لما أثبتته الدراسة النظرية وقياس نموذج PM@Siemens',
    academicCitation: 'النتائج والتوصيات الختامية للبحث الأكاديمي',
    leadParagraph:
      'أكدت الدراسة أن المعايير الدولية ليست قوالب متنافسة، بل أدوات متكاملة ترفع كفاءة المشاريع عند دمجها بوعي.',
    cards: [
      {
        title: 'النتيجة 1: تكامل المرجعيات لا تعارضها',
        tag: 'نتيجة علمية',
        points: [
          'كل مرجع يسد فجوة محددة: PMBOK للقيمة، PRINCE2 للحوكمة، IPMA للكفاءة، ISO للتوحيد، وScrum للمرونة.',
        ],
      },
      {
        title: 'النتيجة 2: الإدارة الهجينة خيار التحول الرقمي',
        tag: 'نتيجة علمية',
        points: [
          'برهن نموذج PM@Siemens أن دمج حوكمة ISO 21502 مع تنفيذ Scrum يحقق الانضباط وسرعة الإطلاق معاً.',
        ],
      },
      {
        title: 'النتيجة 3: القيمة وكفاءة القائد هما المعيار الأهم',
        tag: 'نتيجة علمية',
        points: [
          'انتقل النجاح الحديث من الالتزام الحرفي بالوثائق إلى تسليم القيمة الفعلية وتأهيل مدير المشروع بشرياً وفنياً.',
        ],
      },
    ],
    practicalExample: {
      title: '3 توصيات عملية للمؤسسات والمديرين والطلبة',
      scenario: 'خارطة عمل تطبيقية مستخلصة من الدراسة لتطبيق المعايير بكفاءة:',
      stepsOrMetrics: [
        'التوصية 1 (التكييف Tailoring): تجنب النسخ الحرفي للوثائق وتكييف المعايير وفق حجم المشروع ودرجة مخاطرته.',
        'التوصية 2 (بناء الكفاءات IPMA): الاستثمار في تدريب وتصنيف مديري المشاريع سلوكياً وسياقياً إلى جانب المهارات الفنية.',
        'التوصية 3 (النموذج الهجين): اعتماد مظلة حوكمة خفيفة (ISO 21502 / Quality Gates) مع فرق تنفيذ رشيقة (Scrum).',
      ],
      outcome: 'المؤسسة الناضجة تجعل المعيار الدولي أداة تمكين ومرونة لا قيداً بيروقراطياً.',
    },
    keyTakeaway:
      'مستقبل إدارة المشاريع ينتمي للمؤسسات التي تتقن تكييف المعايير وتجمع بين صلابة الحوكمة وخفة التنفيذ.',
  },

  // SLIDE 15: References & Q&A
  {
    id: 15,
    sectionNumber: 6,
    sectionTitle: 'المراجع والمناقشة',
    subSectionTitle: 'المصادر الأكاديمية المعتمدة',
    presenterStudent: 'الخاتمة',
    layout: 'references-list',
    title: 'قائمة المراجع والمصادر الأكاديمية المعتمدة',
    subtitle: 'الوثائق القياسية والإصدارات الرسمية المستند إليها في هذا البحث',
    academicCitation: 'توثيق أكاديمي دولي معتمد',
    leadParagraph:
      'استندت الدراسة إلى أحدث الإصدارات الرسمية الصادرة عن الهيئات الدولية ومنهجية PM@Siemens الموثقة.',
    cards: [
      {
        title: 'إصدارات PMI وPeopleCert / AXELOS',
        tag: 'PMBOK · PRINCE2',
        points: [
          'PMI (2021). PMBOK Guide — 7th Edition · PeopleCert (2023). PRINCE2 7 Managing Successful Projects.',
        ],
      },
      {
        title: 'مواصفات منظمة ISO وإطار Scrum',
        tag: 'ISO · Agile',
        points: [
          'ISO 21500:2021 & ISO 21502:2020 Guidance on Project Management · Schwaber & Sutherland (2020) The Scrum Guide.',
        ],
      },
      {
        title: 'مرجع IPMA ودراسة حالة Siemens',
        tag: 'IPMA · Siemens',
        points: [
          'IPMA (2015). Individual Competence Baseline (ICB4) · Siemens AG PM@Siemens Project Management Framework.',
        ],
      },
    ],
    keyTakeaway:
      'شكراً لحسن إصغائكم — يسعدنا استقبال أسئلتكم ومناقشاتكم العلمية.',
  },
];
