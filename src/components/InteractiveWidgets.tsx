import React, { useState, useEffect } from 'react';
import {
  Layers,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowLeftRight,
  Sliders,
  TrendingUp,
  Users,
  GitBranch,
  Clock,
  DollarSign,
} from 'lucide-react';
import { SlideData } from '../types/slides';
import { BidiText } from './BidiText';

interface SyncedWidgetProps {
  activeStepIndex?: number;
  onSelectStep?: (idx: number) => void;
}

/**
 * 1. Interactive Visual Comparison Table (Slides 7, 10, 17)
 */
interface VisualComparisonCriterion {
  id: string;
  label: string;
  rightTitle: string;
  rightKeyPhrase: string;
  rightScore: number;
  rightColor: string;
  rightBadge: string;
  leftTitle: string;
  leftKeyPhrase: string;
  leftScore: number;
  leftColor: string;
  leftBadge: string;
  visualTakeaway: string;
}

function getVisualTableCriteria(slide: SlideData): {
  headerTitle: string;
  criteria: VisualComparisonCriterion[];
} {
  if (slide.id === 7) {
    return {
      headerTitle: 'مقارنة مرئية: المعيار القياسي مقابل الإطار والمنهجية',
      criteria: [
        {
          id: 'what-vs-how',
          label: 'السؤال الجوهري',
          rightTitle: 'المعيار القياسي (Standard)',
          rightKeyPhrase: 'يحدد "ماذا" يجب تحقيقه من مبادئ وحوكمة معترف بها دولياً',
          rightScore: 94,
          rightColor: '#38BDF8',
          rightBadge: 'ماذا؟ (What)',
          leftTitle: 'المنهجية التطبيقية (Methodology)',
          leftKeyPhrase: 'تفصّل "كيف" ننفذ المشروع عبر خطوات وقوالب وبوابات',
          leftScore: 92,
          leftColor: '#A855F7',
          leftBadge: 'كيف؟ (How)',
          visualTakeaway: 'المعيار يضع المرجعية الكلية، بينما تنزل المنهجية إلى خطوات التنفيذ اليومية.',
        },
        {
          id: 'flexibility',
          label: 'درجة المرونة والتكييف',
          rightTitle: 'الإطار المنهجي (Framework — Scrum)',
          rightKeyPhrase: 'مرونة عالية جداً؛ يكتفي بالقواعد الأساسية ويترك التفاصيل للفريق',
          rightScore: 95,
          rightColor: '#10B981',
          rightBadge: 'مرونة قصوى',
          leftTitle: 'المنهجية الصارمة (Waterfall / PRINCE2)',
          leftKeyPhrase: 'درجة تفصيل وانضباط أعلى تتطلب التزاماً ببوابات المراحل',
          leftScore: 62,
          leftColor: '#F59E0B',
          leftBadge: 'انضباط عالٍ',
          visualTakeaway: 'كلما زاد عدم اليقين التقني ارتفعت الحاجة لإطار مرن قابل للتكييف السريع.',
        },
        {
          id: 'compliance',
          label: 'طبيعة الالتزام المؤسسي',
          rightTitle: 'المعايير الدولية (ISO 21502)',
          rightKeyPhrase: 'إرشادية وتوافقية دولياً وتصبح تعاقدية عند اشتراطها في المناقصات',
          rightScore: 86,
          rightColor: '#38BDF8',
          rightBadge: 'توافق دولي',
          leftTitle: 'المنهجية المعتمدة داخلياً',
          leftKeyPhrase: 'ملزمة لفرق المؤسسة لضمان الرقابة الموحدة وجودة التقارير',
          leftScore: 90,
          leftColor: '#A855F7',
          leftBadge: 'حوكمة داخلية',
          visualTakeaway: 'لا يتعارض المعيار الدولي مع المنهجية الداخلية بل يغذّيها بأفضل الممارسات.',
        },
        {
          id: 'examples',
          label: 'أبرز النماذج العالمية',
          rightTitle: 'المعايير والأطر (ISO 21502 · Scrum)',
          rightKeyPhrase: 'توحيد المفاهيم عالمياً وتنظيم العمل التعاوني السريع',
          rightScore: 94,
          rightColor: '#10B981',
          rightBadge: 'الأكثر تكاملاً',
          leftTitle: 'المنهجيات الموجهة (PRINCE2)',
          leftKeyPhrase: 'الأقوى في المشاريع الكبرى التي تشترط مجلس مشروع ومبرراً تجارياً',
          leftScore: 88,
          leftColor: '#F59E0B',
          leftBadge: 'حوكمة صارمة',
          visualTakeaway: 'المؤسسات الناضجة تجمع الطبقات الثلاث في منظومة متناغمة واحدة.',
        },
      ],
    };
  }

  if (slide.id === 10) {
    return {
      headerTitle: 'مؤشرات التكامل المقارن: PMBOK 7 مقابل PRINCE2',
      criteria: [
        {
          id: 'philosophy',
          label: 'الفلسفة الإدارية',
          rightTitle: 'دليل PMBOK 7 (PMI)',
          rightKeyPhrase: '12 مبدأً و8 نطاقات أداء تركز على تسليم القيمة والتكييف الشامل',
          rightScore: 94,
          rightColor: '#38BDF8',
          rightBadge: 'مبادئ وقيمة',
          leftTitle: 'منهجية PRINCE2',
          leftKeyPhrase: 'منهجية حاكمة قائمة على المبرر التجاري والمراحل والإدارة بالاستثناء',
          leftScore: 93,
          leftColor: '#A855F7',
          leftBadge: 'حوكمة ومراحل',
          visualTakeaway: 'PMBOK يجيب عن "ما المبادئ والأدوات؟" وPRINCE2 تجيب عن "من يقرر ومتى؟".',
        },
        {
          id: 'roles',
          label: 'وضوح الأدوار والصلاحيات',
          rightTitle: 'منهجية PRINCE2 (Project Board)',
          rightKeyPhrase: 'تحديد صارم لمجلس المشروع والمدير التنفيذي وممثلي المستخدم والمورد',
          rightScore: 96,
          rightColor: '#10B981',
          rightBadge: 'صلاحيات دقيقة',
          leftTitle: 'دليل PMBOK 7',
          leftKeyPhrase: 'يمنح مرونة واسعة في تشكيل الأدوار وقيادة الفرق ذاتية التنظيم',
          leftScore: 82,
          leftColor: '#38BDF8',
          leftBadge: 'مرونة أدوار',
          visualTakeaway: 'تتفوق PRINCE2 في حسم تضارب الصلاحيات داخل المؤسسات الكبرى.',
        },
        {
          id: 'tools',
          label: 'ثراء الأدوات والتقنيات',
          rightTitle: 'دليل PMBOK (PMI)',
          rightKeyPhrase: 'موسوعة معرفية غنية بأدوات التقدير والمخاطر والقيمة المكتسبة EVM',
          rightScore: 96,
          rightColor: '#38BDF8',
          rightBadge: 'عمق معرفي',
          leftTitle: 'منهجية PRINCE2',
          leftKeyPhrase: 'تقتصر على أدوات الرقابة الأساسية وتفترض الاستعانة بأدوات مكملة',
          leftScore: 70,
          leftColor: '#F59E0B',
          leftBadge: 'رقابة مركّزة',
          visualTakeaway: 'الدمج بينهما يمنحك قوة الحوكمة من PRINCE2 وثراء الأدوات من PMBOK.',
        },
        {
          id: 'context',
          label: 'مجال التفوق العملي',
          rightTitle: 'PMBOK في المشاريع المتنوعة والهجينة',
          rightKeyPhrase: 'انتشار عالمي واسع وتغطية شاملة للمشاريع التقنية والهندسية',
          rightScore: 94,
          rightColor: '#10B981',
          rightBadge: 'شمولية دولية',
          leftTitle: 'PRINCE2 في المشاريع الحكومية والمؤسسية',
          leftKeyPhrase: 'مثالية للمشاريع الخاضعة لمساءلة مالية صارمة وبوابات تمويل',
          leftScore: 92,
          leftColor: '#A855F7',
          leftBadge: 'رقابة عالية',
          visualTakeaway: 'كلاهما يكمل الآخر؛ ولهذا يُوصى بهما معاً في مكاتب إدارة المشاريع الكبرى.',
        },
      ],
    };
  }

  if (slide.id === 17) {
    return {
      headerTitle: 'تقييم مساهمة كل معيار في النموذج الهجين الحديث (Hybrid PM)',
      criteria: [
        {
          id: 'pmbok',
          label: 'PMBOK 7',
          rightTitle: 'القوة في التخطيط والقياس والمخاطر',
          rightKeyPhrase: 'يوفر 12 مبدأً و8 نطاقات أداء ومنظومة تسليم قيمة قابلة للتكييف',
          rightScore: 95,
          rightColor: '#38BDF8',
          rightBadge: 'مرجع معرفي',
          leftTitle: 'سرعة التغيير اليومي دون إطار مرن',
          leftKeyPhrase: 'يتطلب دمجه بإطار تنفيذي كـ Scrum لضبط الإيقاع البرمجي اليومي',
          leftScore: 78,
          leftColor: '#F59E0B',
          leftBadge: 'يتكامل مع Scrum',
          visualTakeaway: 'يمثل PMBOK 7 العمود المعرفي ومقياس الأداء والقيمة داخل النموذج الهجين.',
        },
        {
          id: 'prince2',
          label: 'PRINCE2',
          rightTitle: 'ضبط الحوكمة والمبرر التجاري',
          rightKeyPhrase: 'يفصل قرارات التمويل والإشراف عن التنفيذ عبر بوابات المراحل',
          rightScore: 96,
          rightColor: '#A855F7',
          rightBadge: 'حوكمة قصوى',
          leftTitle: 'الخفة في المشاريع الرقمية الصغيرة',
          leftKeyPhrase: 'يحتاج إلى تكييف خفيف (PRINCE2 Agile) لتجنب التوثيق الزائد',
          leftScore: 66,
          leftColor: '#F59E0B',
          leftBadge: 'يحتاج تكييفاً',
          visualTakeaway: 'أقوى ضمانة لاستمرار الجدوى الاقتصادية ومنع هدر الميزانيات.',
        },
        {
          id: 'ipma',
          label: 'IPMA ICB4',
          rightTitle: 'بناء الكفاءة القيادية والسلوكية للمدير',
          rightKeyPhrase: '29 كفاءة تغطي السياق والأفراد والممارسة بتقييم عملي رباعي المستويات',
          rightScore: 95,
          rightColor: '#10B981',
          rightBadge: 'كفاءة بشرية',
          leftTitle: 'توفير إجراءات تنفيذية مفصلة',
          leftKeyPhrase: 'لا يفرض خطوات تشغيلية بل يرفع قدرة المدير على قيادة أي منهجية',
          leftScore: 52,
          leftColor: '#38BDF8',
          leftBadge: 'مرجع أفراد',
          visualTakeaway: 'يركز على العنصر الحاسم الذي يضمن نجاح جميع المعايير الأخرى: الإنسان.',
        },
        {
          id: 'iso-scrum',
          label: 'ISO 21502 + Scrum',
          rightTitle: 'التوازن بين الحوكمة الدولية وسرعة التسليم',
          rightKeyPhrase: 'ISO 21502 تضبط الحوكمة والأدوار، وScrum يطلق الميزات كل أسبوعين',
          rightScore: 98,
          rightColor: '#10B981',
          rightBadge: 'المزيج الأمثل',
          leftTitle: 'التعقيد البيروقراطي (منخفض جداً)',
          leftKeyPhrase: 'إلغاء الوثائق المكررة والاكتفاء ببوابات قرار شفافة وتقارير Sprint',
          leftScore: 24,
          leftColor: '#10B981',
          leftBadge: 'خفة عالية',
          visualTakeaway: 'الدمج بين ISO 21502 وScrum يحقق حوكمة واضحة مع مرونة عالية في التنفيذ.',
        },
      ],
    };
  }

  const rows = slide.table?.rows.slice(0, 4) || [];
  const col1Header = slide.table?.comparisonHeaders[0] || 'المعيار الأول';
  const col2Header = slide.table?.comparisonHeaders[1] || 'المعيار الثاني';

  return {
    headerTitle: 'مقارنة بصرية للمعايير الأساسية',
    criteria: rows.map((r, idx) => ({
      id: `row-${idx}`,
      label: r.criterion,
      rightTitle: col1Header,
      rightKeyPhrase: r.values[0] || '',
      rightScore: 86,
      rightColor: '#38BDF8',
      rightBadge: 'معياري',
      leftTitle: col2Header,
      leftKeyPhrase: r.values[1] || '',
      leftScore: 84,
      leftColor: '#10B981',
      leftBadge: 'تطبيقي',
      visualTakeaway: slide.table?.footnote || slide.keyTakeaway || '',
    })),
  };
}

export const InteractiveVisualTable: React.FC<{
  slide: SlideData;
  activeStepIndex?: number;
  onSelectStep?: (idx: number) => void;
}> = ({ slide, activeStepIndex = 0, onSelectStep }) => {
  const { headerTitle, criteria } = getVisualTableCriteria(slide);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  useEffect(() => {
    if (activeStepIndex >= 0 && activeStepIndex < criteria.length) {
      setSelectedIdx(activeStepIndex);
    }
  }, [activeStepIndex, criteria.length]);

  const active = criteria[selectedIdx] || criteria[0];
  if (!active) return null;

  const handleSelect = (idx: number) => {
    setSelectedIdx(idx);
    onSelectStep?.(idx);
  };

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3F3F46] pb-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF] break-words">
            <BidiText text={headerTitle} />
          </span>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#3F3F46] text-[#10B981] shrink-0">
          مقارنة تفاعلية
        </span>
      </div>

      {/* Selector Tabs */}
      <div className="grid grid-cols-2 gap-2 shrink-0">
        {criteria.map((c, idx) => {
          const isSelected = idx === selectedIdx;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border text-right truncate ${
                isSelected
                  ? 'bg-[#18181B] border-[#38BDF8] text-[#FFFFFF] shadow-sm'
                  : 'bg-[#18181B]/60 border-[#3F3F46] text-[#D4D4D8] hover:border-[#71717A]'
              }`}
            >
              <BidiText text={`${idx + 1}. ${c.label}`} />
            </button>
          );
        })}
      </div>

      {/* Visual Score Bars */}
      <div className="flex-1 min-h-0 flex flex-col justify-center gap-3">
        <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-[#FFFFFF]">
              <BidiText text={active.rightTitle} />
            </span>
            <span
              className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#27272A] border shrink-0"
              style={{ color: active.rightColor, borderColor: `${active.rightColor}66` }}
            >
              {active.rightBadge}
            </span>
          </div>
          <p className="text-xs text-[#D4D4D8] leading-relaxed">
            <BidiText text={active.rightKeyPhrase} />
          </p>
          <div className="w-full h-2 bg-[#27272A] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${active.rightScore}%`, backgroundColor: active.rightColor }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-[#FFFFFF]">
              <BidiText text={active.leftTitle} />
            </span>
            <span
              className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#27272A] border shrink-0"
              style={{ color: active.leftColor, borderColor: `${active.leftColor}66` }}
            >
              {active.leftBadge}
            </span>
          </div>
          <p className="text-xs text-[#D4D4D8] leading-relaxed">
            <BidiText text={active.leftKeyPhrase} />
          </p>
          <div className="w-full h-2 bg-[#27272A] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${active.leftScore}%`, backgroundColor: active.leftColor }}
            />
          </div>
        </div>
      </div>

      {/* Takeaway */}
      <div className="rounded-lg bg-[#18181B] border border-[#10B981]/40 px-3 py-2 text-xs text-[#F4F4F5] shrink-0">
        <span className="font-bold text-[#10B981] ml-1">الخلاصة المقارنة:</span>
        <BidiText text={active.visualTakeaway} />
      </div>
    </div>
  );
};

/**
 * 2. Interactive PRINCE2 Governance & Management-by-Exception Widget (Slide 9)
 */
export const Prince2GovernanceWidget: React.FC<SyncedWidgetProps> = ({
  activeStepIndex = 0,
  onSelectStep,
}) => {
  const [selectedTier, setSelectedTier] = useState<number>(0);

  useEffect(() => {
    if (activeStepIndex >= 0 && activeStepIndex <= 2) {
      setSelectedTier(activeStepIndex);
    }
  }, [activeStepIndex]);

  const tiers = [
    {
      name: 'مجلس المشروع (Project Board)',
      role: 'التوجيه الاستراتيجي والمبرر التجاري',
      color: '#A855F7',
      members: ['المدير التنفيذي (Executive)', 'ممثل المستخدمين (Senior User)', 'ممثل الموردين (Senior Supplier)'],
      authority: 'يعتمد بدء وإغلاق كل مرحلة، ويتدخل فقط عند تجاوز حدود التسامح (Management by Exception).',
    },
    {
      name: 'مدير المشروع (Project Manager)',
      role: 'الإدارة اليومية وضبط حدود التسامح',
      color: '#38BDF8',
      members: ['تخطيط المراحل والمخاطر', 'توجيه فرق العمل وتوزيع الحزم', 'إعداد تقارير التقدم والاستثناء'],
      authority: 'يدير التنفيذ باستقلالية كاملة ما دام الأداء ضمن حدود التسامح للوقت والتكلفة والنطاق.',
    },
    {
      name: 'قادة الفرق (Team Managers)',
      role: 'إنتاج المخرجات وضمان الجودة',
      color: '#10B981',
      members: ['استلام حزم العمل (Work Packages)', 'التنفيذ التقني وفحص الجودة', 'تسليم المنتجات المعتمدة'],
      authority: 'مسؤولون عن تسليم منتجات عالية الجودة مطابقة لمواصفات القبول المحددة مسبقاً.',
    },
  ];

  const active = tiers[selectedTier] || tiers[0];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#A855F7] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
            هيكل حوكمة PRINCE2 (3 مستويات)
          </span>
        </div>
        <span className="text-[11px] font-mono font-bold text-[#F59E0B] bg-[#18181B] px-2 py-0.5 rounded border border-[#F59E0B]/40">
          Business Case Gate
        </span>
      </div>

      {/* Tier Pyramid Buttons */}
      <div className="space-y-2 my-auto">
        {tiers.map((tier, idx) => {
          const isSelected = selectedTier === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSelectedTier(idx);
                onSelectStep?.(idx);
              }}
              style={isSelected ? { borderColor: tier.color } : undefined}
              className={`w-full text-right p-3 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#18181B] shadow-md'
                  : 'bg-[#18181B]/60 border-[#3F3F46] hover:border-[#71717A]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
                  <BidiText text={tier.name} />
                </span>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#27272A] border shrink-0"
                  style={{ color: tier.color, borderColor: `${tier.color}66` }}
                >
                  المستوى 0{idx + 1}
                </span>
              </div>
              <p className="text-[11px] text-[#D4D4D8] mt-1">{tier.role}</p>
            </button>
          );
        })}
      </div>

      {/* Active Tier Details */}
      <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3 space-y-2 shrink-0">
        <div className="flex flex-wrap gap-1.5">
          {active.members.map((m, i) => (
            <span
              key={i}
              className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#27272A] border border-[#3F3F46] text-[#FFFFFF]"
            >
              <BidiText text={m} />
            </span>
          ))}
        </div>
        <p className="text-xs text-[#F4F4F5] leading-relaxed">
          <BidiText text={active.authority} />
        </p>
      </div>
    </div>
  );
};

/**
 * 3. Interactive Toggle: ISO 21500:2021 vs ISO 21502:2020 (Slide 14)
 */
export const IsoEvolutionToggle: React.FC = () => {
  const [mode, setMode] = useState<'21502' | '21500'>('21502');

  const data =
    mode === '21502'
      ? {
          code: 'ISO 21502:2020',
          title: 'إرشادات إدارة المشروع الواحد (الممارسات العملية)',
          color: '#10B981',
          bullets: [
            'تحول من مجموعات العمليات إلى ممارسات متكاملة وإدارية (17 ممارسة مرنة).',
            'تحديد واضح لأدوار المنظمة الراعية والراعي التنفيذي ومدير المشروع وقادة الفرق.',
            'تركيز مباشر على المنافع (Benefits) والمخرجات (Outcomes) وبوابات القرار.',
            'قابلة للتطبيق بسلاسة مع المناهج التنبؤية والتكيفية (Scrum) والهجينة.',
          ],
          badge: 'المرجع التطبيقي المعتمد',
        }
      : {
          code: 'ISO 21500:2021',
          title: 'الإطار المظلة للسياق والمفاهيم (المحافظ والبرامج والمشاريع)',
          color: '#38BDF8',
          bullets: [
            'وثيقة قياسية عليا توحد لغة ومفاهيم الحوكمة عبر كامل عائلة مواصفات ISO/TC 258.',
            'تشرح العلاقة الاستراتيجية بين المنظمة والمحافظ الاستثمارية والبرامج والمشاريع.',
            'توضح أثر البيئة الداخلية والخارجية والامتثال التنظيمي على توجيه المشاريع.',
            'تستكملها عملياً ISO 21502 للمشاريع وISO 21503 للبرامج وISO 21504 للمحافظ.',
          ],
          badge: 'الإطار المفاهيمي المظلة',
        };

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
            مقارنة تفاعلية: ISO 21500 مقابل ISO 21502
          </span>
        </div>
        <span
          className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#18181B] border shrink-0"
          style={{ color: data.color, borderColor: `${data.color}66` }}
        >
          {data.badge}
        </span>
      </div>

      {/* Toggle Buttons */}
      <div className="grid grid-cols-2 gap-2 bg-[#18181B] p-1.5 rounded-xl border border-[#3F3F46] shrink-0">
        <button
          type="button"
          onClick={() => setMode('21502')}
          className={`py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer ${
            mode === '21502'
              ? 'bg-[#10B981] text-[#18181B] shadow-md'
              : 'text-[#D4D4D8] hover:text-[#FFFFFF]'
          }`}
        >
          ISO 21502:2020 (المشاريع)
        </button>
        <button
          type="button"
          onClick={() => setMode('21500')}
          className={`py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer ${
            mode === '21500'
              ? 'bg-[#38BDF8] text-[#18181B] shadow-md'
              : 'text-[#D4D4D8] hover:text-[#FFFFFF]'
          }`}
        >
          ISO 21500:2021 (المظلة)
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 rounded-xl bg-[#18181B] border border-[#3F3F46] p-3.5 flex flex-col justify-between gap-2.5 overflow-y-auto">
        <div>
          <div className="text-xs font-mono font-black mb-1" style={{ color: data.color }}>
            {data.code}
          </div>
          <h4 className="text-xs sm:text-sm font-black text-[#FFFFFF] leading-snug">
            <BidiText text={data.title} />
          </h4>
        </div>
        <div className="space-y-2">
          {data.bullets.map((b, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 rounded-lg bg-[#27272A] border border-[#3F3F46] p-2.5 text-xs text-[#F4F4F5] leading-relaxed"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: data.color }} />
              <span>
                <BidiText text={b} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 4. Case Study Slide 18: Interactive Crisis Diagnosis Dashboard
 */
export const CaseCrisisDashboard: React.FC<SyncedWidgetProps> = ({
  activeStepIndex = 0,
  onSelectStep,
}) => {
  const crises = [
    {
      title: 'تأخر التسليم الزمني',
      metric: '+42%',
      sub: 'انحراف عن الجدول المخطط (6 أشهر)',
      color: '#EF4444',
      icon: Clock,
      bar: 86,
      cause: 'الانتظار حتى نهاية التطوير لاختبار المنصة وفق الأسلوب الشلالي الجامد.',
    },
    {
      title: 'تضخم الميزانية والتكاليف',
      metric: '+35%',
      sub: 'تجاوز سقف 120,000$ المخصص',
      color: '#F59E0B',
      icon: DollarSign,
      bar: 78,
      cause: 'زحف النطاق (Scope Creep) وارتفاع كلفة إعادة العمل بسبب غياب ضبط التغيير.',
    },
    {
      title: 'تضارب الأدوار والصلاحيات',
      metric: '3 جهات',
      sub: 'تُصدر أوامر متضاربة للفريق التقني',
      color: '#A855F7',
      icon: Users,
      bar: 92,
      cause: 'غياب راعٍ تنفيذي ومالك منتج واحد يرتّب الأولويات حسب القيمة.',
    },
  ];

  const activeIdx = Math.min(activeStepIndex, 2);

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
            لوحة تشخيص أزمة المنصة الرقمية (قبل المعايير)
          </span>
        </div>
        <span className="text-[11px] font-mono font-bold text-[#EF4444] bg-[#18181B] px-2 py-0.5 rounded border border-[#EF4444]/40">
          حالة حرجة
        </span>
      </div>

      <div className="space-y-2.5 my-auto">
        {crises.map((item, idx) => {
          const Icon = item.icon;
          const isSelected = activeIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectStep?.(idx)}
              style={isSelected ? { borderColor: item.color } : undefined}
              className={`w-full text-right rounded-xl p-3 border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#18181B] shadow-md'
                  : 'bg-[#18181B]/70 border-[#3F3F46] hover:border-[#71717A]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" style={{ color: item.color }} />
                  <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
                    {item.title}
                  </span>
                </div>
                <span
                  dir="ltr"
                  className="text-sm font-mono font-black px-2 py-0.5 rounded bg-[#27272A] border"
                  style={{ color: item.color, borderColor: `${item.color}66` }}
                >
                  {item.metric}
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#27272A] rounded-full overflow-hidden mb-1.5">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${item.bar}%`, backgroundColor: item.color }}
                />
              </div>
              <p className="text-[11px] text-[#D4D4D8] leading-snug">
                <BidiText text={item.cause} />
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg bg-[#18181B] border border-[#F59E0B]/40 p-2.5 text-xs text-[#F4F4F5] shrink-0">
        <span className="font-black text-[#F59E0B] ml-1">مؤشر أداء التكلفة قبل التدخل:</span>
        <span dir="ltr" className="font-mono font-bold text-[#EF4444]">
          CPI = 0.74
        </span>{' '}
        (كل دولار مُنفق أنتج 0.74$ قيمة فعلية فقط).
      </div>
    </div>
  );
};

/**
 * 5. Case Study Slide 19: Governance & RACI Blueprint (ISO 21502 + PMBOK 7)
 */
export const CaseGovernanceBlueprint: React.FC<SyncedWidgetProps> = ({
  activeStepIndex = 0,
  onSelectStep,
}) => {
  const rows = [
    {
      decision: 'اعتماد الميزانية والمبرر التجاري',
      sponsor: 'A',
      pm: 'R',
      po: 'C',
      team: 'I',
    },
    {
      decision: 'تقييم وطلبات التغيير (Change Control)',
      sponsor: 'A',
      pm: 'R',
      po: 'R',
      team: 'C',
    },
    {
      decision: 'ترتيب أولويات Product Backlog',
      sponsor: 'I',
      pm: 'C',
      po: 'A/R',
      team: 'C',
    },
    {
      decision: 'التنفيذ البرمجي وجودة الاختبار',
      sponsor: 'I',
      pm: 'I',
      po: 'C',
      team: 'A/R',
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[#10B981] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
            مصفوفة الحوكمة والمسؤوليات (RACI — ISO 21502)
          </span>
        </div>
        <span className="text-[11px] font-bold text-[#10B981] bg-[#18181B] px-2 py-0.5 rounded border border-[#10B981]/40">
          إنهاء التضارب
        </span>
      </div>

      <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] overflow-x-auto my-auto">
        <table className="w-full text-right border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#3F3F46] text-[#A1A1AA]">
              <th className="p-2.5 font-bold">القرار / النشاط</th>
              <th className="p-2 text-center font-bold text-[#A855F7]">الراعي</th>
              <th className="p-2 text-center font-bold text-[#38BDF8]">المدير</th>
              <th className="p-2 text-center font-bold text-[#10B981]">PO</th>
              <th className="p-2 text-center font-bold text-[#F59E0B]">الفريق</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => {
              const isSelected = activeStepIndex === idx;
              return (
                <tr
                  key={idx}
                  onClick={() => onSelectStep?.(idx)}
                  className={`border-b border-[#27272A] last:border-0 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#27272A]' : 'hover:bg-[#27272A]/60'
                  }`}
                >
                  <td className="p-2.5 font-bold text-[#FFFFFF]">
                    <BidiText text={r.decision} />
                  </td>
                  <td className="p-2 text-center font-mono font-black text-[#A855F7]">{r.sponsor}</td>
                  <td className="p-2 text-center font-mono font-black text-[#38BDF8]">{r.pm}</td>
                  <td className="p-2 text-center font-mono font-black text-[#10B981]">{r.po}</td>
                  <td className="p-2 text-center font-mono font-black text-[#F59E0B]">{r.team}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10.5px] shrink-0">
        <div className="bg-[#18181B] border border-[#3F3F46] rounded-lg p-1.5 text-center">
          <span className="font-mono font-black text-[#10B981]">R</span>: منفّذ
        </div>
        <div className="bg-[#18181B] border border-[#3F3F46] rounded-lg p-1.5 text-center">
          <span className="font-mono font-black text-[#A855F7]">A</span>: صاحب قرار
        </div>
        <div className="bg-[#18181B] border border-[#3F3F46] rounded-lg p-1.5 text-center">
          <span className="font-mono font-black text-[#38BDF8]">C</span>: يُستشار
        </div>
        <div className="bg-[#18181B] border border-[#3F3F46] rounded-lg p-1.5 text-center">
          <span className="font-mono font-black text-[#F59E0B]">I</span>: يُبلَّغ
        </div>
      </div>
    </div>
  );
};

/**
 * 6. Case Study Slide 21: Interactive Before vs After Impact Dashboard
 */
export const CaseImpactComparison: React.FC = () => {
  const [view, setView] = useState<'after' | 'before'>('after');

  const metrics = [
    {
      label: 'الانحراف الزمني عن الجدول',
      beforeDisplay: '+42%',
      afterDisplay: '+6%',
      beforeBar: 84,
      afterBar: 12,
      goodWhenLow: true,
    },
    {
      label: 'تجاوز الميزانية المخططة',
      beforeDisplay: '+35%',
      afterDisplay: '+4%',
      beforeBar: 75,
      afterBar: 9,
      goodWhenLow: true,
    },
    {
      label: 'مؤشر كفاءة التكلفة (CPI)',
      beforeDisplay: '0.74',
      afterDisplay: '0.96',
      beforeBar: 54,
      afterBar: 96,
      goodWhenLow: false,
    },
    {
      label: 'رضا أصحاب المصلحة والمستخدمين',
      beforeDisplay: '48%',
      afterDisplay: '89%',
      beforeBar: 48,
      afterBar: 89,
      goodWhenLow: false,
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#10B981] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
            قياس الأثر: قبل وبعد الدمج المعياري
          </span>
        </div>
        <span className="text-[11px] font-mono font-bold text-[#38BDF8] bg-[#18181B] px-2 py-0.5 rounded border border-[#38BDF8]/40">
          ISO + PMBOK + Scrum
        </span>
      </div>

      {/* Before / After Toggle */}
      <div className="grid grid-cols-2 gap-2 bg-[#18181B] p-1.5 rounded-xl border border-[#3F3F46] shrink-0">
        <button
          type="button"
          onClick={() => setView('after')}
          className={`py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            view === 'after'
              ? 'bg-[#10B981] text-[#18181B] shadow-md'
              : 'text-[#D4D4D8] hover:text-[#FFFFFF]'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          بعد الدمج الهجين
        </button>
        <button
          type="button"
          onClick={() => setView('before')}
          className={`py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            view === 'before'
              ? 'bg-[#EF4444] text-[#FFFFFF] shadow-md'
              : 'text-[#D4D4D8] hover:text-[#FFFFFF]'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          قبل المعايير (الأزمة)
        </button>
      </div>

      {/* Animated KPI Bars */}
      <div className="space-y-2.5 my-auto">
        {metrics.map((m, idx) => {
          const isAfter = view === 'after';
          const barWidth = isAfter ? m.afterBar : m.beforeBar;
          const displayVal = isAfter ? m.afterDisplay : m.beforeDisplay;
          const barColor = isAfter ? '#10B981' : '#EF4444';

          return (
            <div
              key={idx}
              className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#FFFFFF]">{m.label}</span>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-[11px] text-[#71717A] line-through">
                    {isAfter ? m.beforeDisplay : ''}
                  </span>
                  <span
                    dir="ltr"
                    className="font-black px-2 py-0.5 rounded bg-[#27272A] border"
                    style={{ color: barColor, borderColor: `${barColor}66` }}
                  >
                    {displayVal}
                  </span>
                </div>
              </div>
              <div className="w-full h-2 bg-[#27272A] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${barWidth}%`, backgroundColor: barColor }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg bg-[#18181B] border border-[#10B981]/40 px-3 py-2 text-xs text-[#F4F4F5] shrink-0">
        <span className="font-black text-[#10B981] ml-1">النتيجة النهائية:</span>
        انخفاض الأعطال البرمجية 68% وتسليم MVP في الموعد المحدد داخل المظلة الحوكمية.
      </div>
    </div>
  );
};
