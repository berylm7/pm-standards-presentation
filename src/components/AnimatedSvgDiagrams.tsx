import React from 'react';
import { BidiText } from './BidiText';
import {
  Globe,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Award,
  Layers,
  ShieldCheck,
  History,
  GitCompare,
  Cpu,
  AlertTriangle,
  Swords,
  ChevronLeft,
} from 'lucide-react';

/**
 * Reusable Animated Downward Arrow (↓) for Mobile (<768px) Vertical Flows & Timelines
 */
const MobileDownArrow: React.FC<{ color?: string; label?: string }> = ({
  color = '#38BDF8',
  label,
}) => (
  <div className="flex items-center justify-center gap-2 py-0.5 shrink-0">
    <svg viewBox="0 0 24 32" className="w-5 h-7 select-none shrink-0" aria-hidden="true">
      <line
        x1="12"
        y1="2"
        x2="12"
        y2="24"
        stroke={color}
        strokeWidth="2.8"
        className="animate-svg-flow"
      />
      <polygon points="12,30 6,21 18,21" fill={color} />
      <circle r="3" fill={color}>
        <animateMotion dur="1.5s" repeatCount="indefinite" path="M 12 2 L 12 26" />
      </circle>
    </svg>
    {label && (
      <span className="text-[11px] font-black" style={{ color }}>
        {label}
      </span>
    )}
  </div>
);

/**
 * SLIDE 2: Introduction — Auto-Animated Problem -> Standards -> Success Flowchart
 * Desktop (>=768px): Horizontal RTL SVG | Mobile (<768px): Vertical Cards with ↓ Arrows
 */
export const IntroFlowDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        المسار المنهجي: من الفوضى إلى النجاح القياسي
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8]">
        مخطط تدفقي تلقائي
      </span>
    </div>

    {/* MOBILE (<768px): Clean Vertical Flow with Downward Arrows */}
    <div className="flex md:hidden flex-col gap-1 w-full max-w-full">
      <div className="rounded-xl bg-[#18181B] border border-[#EF4444]/80 p-3 space-y-1">
        <div className="text-xs font-black text-[#EF4444]">1. فوضى المشاريع</div>
        <div className="text-[12px] text-[#F4F4F5] leading-relaxed">
          • غياب لغة إدارية موحدة • زحف النطاق والتأخير • تضخم الميزانية والهدر
        </div>
        <div className="text-[11px] font-bold text-[#FCA5A5]">(اجتهاد فردي غير منضبط)</div>
      </div>

      <MobileDownArrow color="#38BDF8" />

      <div className="rounded-xl bg-[#18181B] border-2 border-[#38BDF8] p-3 space-y-2">
        <div className="text-xs font-black text-[#38BDF8]">2. المعايير الدولية</div>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <span dir="ltr" className="rounded-md bg-[#27272A] border border-[#38BDF8]/50 py-1 px-1 text-[10.5px] font-mono font-bold text-[#FFFFFF]">
            PMBOK · PRINCE2
          </span>
          <span dir="ltr" className="rounded-md bg-[#27272A] border border-[#F59E0B]/50 py-1 px-1 text-[10.5px] font-mono font-bold text-[#FFFFFF]">
            ISO 21502
          </span>
          <span dir="ltr" className="rounded-md bg-[#27272A] border border-[#10B981]/50 py-1 px-1 text-[10.5px] font-mono font-bold text-[#FFFFFF]">
            IPMA · Scrum
          </span>
        </div>
        <div className="text-[11px] font-bold text-[#7DD3FC]">(حوكمة + تكييف مرن)</div>
      </div>

      <MobileDownArrow color="#10B981" />

      <div className="rounded-xl bg-[#18181B] border border-[#10B981]/80 p-3 space-y-1">
        <div className="text-xs font-black text-[#10B981]">3. نجاح المشروع</div>
        <div className="text-[12px] text-[#F4F4F5] leading-relaxed">
          • وضوح الأدوار والقرار • ضبط الوقت والميزانية • تعظيم القيمة للعميل
        </div>
        <div className="text-[11px] font-bold text-[#6EE7B7]">(نضج مؤسسي مستدام)</div>
      </div>
    </div>

    {/* DESKTOP (>=768px): Horizontal Animated SVG */}
    <div className="hidden md:flex flex-1 items-center justify-center min-h-0 w-full max-w-full">
      <svg
        viewBox="0 0 540 250"
        className="w-full max-w-full h-auto max-h-[260px] select-none"
        role="img"
        aria-label="مخطط التحول من فوضى المشاريع إلى النجاح عبر المعايير الدولية"
      >
        <rect x="372" y="42" width="152" height="156" rx="16" fill="#18181B" stroke="#EF4444" strokeWidth="2.2" />
        <text x="448" y="72" textAnchor="middle" fill="#EF4444" fontSize="13" fontWeight="800">
          1. فوضى المشاريع
        </text>
        <text x="448" y="102" textAnchor="middle" fill="#F4F4F5" fontSize="11">
          • غياب لغة إدارية موحدة
        </text>
        <text x="448" y="126" textAnchor="middle" fill="#F4F4F5" fontSize="11">
          • زحف النطاق والتأخير
        </text>
        <text x="448" y="150" textAnchor="middle" fill="#F4F4F5" fontSize="11">
          • تضخم الميزانية والهدر
        </text>
        <text x="448" y="176" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="700">
          (اجتهاد فردي غير منضبط)
        </text>

        <line x1="368" y1="120" x2="342" y2="120" stroke="#38BDF8" strokeWidth="3" className="animate-svg-flow" />
        <polygon points="338,120 349,113 349,127" fill="#38BDF8" />
        <circle r="4.5" fill="#38BDF8">
          <animateMotion dur="1.8s" repeatCount="indefinite" path="M 368 120 L 340 120" />
        </circle>

        <rect x="194" y="28" width="142" height="184" rx="16" fill="#18181B" stroke="#38BDF8" strokeWidth="2.6" />
        <text x="265" y="60" textAnchor="middle" fill="#38BDF8" fontSize="13" fontWeight="800">
          2. المعايير الدولية
        </text>
        <rect x="210" y="74" width="110" height="24" rx="6" fill="#27272A" stroke="#38BDF8" strokeOpacity="0.5" />
        <text x="265" y="90" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          PMBOK · PRINCE2
        </text>
        <rect x="210" y="106" width="110" height="24" rx="6" fill="#27272A" stroke="#F59E0B" strokeOpacity="0.5" />
        <text x="265" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ISO 21502
        </text>
        <rect x="210" y="138" width="110" height="24" rx="6" fill="#27272A" stroke="#10B981" strokeOpacity="0.5" />
        <text x="265" y="154" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          IPMA · Scrum
        </text>
        <text x="265" y="192" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="700">
          (حوكمة + تكييف مرن)
        </text>

        <line x1="190" y1="120" x2="164" y2="120" stroke="#10B981" strokeWidth="3" className="animate-svg-flow" />
        <polygon points="160,120 171,113 171,127" fill="#10B981" />
        <circle r="4.5" fill="#10B981">
          <animateMotion dur="1.8s" begin="0.5s" repeatCount="indefinite" path="M 190 120 L 162 120" />
        </circle>

        <rect x="16" y="42" width="142" height="156" rx="16" fill="#18181B" stroke="#10B981" strokeWidth="2.4" />
        <text x="87" y="72" textAnchor="middle" fill="#10B981" fontSize="13" fontWeight="800">
          3. نجاح المشروع
        </text>
        <text x="87" y="102" textAnchor="middle" fill="#F4F4F5" fontSize="11">
          • وضوح الأدوار والقرار
        </text>
        <text x="87" y="126" textAnchor="middle" fill="#F4F4F5" fontSize="11">
          • ضبط الوقت والميزانية
        </text>
        <text x="87" y="150" textAnchor="middle" fill="#F4F4F5" fontSize="11">
          • تعظيم القيمة للعميل
        </text>
        <text x="87" y="176" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
          (نضج مؤسسي مستدام)
        </text>
      </svg>
    </div>

    <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] px-3.5 py-2.5 text-xs text-[#F4F4F5] flex items-center gap-2 shrink-0">
      <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
      <span>اتجاه التأثير: معالجة العشوائية بالمعايير الدولية تقود مباشرة إلى تسليم قيمة موثوقة.</span>
    </div>
  </div>
);

/**
 * SLIDE 3: Chapter 1 Req 1 — Project Value Triangle + Global Language Banner
 * Responsive SVG scaled cleanly via viewBox (`w-full h-auto max-w-full`) with high-legibility labels
 */
export const ProjectTriangleAndLanguageDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        المثلث الحديدي الموسّع (6 قيود) وفوائد توحيد اللغة العالمية
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
        6 قيود · 4 فوائد
      </span>
    </div>

    <div className="flex-1 flex items-center justify-center min-h-0 w-full max-w-full">
      <svg
        viewBox="0 0 500 245"
        className="w-full max-w-full h-auto max-h-[245px] select-none"
        role="img"
        aria-label="المثلث الحديدي الموسع ذو القيود الستة لإدارة المشاريع"
      >
        <polygon
          points="250,36 418,206 82,206"
          fill="#18181B"
          fillOpacity="0.7"
          stroke="#52525B"
          strokeWidth="2.4"
          className="animate-svg-flow"
        />
        <circle r="5" fill="#38BDF8">
          <animateMotion dur="4.2s" repeatCount="indefinite" path="M 250 36 L 418 206 L 82 206 Z" />
        </circle>

        <rect x="164" y="6" width="172" height="52" rx="11" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
        <text x="250" y="27" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          SCOPE · QUALITY
        </text>
        <text x="250" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
          النطاق + الجودة
        </text>

        <rect x="330" y="180" width="162" height="52" rx="11" fill="#18181B" stroke="#10B981" strokeWidth="2.2" />
        <text x="411" y="201" textAnchor="middle" fill="#10B981" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          TIME · SCHEDULE
        </text>
        <text x="411" y="221" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
          الجدول الزمني
        </text>

        <rect x="8" y="180" width="162" height="52" rx="11" fill="#18181B" stroke="#A855F7" strokeWidth="2.2" />
        <text x="89" y="201" textAnchor="middle" fill="#A855F7" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          COST · RISK
        </text>
        <text x="89" y="221" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
          التكلفة + المخاطر
        </text>

        <circle cx="250" cy="138" r="44" fill="#18181B" stroke="#F59E0B" strokeWidth="2.8" />
        <text x="250" y="132" textAnchor="middle" fill="#F59E0B" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          VALUE
        </text>
        <text x="250" y="152" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="700">
          القيمة والأثر
        </text>
      </svg>
    </div>

    <div className="rounded-xl bg-[#18181B] border border-[#38BDF8]/40 p-3 flex flex-col gap-2 shrink-0">
      <div className="flex items-center gap-2 text-xs font-black text-[#38BDF8]">
        <Globe className="w-4 h-4 shrink-0" />
        <span>4 فوائد ملموسة لتوحيد لغة العمل والممارسات المهنية</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11.5px] text-[#F4F4F5]">
        <div className="rounded-lg bg-[#27272A] px-2.5 py-1.5">1. لغة وتقارير دولية موحدة</div>
        <div className="rounded-lg bg-[#27272A] px-2.5 py-1.5">2. تكرار النجاح ومقارنة الأداء</div>
        <div className="rounded-lg bg-[#27272A] px-2.5 py-1.5">3. تقليص النزاعات وازدواجية الجهد</div>
        <div className="rounded-lg bg-[#27272A] px-2.5 py-1.5">4. تسريع دمج الكفاءات والحوكمة</div>
      </div>
    </div>
  </div>
);

/**
 * SLIDE 6: Chapter 2 Req 1 — Open Visual Comparison Cards Linked by Arrows: PMBOK 7 <-> PRINCE2
 */
export const PmbokVsPrince2VisualCompare: React.FC = () => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        مقارنة بصرية مفتوحة: PMBOK 7 ⇄ PRINCE2
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#A855F7]/40 text-[#A855F7]">
        علاقة تكامل
      </span>
    </div>

    <div className="flex-1 grid grid-cols-1 md:grid-cols-11 gap-2.5 items-stretch min-h-0">
      <div className="md:col-span-5 rounded-xl bg-[#18181B] border-2 border-[#38BDF8]/70 p-3.5 flex flex-col justify-between gap-2">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span dir="ltr" className="font-mono text-sm font-black text-[#38BDF8]">PMBOK 7</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#27272A] text-[#38BDF8]">PMI</span>
          </div>
          <div className="text-xs font-black text-[#FFFFFF]">مرجع معرفي قائم على المبادئ والقيمة</div>
          <ul className="space-y-1.5 text-[11.5px] text-[#F4F4F5] pt-1 leading-snug">
            <li>• <strong className="text-[#7DD3FC]">12 مبدأً:</strong> الإشراف، القيمة، التفكير النظمي، التكيّف والمرونة</li>
            <li>• <strong className="text-[#7DD3FC]">8 نطاقات أداء:</strong> أصحاب المصلحة، الفريق، التخطيط، التسليم، القياس، عدم اليقين</li>
            <li>• تكييف مرن (Tailoring) يواكب التنبؤي والهجين والمرن</li>
          </ul>
        </div>
        <div className="rounded-lg bg-[#27272A] border border-[#38BDF8]/40 px-2.5 py-1.5 text-[11px]">
          <span className="font-black text-[#38BDF8]">مثال واقعي: </span>
          <span className="text-[#FFFFFF] font-bold">مشاريع NASA وBoeing الفضائية والهندسية</span>
        </div>
      </div>

      {/* Responsive Connector: Vertical ⇅ on mobile, horizontal ⇄ on desktop */}
      <div className="md:col-span-1 flex items-center justify-center py-0.5">
        <div className="md:hidden">
          <MobileDownArrow color="#F59E0B" label="تكامل ⇅" />
        </div>
        <svg viewBox="0 0 44 120" className="hidden md:block w-10 h-28 select-none">
          <line x1="22" y1="18" x2="22" y2="102" stroke="#F59E0B" strokeWidth="2.5" className="animate-svg-flow" />
          <circle cx="22" cy="60" r="16" fill="#18181B" stroke="#F59E0B" strokeWidth="2" />
          <text x="22" y="64" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="900">
            ⇄
          </text>
        </svg>
      </div>

      <div className="md:col-span-5 rounded-xl bg-[#18181B] border-2 border-[#A855F7]/70 p-3.5 flex flex-col justify-between gap-2">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span dir="ltr" className="font-mono text-sm font-black text-[#A855F7]">PRINCE2</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#27272A] text-[#A855F7]">PeopleCert</span>
          </div>
          <div className="text-xs font-black text-[#FFFFFF]">منهجية حوكمة صارمة ومراحل إدارية</div>
          <ul className="space-y-1.5 text-[11.5px] text-[#F4F4F5] pt-1 leading-snug">
            <li>• <strong className="text-[#D8B4FE]">7 مبادئ:</strong> التبرير التجاري المستمر (Business Case) والتعلّم المستمر</li>
            <li>• <strong className="text-[#D8B4FE]">الإدارة بالاستثناء:</strong> تفويض صلاحيات بهوامش سماح ومجلس مشروع</li>
            <li>• <strong className="text-[#D8B4FE]">الإدارة بالمراحل:</strong> تقسيم العمل وبوابات قرار قبل كل مرحلة</li>
          </ul>
        </div>
        <div className="rounded-lg bg-[#27272A] border border-[#A855F7]/40 px-2.5 py-1.5 text-[11px]">
          <span className="font-black text-[#A855F7]">مثال واقعي: </span>
          <span className="text-[#FFFFFF] font-bold">المشاريع الحكومية البريطانية والأوروبية</span>
        </div>
      </div>
    </div>

    <div className="rounded-xl bg-[#18181B] border border-[#F59E0B]/40 px-3 py-2 text-xs text-[#F4F4F5] text-center shrink-0">
      <span className="font-black text-[#F59E0B]">قاعدة التكامل: </span>
      حوكمة وبوابات <bdi dir="ltr" className="font-mono font-bold text-[#A855F7]">PRINCE2</bdi> + مبادئ وأدوات القيمة في{' '}
      <bdi dir="ltr" className="font-mono font-bold text-[#38BDF8]">PMBOK 7</bdi>.
    </div>
  </div>
);

/**
 * SLIDE 7: Chapter 2 Req 2 — IPMA ICB4 Competence Model
 * Desktop (>=768px): 3-Column Converging SVG | Mobile (<768px): Vertical Stacked Cards ↓ Manager Hub
 */
export const IpmaCompetenceTriadDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        عين الكفاءة في IPMA ICB4 (29 عنصراً + 4 مستويات اعتماد)
      </span>
      <span dir="ltr" className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
        Eye of Competence
      </span>
    </div>

    {/* MOBILE (<768px): Vertical Stacked Competence Pillars -> Bottom Hub */}
    <div className="flex md:hidden flex-col gap-2 w-full max-w-full">
      {[
        { count: '14', title: 'الكفاءات التقنية / الممارسة', en: 'Practice', desc: 'المتطلبات · الجدولة · الموارد · المخاطر · الجودة', color: '#38BDF8' },
        { count: '10', title: 'الكفاءات السلوكية / الأفراد', en: 'People', desc: 'القيادة · التفاوض · حل النزاعات · التواصل', color: '#10B981' },
        { count: '5', title: 'الكفاءات السياقية / المنظور', en: 'Perspective', desc: 'الاستراتيجية · الحوكمة · الامتثال · الثقافة', color: '#A855F7' },
      ].map((p) => (
        <div
          key={p.en}
          className="rounded-xl bg-[#18181B] border p-3 flex items-center gap-3"
          style={{ borderColor: `${p.color}88` }}
        >
          <span
            className="w-10 h-10 rounded-full bg-[#27272A] border-2 font-mono text-sm font-black flex items-center justify-center shrink-0"
            style={{ color: p.color, borderColor: p.color }}
          >
            {p.count}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-[#FFFFFF]">{p.title}</span>
              <span dir="ltr" className="font-mono text-[10.5px] font-bold" style={{ color: p.color }}>
                {p.en}
              </span>
            </div>
            <p className="text-[12px] text-[#D4D4D8] mt-0.5">{p.desc}</p>
          </div>
        </div>
      ))}

      <MobileDownArrow color="#F59E0B" label="مستويات الاعتماد الأربعة" />

      <div className="rounded-xl bg-[#18181B] border-2 border-[#F59E0B] p-3 space-y-2">
        <div className="text-xs font-black text-[#F59E0B] text-center">
          تدرّج شهادات IPMA (تقييم كفاءة القائد حسب التعقيد)
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          <div className="rounded-lg bg-[#27272A] px-2 py-1.5 text-center"><strong className="text-[#38BDF8] font-mono">Level D:</strong> معرفي معتمد</div>
          <div className="rounded-lg bg-[#27272A] px-2 py-1.5 text-center"><strong className="text-[#10B981] font-mono">Level C:</strong> مشاريع محدودة</div>
          <div className="rounded-lg bg-[#27272A] px-2 py-1.5 text-center"><strong className="text-[#A855F7] font-mono">Level B:</strong> مشاريع معقدة</div>
          <div className="rounded-lg bg-[#27272A] px-2 py-1.5 text-center"><strong className="text-[#F59E0B] font-mono">Level A:</strong> برامج استراتيجية</div>
        </div>
      </div>
    </div>

    {/* DESKTOP (>=768px): 3-Column Converging SVG + 4-Level Certification Strip */}
    <div className="hidden md:flex flex-1 flex-col items-center justify-center gap-2.5 min-h-0 w-full max-w-full">
      <svg
        viewBox="0 0 540 225"
        className="w-full max-w-full h-auto max-h-[225px] select-none"
        role="img"
        aria-label="مخطط عين الكفاءة IPMA ICB4 الثلاثة"
      >
        <line x1="445" y1="138" x2="270" y2="184" stroke="#38BDF8" strokeWidth="2.4" className="animate-svg-flow" />
        <line x1="270" y1="138" x2="270" y2="178" stroke="#10B981" strokeWidth="2.4" className="animate-svg-flow" />
        <line x1="95" y1="138" x2="270" y2="184" stroke="#A855F7" strokeWidth="2.4" className="animate-svg-flow" />

        <rect x="366" y="10" width="158" height="128" rx="16" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
        <circle cx="445" cy="38" r="17" fill="#27272A" stroke="#38BDF8" strokeWidth="2" />
        <text x="445" y="43" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          14
        </text>
        <text x="445" y="72" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">
          التقنية / الممارسة
        </text>
        <text x="445" y="90" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          Practice
        </text>
        <text x="445" y="111" textAnchor="middle" fill="#D4D4D8" fontSize="9.8">
          المتطلبات · الجدولة
        </text>
        <text x="445" y="126" textAnchor="middle" fill="#D4D4D8" fontSize="9.8">
          الموارد · المخاطر
        </text>

        <rect x="191" y="10" width="158" height="128" rx="16" fill="#18181B" stroke="#10B981" strokeWidth="2.2" />
        <circle cx="270" cy="38" r="17" fill="#27272A" stroke="#10B981" strokeWidth="2" />
        <text x="270" y="43" textAnchor="middle" fill="#10B981" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          10
        </text>
        <text x="270" y="72" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">
          السلوكية / الأفراد
        </text>
        <text x="270" y="90" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          People
        </text>
        <text x="270" y="111" textAnchor="middle" fill="#D4D4D8" fontSize="9.8">
          القيادة · التفاوض
        </text>
        <text x="270" y="126" textAnchor="middle" fill="#D4D4D8" fontSize="9.8">
          حل النزاعات · التواصل
        </text>

        <rect x="16" y="10" width="158" height="128" rx="16" fill="#18181B" stroke="#A855F7" strokeWidth="2.2" />
        <circle cx="95" cy="38" r="17" fill="#27272A" stroke="#A855F7" strokeWidth="2" />
        <text x="95" y="43" textAnchor="middle" fill="#A855F7" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          5
        </text>
        <text x="95" y="72" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">
          السياقية / المنظور
        </text>
        <text x="95" y="90" textAnchor="middle" fill="#D8B4FE" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          Perspective
        </text>
        <text x="95" y="111" textAnchor="middle" fill="#D4D4D8" fontSize="9.8">
          الاستراتيجية · الحوكمة
        </text>
        <text x="95" y="126" textAnchor="middle" fill="#D4D4D8" fontSize="9.8">
          الثقافة · الامتثال
        </text>

        <rect x="108" y="176" width="324" height="42" rx="12" fill="#18181B" stroke="#F59E0B" strokeWidth="2.4" />
        <text x="270" y="201" textAnchor="middle" fill="#F59E0B" fontSize="12.5" fontWeight="800">
          عين الكفاءة: تقييم «مدير المشروع» وليس العمليات فقط
        </text>
      </svg>

      <div className="w-full grid grid-cols-4 gap-2 text-center shrink-0">
        {[
          { lvl: 'IPMA D', label: 'معرفي معتمد', color: '#38BDF8' },
          { lvl: 'IPMA C', label: 'مشاريع محدودة', color: '#10B981' },
          { lvl: 'IPMA B', label: 'مشاريع معقدة', color: '#A855F7' },
          { lvl: 'IPMA A', label: 'مدير استراتيجي', color: '#F59E0B' },
        ].map((c) => (
          <div
            key={c.lvl}
            className="rounded-lg bg-[#18181B] border px-2 py-1.5"
            style={{ borderColor: `${c.color}66` }}
          >
            <div dir="ltr" className="font-mono text-xs font-black" style={{ color: c.color }}>
              {c.lvl}
            </div>
            <div className="text-[10.5px] font-bold text-[#F4F4F5]">{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/**
 * SLIDE 9: Chapter 3 Req 1 — ISO 21500 -> ISO 21502 Evolution Flow
 * Desktop (>=768px): Horizontal SVG | Mobile (<768px): Vertical Cards with ↓ Arrow
 */
export const IsoEvolutionFlowDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        مخطط التطور المعياري: ISO 21500 ◄ ISO 21502
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#F59E0B]/40 text-[#F59E0B]">
        من العمليات إلى الممارسات
      </span>
    </div>

    {/* MOBILE (<768px): Vertical Evolution Flow */}
    <div className="flex md:hidden flex-col gap-1 w-full max-w-full">
      <div className="rounded-xl bg-[#18181B] border border-[#38BDF8] p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span dir="ltr" className="font-mono text-xs font-black text-[#38BDF8]">ISO 21500:2012 / 2021</span>
          <span className="text-[11px] font-bold text-[#FFFFFF]">العمليات والمظلة</span>
        </div>
        <div className="space-y-1 text-[12px] text-[#F4F4F5]">
          <div className="rounded-lg bg-[#27272A] px-2.5 py-1.5">• 2012: تركيز على العمليات ومجموعات العمليات (39 عملية)</div>
          <div className="rounded-lg bg-[#27272A] px-2.5 py-1.5">• 2021: وثيقة مظلة لسياق المشاريع والبرامج والمحافظ</div>
        </div>
      </div>

      <MobileDownArrow color="#F59E0B" label="نقلة 2020" />

      <div className="rounded-xl bg-[#18181B] border-2 border-[#F59E0B] p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span dir="ltr" className="font-mono text-xs font-black text-[#F59E0B]">ISO 21502:2020</span>
          <span className="text-[11px] font-bold text-[#FFFFFF]">الممارسات المتكاملة</span>
        </div>
        <div className="space-y-1 text-[12px] text-[#FFFFFF]">
          <div className="rounded-lg bg-[#27272A] border border-[#F59E0B]/30 px-2.5 py-1.5">• 17 ممارسة إدارية متكاملة وبوابات قرار</div>
          <div className="rounded-lg bg-[#27272A] border border-[#10B981]/30 px-2.5 py-1.5">• الحوكمة، البيئة التنظيمية، ودور الراعي (Sponsor)</div>
          <div className="rounded-lg bg-[#27272A] border border-[#38BDF8]/30 px-2.5 py-1.5 text-[#6EE7B7] font-bold">
            • تكامل المناهج التنبؤية والمرنة والهجينة
          </div>
        </div>
      </div>
    </div>

    {/* DESKTOP (>=768px): Horizontal SVG */}
    <div className="hidden md:flex flex-1 items-center justify-center min-h-0 w-full max-w-full">
      <svg
        viewBox="0 0 540 220"
        className="w-full max-w-full h-auto max-h-[220px] select-none"
        role="img"
        aria-label="تطور ISO 21500:2012 إلى ISO 21502:2020"
      >
        <rect x="316" y="16" width="206" height="186" rx="16" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
        <text x="419" y="46" textAnchor="middle" fill="#38BDF8" fontSize="13" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          ISO 21500:2012 / 2021
        </text>
        <text x="419" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          العمليات والمظلة المفاهيمية
        </text>
        <rect x="334" y="84" width="170" height="28" rx="7" fill="#27272A" />
        <text x="419" y="102" textAnchor="middle" fill="#F4F4F5" fontSize="10.2">
          5 مجموعات عمليات (نسخة 2012)
        </text>
        <rect x="334" y="120" width="170" height="28" rx="7" fill="#27272A" />
        <text x="419" y="138" textAnchor="middle" fill="#F4F4F5" fontSize="10.2">
          توحيد المصطلحات الدولية
        </text>
        <rect x="334" y="156" width="170" height="28" rx="7" fill="#27272A" />
        <text x="419" y="174" textAnchor="middle" fill="#7DD3FC" fontSize="10.2">
          مظلة البرامج والمحافظ (2021)
        </text>

        <line x1="308" y1="109" x2="242" y2="109" stroke="#F59E0B" strokeWidth="3.5" className="animate-svg-flow" />
        <polygon points="236,109 250,100 250,118" fill="#F59E0B" />
        <circle r="5" fill="#F59E0B">
          <animateMotion dur="1.7s" repeatCount="indefinite" path="M 308 109 L 238 109" />
        </circle>
        <text x="275" y="92" textAnchor="middle" fill="#F59E0B" fontSize="10.5" fontWeight="800">
          نقلة 2020
        </text>

        <rect x="18" y="16" width="214" height="186" rx="16" fill="#18181B" stroke="#F59E0B" strokeWidth="2.6" />
        <text x="125" y="46" textAnchor="middle" fill="#F59E0B" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          ISO 21502:2020
        </text>
        <text x="125" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          الممارسات المتكاملة والحوكمة
        </text>
        <rect x="34" y="84" width="182" height="28" rx="7" fill="#27272A" stroke="#F59E0B" strokeOpacity="0.4" />
        <text x="125" y="102" textAnchor="middle" fill="#FFFFFF" fontSize="10.2">
          17 ممارسة متكاملة وبوابات قرار
        </text>
        <rect x="34" y="120" width="182" height="28" rx="7" fill="#27272A" stroke="#10B981" strokeOpacity="0.4" />
        <text x="125" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="10.2">
          الحوكمة والبيئة ودور الراعي (Sponsor)
        </text>
        <rect x="34" y="156" width="182" height="28" rx="7" fill="#27272A" stroke="#38BDF8" strokeOpacity="0.4" />
        <text x="125" y="174" textAnchor="middle" fill="#6EE7B7" fontSize="10.2" fontWeight="700">
          توافق تام مع الهجين وAgile
        </text>
      </svg>
    </div>

    <div className="rounded-xl bg-[#18181B] border border-[#38BDF8]/40 px-3 py-2 text-xs text-[#F4F4F5] shrink-0">
      <span className="font-black text-[#38BDF8]">تمييز مهم: </span>
      مواصفات <bdi dir="ltr" className="font-mono font-bold text-[#F59E0B]">ISO 2150x</bdi> هي{' '}
      <strong className="text-[#FFFFFF]">معايير إرشادية (Guidance)</strong> وليست للشهادة الإلزامية والتدقيق مثل{' '}
      <bdi dir="ltr" className="font-mono font-bold text-[#A1A1AA]">ISO 9001</bdi>.
    </div>
  </div>
);

/**
 * SLIDE 10: Chapter 3 Req 2 — Auto-Animated Scrum Circular Loop + Spotify/Microsoft
 * Desktop (>=768px): Horizontal SVG | Mobile (<768px): Vertical Cycle with Large Animated Sprint Ring
 */
export const ScrumAutoCycleDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        دورة إطار Scrum التلقائية نحو تقديم القيمة
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
        Spotify · Microsoft
      </span>
    </div>

    {/* MOBILE (<768px): Vertical Scrum Flow + Crisp Centered Rotating Sprint SVG */}
    <div className="flex md:hidden flex-col items-center gap-1 w-full max-w-full">
      <div className="w-full rounded-xl bg-[#18181B] border border-[#38BDF8] p-2.5 text-center space-y-1">
        <div dir="ltr" className="font-mono text-xs font-black text-[#38BDF8]">Product Backlog</div>
        <div className="text-[12px] font-bold text-[#FFFFFF]">مالك المنتج (PO) — ترتيب الأولويات</div>
      </div>

      <MobileDownArrow color="#38BDF8" />

      <svg
        viewBox="0 0 260 175"
        className="w-full max-w-[260px] h-auto select-none"
        role="img"
        aria-label="دورة السباق Sprint اليومية"
      >
        <circle cx="130" cy="96" r="68" fill="#18181B" stroke="#10B981" strokeWidth="3" className="animate-svg-flow" />
        <circle r="5" fill="#10B981">
          <animateMotion dur="3.2s" repeatCount="indefinite" path="M 198 96 A 68 68 0 1 1 197.9 95" />
        </circle>
        <text x="130" y="88" textAnchor="middle" fill="#10B981" fontSize="15" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          SPRINT
        </text>
        <text x="130" y="109" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
          1 – 4 أسابيع
        </text>
        <text x="130" y="128" textAnchor="middle" fill="#D4D4D8" fontSize="10.5">
          تطوير + اختبار مستمر
        </text>
        <circle cx="130" cy="24" r="21" fill="#18181B" stroke="#F59E0B" strokeWidth="2.2" />
        <text x="130" y="21" textAnchor="middle" fill="#F59E0B" fontSize="9.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          Daily
        </text>
        <text x="130" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700">
          15 د
        </text>
      </svg>

      <MobileDownArrow color="#F59E0B" />

      <div className="w-full rounded-xl bg-[#18181B] border border-[#F59E0B] p-2.5 text-center space-y-1">
        <div dir="ltr" className="font-mono text-xs font-black text-[#F59E0B]">Increment — منتج قابل للتسليم</div>
        <div className="text-[12px] text-[#E4E4E7]">مراجعة العميل (Review) · تحسين (Retrospective)</div>
      </div>
    </div>

    {/* DESKTOP (>=768px): Horizontal Scrum Cycle SVG */}
    <div className="hidden md:flex flex-1 items-center justify-center min-h-0 w-full max-w-full">
      <svg
        viewBox="0 0 540 230"
        className="w-full max-w-full h-auto max-h-[240px] select-none"
        role="img"
        aria-label="دورة Scrum الدائرية المتحركة"
      >
        <rect x="394" y="54" width="132" height="124" rx="14" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
        <text x="460" y="80" textAnchor="middle" fill="#38BDF8" fontSize="11.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          Product Backlog
        </text>
        <text x="460" y="99" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
          مالك المنتج (PO)
        </text>
        <rect x="412" y="112" width="96" height="14" rx="4" fill="#38BDF8" fillOpacity="0.3" />
        <rect x="412" y="132" width="96" height="14" rx="4" fill="#38BDF8" fillOpacity="0.2" />
        <rect x="412" y="152" width="96" height="14" rx="4" fill="#38BDF8" fillOpacity="0.12" />

        <line x1="390" y1="118" x2="352" y2="118" stroke="#38BDF8" strokeWidth="2.8" className="animate-svg-flow" />
        <polygon points="348,118 358,112 358,124" fill="#38BDF8" />

        <circle cx="268" cy="122" r="76" fill="#18181B" stroke="#10B981" strokeWidth="3" className="animate-svg-flow" />
        <circle r="5.5" fill="#10B981">
          <animateMotion dur="3.2s" repeatCount="indefinite" path="M 344 122 A 76 76 0 1 1 343.9 121" />
        </circle>
        <text x="268" y="110" textAnchor="middle" fill="#10B981" fontSize="15" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          SPRINT
        </text>
        <text x="268" y="131" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          1 – 4 أسابيع
        </text>
        <text x="268" y="150" textAnchor="middle" fill="#D4D4D8" fontSize="10">
          تطوير + اختبار مستمر
        </text>

        <circle cx="268" cy="34" r="24" fill="#18181B" stroke="#F59E0B" strokeWidth="2.2" />
        <text x="268" y="31" textAnchor="middle" fill="#F59E0B" fontSize="9.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          Daily
        </text>
        <text x="268" y="44" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
          15 د
        </text>

        <line x1="188" y1="118" x2="152" y2="118" stroke="#F59E0B" strokeWidth="2.8" className="animate-svg-flow" />
        <polygon points="148,118 158,112 158,124" fill="#F59E0B" />

        <rect x="14" y="54" width="132" height="124" rx="14" fill="#18181B" stroke="#F59E0B" strokeWidth="2.4" />
        <text x="80" y="82" textAnchor="middle" fill="#F59E0B" fontSize="11.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          Increment
        </text>
        <text x="80" y="104" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
          منتج قابل للتسليم
        </text>
        <rect x="26" y="118" width="108" height="22" rx="6" fill="#27272A" />
        <text x="80" y="133" textAnchor="middle" fill="#F4F4F5" fontSize="10">
          مراجعة العميل (Review)
        </text>
        <rect x="26" y="146" width="108" height="22" rx="6" fill="#27272A" />
        <text x="80" y="161" textAnchor="middle" fill="#6EE7B7" fontSize="10">
          تحسين (Retrospective)
        </text>
      </svg>
    </div>

    <div className="rounded-xl bg-[#18181B] border border-[#10B981]/40 px-3 py-2 text-xs text-[#F4F4F5] shrink-0 space-y-1">
      <div>
        <span className="font-black text-[#10B981]">الإدارة الهجينة (Hybrid PM): </span>
        حوكمة وميزانية شلالية + تنفيذ <bdi dir="ltr" className="font-mono font-bold text-[#38BDF8]">Scrum</bdi> للتطوير المتغير (مثل{' '}
        <bdi dir="ltr" className="font-mono font-bold text-[#FFFFFF]">Spotify</bdi> و
        <bdi dir="ltr" className="font-mono font-bold text-[#FFFFFF]">Microsoft</bdi>).
      </div>
    </div>
  </div>
);

/**
 * SLIDE 12: Siemens Case Study (1/4) — Global Dispersion -> PM@Siemens -> Operational Efficiency
 * Desktop (>=768px): Horizontal SVG | Mobile (<768px): Vertical Cards with ↓ Arrows
 */
export const SiemensChallengeFlowDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        مسار التحول في Siemens: من التشتت العالمي إلى PM@Siemens
      </span>
      <span dir="ltr" className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8]">
        +190 Countries
      </span>
    </div>

    {/* MOBILE (<768px): Vertical Flow */}
    <div className="flex md:hidden flex-col gap-1 w-full max-w-full">
      <div className="rounded-xl bg-[#18181B] border border-[#EF4444]/80 p-3 space-y-1">
        <div className="text-xs font-black text-[#EF4444]">1. تشتت عالمي (+190 دولة)</div>
        <div className="text-[12px] text-[#F4F4F5]">آلاف المشاريع المتوازية وتباين التقارير والأساليب وصعوبة الرقابة الموحدة.</div>
      </div>

      <MobileDownArrow color="#38BDF8" />

      <div className="rounded-xl bg-[#18181B] border-2 border-[#38BDF8] p-3 space-y-1">
        <div dir="ltr" className="font-mono text-xs font-black text-[#38BDF8] text-right">2. PM@Siemens — مرجعية داخلية موحدة</div>
        <div className="text-[12px] text-[#F4F4F5]">لغة ومصطلحات واحدة ومعايير دولية مكيّفة عابرة لجميع الفروع والقطاعات.</div>
      </div>

      <MobileDownArrow color="#10B981" />

      <div className="rounded-xl bg-[#18181B] border border-[#10B981]/80 p-3 space-y-1">
        <div className="text-xs font-black text-[#10B981]">3. كفاءة تشغيلية ونجاح قابل للتكرار</div>
        <div className="text-[12px] text-[#F4F4F5]">تنسيق فوري بين الدول وتقارير قياسية شفافة وتقليص المخاطر والهدر.</div>
      </div>
    </div>

    {/* DESKTOP (>=768px): Horizontal SVG */}
    <div className="hidden md:flex flex-1 items-center justify-center min-h-0 w-full max-w-full">
      <svg
        viewBox="0 0 540 240"
        className="w-full max-w-full h-auto max-h-[250px] select-none"
        role="img"
        aria-label="مخطط تشتت عالمي إلى مرجعية PM@Siemens وكفاءة تشغيلية"
      >
        <rect x="372" y="42" width="152" height="156" rx="16" fill="#18181B" stroke="#EF4444" strokeWidth="2.2" />
        <text x="448" y="72" textAnchor="middle" fill="#EF4444" fontSize="13" fontWeight="800">
          تشتت عالمي
        </text>
        <text x="448" y="100" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          أكثر من 190 دولة
        </text>
        <text x="448" y="126" textAnchor="middle" fill="#D4D4D8" fontSize="10.5">
          آلاف المشاريع المتوازية
        </text>
        <text x="448" y="148" textAnchor="middle" fill="#D4D4D8" fontSize="10.5">
          تباين التقارير والأساليب
        </text>
        <text x="448" y="176" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="700">
          صعوبة الرقابة الموحدة
        </text>

        <line x1="368" y1="120" x2="342" y2="120" stroke="#38BDF8" strokeWidth="3" className="animate-svg-flow" />
        <polygon points="338,120 349,113 349,127" fill="#38BDF8" />
        <circle r="4.5" fill="#38BDF8">
          <animateMotion dur="1.7s" repeatCount="indefinite" path="M 368 120 L 340 120" />
        </circle>

        <rect x="192" y="30" width="146" height="180" rx="16" fill="#18181B" stroke="#38BDF8" strokeWidth="2.6" />
        <text x="265" y="64" textAnchor="middle" fill="#38BDF8" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          PM@Siemens
        </text>
        <text x="265" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          مرجعية داخلية موحدة
        </text>
        <rect x="208" y="104" width="114" height="24" rx="6" fill="#27272A" />
        <text x="265" y="120" textAnchor="middle" fill="#F4F4F5" fontSize="10">
          لغة ومصطلحات واحدة
        </text>
        <rect x="208" y="136" width="114" height="24" rx="6" fill="#27272A" />
        <text x="265" y="152" textAnchor="middle" fill="#F4F4F5" fontSize="10">
          معايير دولية مكيّفة
        </text>
        <text x="265" y="190" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="700">
          إطار مؤسسي عابر للفروع
        </text>

        <line x1="188" y1="120" x2="162" y2="120" stroke="#10B981" strokeWidth="3" className="animate-svg-flow" />
        <polygon points="158,120 169,113 169,127" fill="#10B981" />
        <circle r="4.5" fill="#10B981">
          <animateMotion dur="1.7s" begin="0.5s" repeatCount="indefinite" path="M 188 120 L 160 120" />
        </circle>

        <rect x="16" y="42" width="142" height="156" rx="16" fill="#18181B" stroke="#10B981" strokeWidth="2.4" />
        <text x="87" y="72" textAnchor="middle" fill="#10B981" fontSize="13" fontWeight="800">
          كفاءة تشغيلية
        </text>
        <text x="87" y="102" textAnchor="middle" fill="#F4F4F5" fontSize="10.5">
          • تنسيق فوري بين الدول
        </text>
        <text x="87" y="126" textAnchor="middle" fill="#F4F4F5" fontSize="10.5">
          • تقارير قياسية شفافة
        </text>
        <text x="87" y="150" textAnchor="middle" fill="#F4F4F5" fontSize="10.5">
          • تقليص المخاطر والهدر
        </text>
        <text x="87" y="176" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
          نجاح قابل للتكرار
        </text>
      </svg>
    </div>
  </div>
);

/**
 * SLIDE 13: Siemens Case Study (2/4) — Structural Diagram: PMBOK + PRINCE2 + IPMA ICB -> PM@Siemens
 * Desktop (>=768px): Horizontal Converging SVG | Mobile (<768px): Vertical Stacked Cards ↓ Core
 */
export const SiemensTriadArchitectureDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        الهيكل التطبيقي لتكامل المرجعيات الثلاث داخل Siemens
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#A855F7]/40 text-[#A855F7]">
        إسقاط المبحث 2
      </span>
    </div>

    {/* MOBILE (<768px): Vertical Convergence */}
    <div className="flex md:hidden flex-col gap-2 w-full max-w-full">
      {[
        { title: 'PMBOK (PMI)', desc: 'النطاق · المخاطر · القيمة', color: '#38BDF8' },
        { title: 'PRINCE2', desc: 'Quality Gates + Business Case', color: '#A855F7' },
        { title: 'IPMA ICB', desc: 'تصنيف وتأهيل المديرين', color: '#10B981' },
      ].map((r) => (
        <div
          key={r.title}
          className="rounded-xl bg-[#18181B] border p-2.5 flex items-center justify-between gap-2"
          style={{ borderColor: `${r.color}88` }}
        >
          <span dir="ltr" className="font-mono text-xs font-black shrink-0" style={{ color: r.color }}>
            {r.title}
          </span>
          <span className="text-[12px] font-semibold text-[#F4F4F5] text-left break-words">
            <BidiText text={r.desc} />
          </span>
        </div>
      ))}

      <MobileDownArrow color="#F59E0B" label="تكامل مؤسسي" />

      <div className="rounded-xl bg-[#18181B] border-2 border-[#F59E0B] p-3 text-center space-y-1">
        <div dir="ltr" className="font-mono text-sm font-black text-[#F59E0B]">PM@Siemens</div>
        <div className="text-xs font-bold text-[#FFFFFF]">منظومة متكاملة: ضبط النطاق + بوابات القرار + مدير مؤهل</div>
      </div>
    </div>

    {/* DESKTOP (>=768px): Horizontal Converging SVG */}
    <div className="hidden md:flex flex-1 items-center justify-center min-h-0 w-full max-w-full">
      <svg
        viewBox="0 0 540 245"
        className="w-full max-w-full h-auto max-h-[255px] select-none"
        role="img"
        aria-label="ربط PMBOK وPRINCE2 وIPMA بنموذج PM@Siemens"
      >
        <rect x="348" y="14" width="176" height="62" rx="12" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
        <text x="436" y="38" textAnchor="middle" fill="#38BDF8" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          PMBOK (PMI)
        </text>
        <text x="436" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
          النطاق · المخاطر · القيمة
        </text>
        <line x1="344" y1="45" x2="188" y2="112" stroke="#38BDF8" strokeWidth="2.4" className="animate-svg-flow" />

        <rect x="348" y="92" width="176" height="62" rx="12" fill="#18181B" stroke="#A855F7" strokeWidth="2.2" />
        <text x="436" y="116" textAnchor="middle" fill="#A855F7" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          PRINCE2
        </text>
        <text x="436" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
          Quality Gates + Business Case
        </text>
        <line x1="344" y1="123" x2="188" y2="123" stroke="#A855F7" strokeWidth="2.6" className="animate-svg-flow" />

        <rect x="348" y="170" width="176" height="62" rx="12" fill="#18181B" stroke="#10B981" strokeWidth="2.2" />
        <text x="436" y="194" textAnchor="middle" fill="#10B981" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          IPMA ICB
        </text>
        <text x="436" y="216" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
          تصنيف وتأهيل المديرين
        </text>
        <line x1="344" y1="201" x2="188" y2="134" stroke="#10B981" strokeWidth="2.4" className="animate-svg-flow" />

        <circle r="4" fill="#38BDF8">
          <animateMotion dur="2s" repeatCount="indefinite" path="M 344 45 L 188 112" />
        </circle>
        <circle r="4" fill="#A855F7">
          <animateMotion dur="1.8s" begin="0.3s" repeatCount="indefinite" path="M 344 123 L 188 123" />
        </circle>
        <circle r="4" fill="#10B981">
          <animateMotion dur="2s" begin="0.6s" repeatCount="indefinite" path="M 344 201 L 188 134" />
        </circle>

        <rect x="16" y="54" width="168" height="138" rx="18" fill="#18181B" stroke="#F59E0B" strokeWidth="2.8" />
        <text x="100" y="92" textAnchor="middle" fill="#F59E0B" fontSize="14.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          PM@Siemens
        </text>
        <text x="100" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          منظومة متكاملة
        </text>
        <text x="100" y="142" textAnchor="middle" fill="#D4D4D8" fontSize="10">
          ضبط النطاق + بوابات القرار
        </text>
        <text x="100" y="162" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
          + مدير مؤهل لكل درجة تعقيد
        </text>
      </svg>
    </div>
  </div>
);

/**
 * SLIDE 14: Siemens Case Study (3/4) — Dual Layer Hybrid Diagram: ISO 21502 + Scrum
 * Desktop (>=768px): Dual-layer SVG | Mobile (<768px): Crisp Dual Cards with Vertical Sync Arrow
 */
export const SiemensHybridDualDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        المخطط الهجين المزدوج في Siemens Digital Industries
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
        إسقاط المبحث 3
      </span>
    </div>

    {/* MOBILE (<768px): Stacked Dual Layer Cards */}
    <div className="flex md:hidden flex-col gap-1 w-full max-w-full">
      <div className="rounded-xl bg-[#18181B] border-2 border-[#F59E0B] p-3 space-y-1">
        <div className="text-xs font-black text-[#F59E0B]">
          ISO 21500 / ISO 21502 — طبقة الحوكمة العالمية
        </div>
        <p className="text-[12px] text-[#FFFFFF] leading-snug">
          توحيد معايير الحوكمة، بوابات التمويل، وتقارير الأداء بين جميع الفروع العالمية.
        </p>
        <div className="text-[11px] font-bold text-[#FCD34D]">
          شفافية استراتيجية · ضبط المخاطر · قياس المنافع (Benefits)
        </div>
      </div>

      <MobileDownArrow color="#38BDF8" label="أولويات وحوكمة ⇅ إصدارات وتقارير" />

      <div className="rounded-xl bg-[#18181B] border-2 border-[#10B981] p-3 space-y-1">
        <div className="text-xs font-black text-[#10B981]">
          Scrum المرن — قسم Siemens Digital Industries
        </div>
        <p className="text-[12px] text-[#FFFFFF] leading-snug">
          تطوير البرمجيات الصناعية والمنصات الرقمية بسباقات قصيرة وتكيف سريع مع العملاء.
        </p>
        <div className="text-[11px] font-bold text-[#6EE7B7]">
          Product Backlog ◄ Sprints (2 أسابيع) ◄ إطلاق رقمي متسارع
        </div>
      </div>
    </div>

    {/* DESKTOP (>=768px): Dual Layer SVG */}
    <div className="hidden md:flex flex-1 items-center justify-center min-h-0 w-full max-w-full">
      <svg
        viewBox="0 0 540 245"
        className="w-full max-w-full h-auto max-h-[255px] select-none"
        role="img"
        aria-label="الدمج الهجين بين ISO 21502 وScrum في سيمنز"
      >
        <rect x="18" y="14" width="504" height="86" rx="16" fill="#18181B" stroke="#F59E0B" strokeWidth="2.5" />
        <text x="270" y="42" textAnchor="middle" fill="#F59E0B" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          ISO 21500 / ISO 21502 — طبقة الحوكمة العالمية
        </text>
        <text x="270" y="66" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          توحيد معايير الحوكمة، بوابات التمويل، وتقارير الأداء بين جميع الفروع العالمية
        </text>
        <text x="270" y="86" textAnchor="middle" fill="#FCD34D" fontSize="10">
          شفافية استراتيجية · ضبط المخاطر · قياس المنافع (Benefits)
        </text>

        <line x1="185" y1="102" x2="185" y2="140" stroke="#38BDF8" strokeWidth="2.8" className="animate-svg-flow" />
        <polygon points="185,144 179,134 191,134" fill="#38BDF8" />
        <text x="122" y="125" textAnchor="middle" fill="#38BDF8" fontSize="10" fontWeight="700">
          أولويات وحوكمة
        </text>

        <line x1="355" y1="142" x2="355" y2="104" stroke="#10B981" strokeWidth="2.8" className="animate-svg-flow" />
        <polygon points="355,100 349,110 361,110" fill="#10B981" />
        <text x="424" y="125" textAnchor="middle" fill="#10B981" fontSize="10" fontWeight="700">
          إصدارات وتقارير تقدم
        </text>

        <rect x="18" y="146" width="504" height="88" rx="16" fill="#18181B" stroke="#10B981" strokeWidth="2.5" />
        <text x="270" y="174" textAnchor="middle" fill="#10B981" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          Scrum المرن — قسم Siemens Digital Industries
        </text>
        <text x="270" y="198" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          تطوير البرمجيات الصناعية والمنصات الرقمية بسباقات قصيرة وتكيف سريع مع العملاء
        </text>
        <text x="270" y="218" textAnchor="middle" fill="#6EE7B7" fontSize="10">
          Product Backlog ◄ Sprints (2 أسابيع) ◄ إطلاق رقمي متسارع
        </text>
      </svg>
    </div>
  </div>
);

/**
 * SLIDE 5: Chapter 1 Req 3 — Historical Evolution Timeline -> 3 Impact Indicators
 * Desktop (>=768px): Horizontal Timeline SVG | Mobile (<768px): Vertical Timeline with ↓ Arrows
 */
export const StandardsHistoryTimelineDiagram: React.FC = () => {
  const milestones = [
    { era: 'الستينيات', title: 'أدوات الجدولة', badge: 'PERT / CPM', desc: 'الأثر: ضبط المسار الحرج وتقليص زمن المشاريع الهندسية', color: '#38BDF8' },
    { era: '1965 – 1969', title: 'التأسيس المؤسسي', badge: 'IPMA · PMI', desc: 'الأثر: مهننة إدارة المشاريع وبناء شهادات دولية', color: '#10B981' },
    { era: 'الثمانينيات والتسعينيات', title: 'تقنين المنهجيات', badge: 'PMBOK · PRINCE2', desc: 'الأثر: توحيد العمليات والجدوى وبوابات القرار', color: '#A855F7' },
    { era: '2012 – 2020', title: 'التوحيد والقيمة', badge: 'ISO 21500/21502', desc: 'الأثر: الممارسات المتكاملة والحوكمة والأطر المرنة', color: '#F59E0B' },
  ];

  const impacts = [
    { title: '1. فصل الصلاحيات والمساءلة', desc: 'تحديد واضح بين الراعي (Sponsor) ومدير المشروع', color: '#38BDF8' },
    { title: '2. الشفافية والرقابة المرحلية', desc: 'تقارير قياسية تقلص تجاوز التكاليف ومخاطر الفشل', color: '#10B981' },
    { title: '3. المواءمة الاستراتيجية واللغة الموحدة', desc: 'ربط المشروع بأهداف المؤسسة عبر لغة عمل عالمية', color: '#F59E0B' },
  ];

  return (
    <div
      dir="rtl"
      className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
    >
      <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-black text-[#FFFFFF] flex items-center gap-2">
          <History className="w-4 h-4 text-[#38BDF8] shrink-0" />
          الخط الزمني لتطور المعايير الدولية وأثرها في الحوكمة
        </span>
        <span dir="ltr" className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8] shrink-0">
          1960s → 2020
        </span>
      </div>

      {/* MOBILE (<768px): Vertical Timeline with Animated Downward Arrows */}
      <div className="flex md:hidden flex-col gap-1 w-full max-w-full">
        {milestones.map((m, idx) => (
          <React.Fragment key={m.era}>
            <div
              className="rounded-xl bg-[#18181B] border p-2.5 flex flex-col gap-1"
              style={{ borderColor: `${m.color}99` }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black px-2 py-0.5 rounded bg-[#27272A]" style={{ color: m.color }}>
                  {m.era}
                </span>
                <span dir="ltr" className="font-mono text-[11px] font-black" style={{ color: m.color }}>
                  {m.badge}
                </span>
              </div>
              <div className="text-xs font-black text-[#FFFFFF]">{m.title}</div>
              <div className="text-[12px] text-[#D4D4D8]">{m.desc}</div>
            </div>
            {idx < milestones.length - 1 && <MobileDownArrow color={m.color} />}
          </React.Fragment>
        ))}

        <MobileDownArrow color="#F59E0B" label="مؤشرات الأثر الثلاثة" />

        <div className="grid grid-cols-1 gap-2">
          {impacts.map((imp) => (
            <div
              key={imp.title}
              className="rounded-xl bg-[#18181B] border p-2.5 flex flex-col gap-0.5"
              style={{ borderColor: `${imp.color}99` }}
            >
              <div className="text-xs font-black" style={{ color: imp.color }}>
                {imp.title}
              </div>
              <div className="text-[12px] text-[#F4F4F5]">{imp.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* DESKTOP (>=768px): Horizontal Animated SVG Timeline */}
      <div className="hidden md:flex flex-1 items-center justify-center min-h-0 w-full max-w-full">
        <svg
          viewBox="0 0 560 272"
          className="w-full max-w-full h-auto max-h-[275px] select-none"
          role="img"
          aria-label="خط زمني متحرك لتطور المعايير الدولية إلى مؤشرات الأثر الثلاثة"
        >
          <line x1="490" y1="72" x2="70" y2="72" stroke="#38BDF8" strokeWidth="3" className="animate-svg-flow" />
          <circle r="4.5" fill="#38BDF8">
            <animateMotion dur="3.4s" repeatCount="indefinite" path="M 490 72 L 70 72" />
          </circle>

          <rect x="424" y="16" width="124" height="114" rx="13" fill="#18181B" stroke="#38BDF8" strokeWidth="2" />
          <rect x="448" y="25" width="76" height="20" rx="6" fill="#27272A" />
          <text x="486" y="39" textAnchor="middle" fill="#38BDF8" fontSize="10.5" fontWeight="800">
            الستينيات
          </text>
          <text x="486" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="800">
            أدوات الجدولة
          </text>
          <text x="486" y="84" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            PERT / CPM
          </text>
          <text x="486" y="108" textAnchor="middle" fill="#D4D4D8" fontSize="9.5">
            أساليب هندسية تقليدية
          </text>

          <polygon points="409,72 420,66 420,78" fill="#38BDF8" />

          <rect x="286" y="16" width="122" height="114" rx="13" fill="#18181B" stroke="#10B981" strokeWidth="2" />
          <rect x="307" y="25" width="80" height="20" rx="6" fill="#27272A" />
          <text x="347" y="39" textAnchor="middle" fill="#10B981" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            1965 – 1969
          </text>
          <text x="347" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="800">
            التأسيس المؤسسي
          </text>
          <text x="347" y="84" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            IPMA · PMI
          </text>
          <text x="347" y="108" textAnchor="middle" fill="#D4D4D8" fontSize="9.5">
            ميلاد الهيئات المهنية
          </text>

          <polygon points="271,72 282,66 282,78" fill="#10B981" />

          <rect x="148" y="16" width="122" height="114" rx="13" fill="#18181B" stroke="#A855F7" strokeWidth="2" />
          <rect x="163" y="25" width="92" height="20" rx="6" fill="#27272A" />
          <text x="209" y="39" textAnchor="middle" fill="#A855F7" fontSize="10" fontWeight="800">
            80s – 90s
          </text>
          <text x="209" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="800">
            تقنين المنهجيات
          </text>
          <text x="209" y="84" textAnchor="middle" fill="#D8B4FE" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            PMBOK · PRINCE2
          </text>
          <text x="209" y="108" textAnchor="middle" fill="#D4D4D8" fontSize="9.5">
            أدلة وبوابات قياسية
          </text>

          <polygon points="133,72 144,66 144,78" fill="#A855F7" />

          <rect x="10" y="16" width="122" height="114" rx="13" fill="#18181B" stroke="#F59E0B" strokeWidth="2.4" />
          <rect x="27" y="25" width="88" height="20" rx="6" fill="#27272A" />
          <text x="71" y="39" textAnchor="middle" fill="#F59E0B" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            2012 – 2020
          </text>
          <text x="71" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">
            التوحيد والقيمة
          </text>
          <text x="71" y="84" textAnchor="middle" fill="#FCD34D" fontSize="10.2" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            ISO 21500/21502
          </text>
          <text x="71" y="108" textAnchor="middle" fill="#D4D4D8" fontSize="9.5">
            الأطر المرنة وتسليم القيمة
          </text>

          <path d="M 71 132 L 71 156 L 280 156 L 280 176" fill="none" stroke="#F59E0B" strokeWidth="2.6" className="animate-svg-flow" />
          <line x1="280" y1="156" x2="462" y2="176" stroke="#38BDF8" strokeWidth="2.2" className="animate-svg-flow" />
          <line x1="280" y1="156" x2="98" y2="176" stroke="#10B981" strokeWidth="2.2" className="animate-svg-flow" />
          <circle r="4.5" fill="#F59E0B">
            <animateMotion dur="2.1s" repeatCount="indefinite" path="M 71 132 L 71 156 L 280 156 L 280 176" />
          </circle>

          <rect x="378" y="180" width="170" height="76" rx="13" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
          <text x="463" y="207" textAnchor="middle" fill="#38BDF8" fontSize="11.5" fontWeight="800">
            1. فصل الصلاحيات والمساءلة
          </text>
          <text x="463" y="229" textAnchor="middle" fill="#F4F4F5" fontSize="10">
            الراعي (Sponsor) vs المدير
          </text>
          <text x="463" y="246" textAnchor="middle" fill="#7DD3FC" fontSize="9.5">
            وقرارات واضحة ومساءلة
          </text>

          <rect x="195" y="180" width="170" height="76" rx="13" fill="#18181B" stroke="#10B981" strokeWidth="2.2" />
          <text x="280" y="207" textAnchor="middle" fill="#10B981" fontSize="11.5" fontWeight="800">
            2. الشفافية والكفاءة المالية
          </text>
          <text x="280" y="229" textAnchor="middle" fill="#F4F4F5" fontSize="10">
            تقارير شفافة ورقابة مرحلية
          </text>
          <text x="280" y="246" textAnchor="middle" fill="#6EE7B7" fontSize="9.5">
            تقليل تجاوز التكاليف والفشل
          </text>

          <rect x="12" y="180" width="170" height="76" rx="13" fill="#18181B" stroke="#F59E0B" strokeWidth="2.2" />
          <text x="97" y="207" textAnchor="middle" fill="#F59E0B" fontSize="11.5" fontWeight="800">
            3. المواءمة واللغة العالمية
          </text>
          <text x="97" y="229" textAnchor="middle" fill="#F4F4F5" fontSize="10">
            ربط المشروع بالاستراتيجية
          </text>
          <text x="97" y="246" textAnchor="middle" fill="#FCD34D" fontSize="9.5">
            ومصطلحات موحدة عالمياً
          </text>
        </svg>
      </div>
    </div>
  );
};

/**
 * SLIDE 8: Chapter 2 Req 3 — Analytical Table (PMBOK 7 | PRINCE2 | IPMA ICB) + Decision Flow
 * Desktop (>=768px): 4-col table + horizontal decision arrows
 * Mobile (<768px): Stacked Comparison Cards + Vertical Decision Cards with ↓ Arrows
 */
export const MethodologyComparisonAndDecisionDiagram: React.FC = () => {
  const rows = [
    {
      criterion: 'التركيز الأساسي',
      pmbok: 'المبادئ والقيمة (12 مبدأ · 8 نطاقات)',
      prince2: 'الحوكمة والعمليات والمبرر التجاري',
      ipma: 'كفاءة الأفراد والقائد (29 عنصراً)',
    },
    {
      criterion: 'درجة المرونة',
      pmbok: 'عالية عبر التكييف (Tailoring)',
      prince2: 'مضبوطة ببوابات ومراحل محددة',
      ipma: 'مرنة وتُقاس بنضج المدير وخبرته',
    },
    {
      criterion: 'آلية الحوكمة',
      pmbok: 'إشراف وتكامل أصحاب المصلحة',
      prince2: 'مجلس المشروع + الإدارة بالاستثناء',
      ipma: 'الكفاءات السياقية ومواءمة الاستراتيجية',
    },
    {
      criterion: 'البيئة والقطاع الأنسب',
      pmbok: 'مشاريع معقدة ومتعددة التخصصات',
      prince2: 'جهات حكومية وتعاقدية عالية الرقابة',
      ipma: 'برامج تأهيل وتصنيف قادة المشاريع',
    },
  ];

  const decisionPaths = [
    { need: 'حاجة لحوكمة صارمة', target: 'PRINCE2', color: '#A855F7' },
    { need: 'مشاريع معقدة متعددة التخصصات', target: 'PMBOK 7', color: '#38BDF8' },
    { need: 'تأهيل وتطوير قادة المشاريع', target: 'IPMA ICB', color: '#10B981' },
  ];

  return (
    <div
      dir="rtl"
      className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
    >
      <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-black text-[#FFFFFF] flex items-center gap-2">
          <GitCompare className="w-4 h-4 text-[#A855F7] shrink-0" />
          مقارنة تحليلية مفتوحة + مخطط قرار الاختيار السريع
        </span>
        <span className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#18181B] border border-[#A855F7]/40 text-[#A855F7] shrink-0">
          Decision Matrix
        </span>
      </div>

      {/* MOBILE (<768px): Stacked Comparison Cards — Zero Horizontal Scroll */}
      <div className="flex md:hidden flex-col gap-2 w-full max-w-full">
        {rows.map((r, idx) => (
          <div key={idx} className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3 space-y-1.5">
            <div className="text-xs font-black text-[#FFFFFF] border-b border-[#27272A] pb-1">
              {r.criterion}
            </div>
            <div className="flex flex-col gap-1.5 text-[12px] leading-snug">
              <div className="flex items-start justify-between gap-2 bg-[#202024] rounded-lg px-2.5 py-1.5">
                <span dir="ltr" className="font-mono font-black text-[#38BDF8] shrink-0">PMBOK 7</span>
                <span className="text-[#E0F2FE] font-semibold text-left break-words">
                  <BidiText text={r.pmbok} />
                </span>
              </div>
              <div className="flex items-start justify-between gap-2 bg-[#202024] rounded-lg px-2.5 py-1.5">
                <span dir="ltr" className="font-mono font-black text-[#A855F7] shrink-0">PRINCE2</span>
                <span className="text-[#F3E8FF] font-semibold text-left break-words">
                  <BidiText text={r.prince2} />
                </span>
              </div>
              <div className="flex items-start justify-between gap-2 bg-[#202024] rounded-lg px-2.5 py-1.5">
                <span dir="ltr" className="font-mono font-black text-[#10B981] shrink-0">IPMA ICB</span>
                <span className="text-[#D1FAE5] font-semibold text-left break-words">
                  <BidiText text={r.ipma} />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP (>=768px): 4-Column Analytical Table */}
      <div className="hidden md:block shrink-0 w-full max-w-full">
        <table className="w-full table-fixed text-right border-collapse rounded-xl overflow-hidden bg-[#18181B] border border-[#3F3F46] text-xs">
          <thead>
            <tr className="bg-[#202024] border-b border-[#3F3F46]">
              <th className="w-[18%] p-2 font-black text-[#A1A1AA]">معيار المقارنة</th>
              <th dir="ltr" className="w-[27%] p-2 font-mono font-black text-[#38BDF8] text-right">
                PMBOK 7
              </th>
              <th dir="ltr" className="w-[28%] p-2 font-mono font-black text-[#A855F7] text-right">
                PRINCE2
              </th>
              <th dir="ltr" className="w-[27%] p-2 font-mono font-black text-[#10B981] text-right">
                IPMA ICB
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx} className="border-b border-[#27272A] last:border-0">
                <td className="p-2 font-black text-[#FFFFFF] whitespace-normal break-words">{r.criterion}</td>
                <td className="p-2 text-[#E0F2FE] font-semibold leading-snug whitespace-normal break-words">
                  <BidiText text={r.pmbok} />
                </td>
                <td className="p-2 text-[#F3E8FF] font-semibold leading-snug whitespace-normal break-words">
                  <BidiText text={r.prince2} />
                </td>
                <td className="p-2 text-[#D1FAE5] font-semibold leading-snug whitespace-normal break-words">
                  <BidiText text={r.ipma} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Responsive Animated Decision Flow (Vertical ↓ on Mobile, Horizontal on Desktop) */}
      <div className="flex-1 min-h-0 rounded-xl bg-[#18181B] border border-[#3F3F46] p-2.5 sm:p-3 flex flex-col justify-center gap-2">
        <div className="text-[11px] font-black text-[#F59E0B] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>مخطط القرار السريع لاختيار المنهجية الأنسب:</span>
        </div>

        <div className="flex flex-col gap-2">
          {decisionPaths.map((p, idx) => (
            <div
              key={p.target}
              className={`flex flex-col md:grid md:grid-cols-[1fr_auto_auto] items-center gap-1.5 md:gap-2 rounded-lg bg-[#27272A] border border-[#3F3F46] px-3 py-2 slide-stagger-${
                idx + 1
              }`}
            >
              <span className="text-[12px] font-bold text-[#F4F4F5] text-center md:text-right break-words">
                {p.need}
              </span>

              <div className="md:hidden">
                <MobileDownArrow color={p.color} />
              </div>

              <svg viewBox="0 0 46 16" className="hidden md:block w-10 h-4 shrink-0 select-none">
                <line x1="42" y1="8" x2="10" y2="8" stroke={p.color} strokeWidth="2.4" className="animate-svg-flow" />
                <polygon points="4,8 13,3 13,13" fill={p.color} />
                <circle r="2.8" fill={p.color}>
                  <animateMotion dur="1.7s" begin={`${idx * 0.35}s`} repeatCount="indefinite" path="M 42 8 L 8 8" />
                </circle>
              </svg>

              <span
                dir="ltr"
                className="font-mono text-xs font-black px-3 py-1 rounded-md bg-[#18181B] border shrink-0 min-w-[88px] text-center"
                style={{ color: p.color, borderColor: `${p.color}88` }}
              >
                {p.target}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * SLIDE 11: Chapter 3 Req 3 — Challenges vs AI & Future Horizons
 * Desktop (>=768px): Opposing 2-column grid with horizontal animated arrows
 * Mobile (<768px): 3 Vertical Transformation Cards (Challenge ↓ AI Horizon) — Zero Horizontal Scroll
 */
export const ChallengesVsAiOutlookDiagram: React.FC = () => {
  const pairs = [
    {
      challengeTitle: 'مقاومة التغيير والبيروقراطية',
      challengeDesc: 'تمسك الفرق بالأساليب التقليدية وتحوّل القوالب المعيارية إلى عبء ورقي دون تكييف.',
      horizonTitle: 'التنبؤ بالمخاطر والجدولة وتخصيص الموارد بـ AI',
      horizonDesc: 'تنبؤ مبكر بتأخر الجداول وتجاوز التكاليف وأتمتة التقارير لدعم قرار مدير المشروع.',
      color: '#38BDF8',
    },
    {
      challengeTitle: 'جودة البيانات والأمن السيبراني',
      challengeDesc: 'تشتت بيانات المشاريع ومخاطر الخصوصية والاختراق عند ربط أنظمة التخطيط بأدوات AI.',
      horizonTitle: 'تصاعد النماذج الهجينة المنضبطة (Hybrid PM)',
      horizonDesc: 'دمج حوكمة ISO 21502 وضوابط البيانات مع سرعة الأطر المرنة لضمان الأمان والمرونة.',
      color: '#10B981',
    },
    {
      challengeTitle: 'فجوة المهارات الرقمية والقيادية',
      challengeDesc: 'نقص الكفاءات القادرة على الجمع بين تحليل البيانات والذكاء العاطفي وإدارة الفرق.',
      horizonTitle: 'القيادة البشرية والاستدامة والقيمة المستمرة',
      horizonDesc: 'تحرير المدير للقيادة والتفاوض مع تركيز المعايير على الأثر المستدام والقيمة للعميل.',
      color: '#F59E0B',
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
    >
      <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-black text-[#FFFFFF] flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#10B981] shrink-0" />
          مخطط التحول المزدوج: التحديات الحالية ◄ الآفاق والذكاء الاصطناعي
        </span>
        <span dir="ltr" className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981] shrink-0">
          AI · Hybrid · Value
        </span>
      </div>

      {/* MOBILE (<768px): 3 Clean Vertical Challenge ↓ Horizon Cards */}
      <div className="flex md:hidden flex-col gap-3 w-full max-w-full">
        {pairs.map((item, idx) => (
          <div
            key={idx}
            className={`rounded-xl bg-[#202024] border border-[#3F3F46] p-2.5 flex flex-col gap-1 slide-stagger-${idx + 1}`}
          >
            <div className="rounded-lg bg-[#18181B] border border-[#EF4444]/50 p-2.5 space-y-0.5">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#FCA5A5]">
                <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                <span>تحدي {idx + 1}: {item.challengeTitle}</span>
              </div>
              <p className="text-[12px] text-[#D4D4D8] leading-snug">{item.challengeDesc}</p>
            </div>

            <MobileDownArrow color={item.color} label="التحول المستقبلي" />

            <div
              className="rounded-lg bg-[#18181B] border p-2.5 space-y-0.5"
              style={{ borderColor: `${item.color}88` }}
            >
              <div className="flex items-center gap-1.5 text-[11.5px] font-black" style={{ color: item.color }}>
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <BidiText text={`أفق ${idx + 1}: ${item.horizonTitle}`} />
              </div>
              <p className="text-[12px] text-[#F4F4F5] leading-snug">
                <BidiText text={item.horizonDesc} />
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP (>=768px): Opposing 2-Column Transformation Grid */}
      <div className="hidden md:flex flex-1 flex-col justify-center gap-2 min-h-0 w-full max-w-full">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 shrink-0 text-[11px] font-black">
          <div className="rounded-lg bg-[#18181B] border border-[#EF4444]/50 px-2.5 py-1 text-[#FCA5A5] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
            <span>التحديات الحالية (3 عوائق)</span>
          </div>
          <span className="text-[10px] font-bold text-[#F59E0B] px-1">تحوّل</span>
          <div className="rounded-lg bg-[#18181B] border border-[#10B981]/50 px-2.5 py-1 text-[#6EE7B7] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
            <span>الآفاق والذكاء الاصطناعي</span>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center gap-2">
          {pairs.map((item, idx) => (
            <div
              key={idx}
              className={`grid grid-cols-[1fr_auto_1fr] items-center gap-2 slide-stagger-${idx + 1}`}
            >
              <div className="h-full rounded-xl bg-[#18181B] border border-[#EF4444]/40 p-2.5 flex flex-col justify-center gap-0.5">
                <div className="text-xs font-black text-[#FCA5A5] leading-snug">
                  {idx + 1}. {item.challengeTitle}
                </div>
                <p className="text-[11px] text-[#D4D4D8] leading-snug">
                  {item.challengeDesc}
                </p>
              </div>

              <svg viewBox="0 0 42 20" className="w-10 h-5 shrink-0 select-none">
                <line x1="38" y1="10" x2="9" y2="10" stroke={item.color} strokeWidth="2.6" className="animate-svg-flow" />
                <polygon points="3,10 12,4 12,16" fill={item.color} />
                <circle r="3" fill={item.color}>
                  <animateMotion dur="1.8s" begin={`${idx * 0.4}s`} repeatCount="indefinite" path="M 38 10 L 6 10" />
                </circle>
              </svg>

              <div
                className="h-full rounded-xl bg-[#18181B] border p-2.5 flex flex-col justify-center gap-0.5"
                style={{ borderColor: `${item.color}88` }}
              >
                <div className="text-xs font-black leading-snug" style={{ color: item.color }}>
                  <BidiText text={`${idx + 1}. ${item.horizonTitle}`} />
                </div>
                <p className="text-[11px] text-[#F4F4F5] leading-snug">
                  <BidiText text={item.horizonDesc} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * SLIDE 16: Conclusion — 4 Open Practical Recommendations + Strategic Closing Synthesis
 */
export const ConclusionRecommendationsPanel: React.FC = () => {
  const recs = [
    {
      num: '01',
      title: 'التكييف الواعي (Tailoring) لا النسخ الحرفي',
      desc: 'مواءمة الأدوات والوثائق مع حجم المشروع ودرجة مخاطرته لتفادي البيروقراطية الثقيلة.',
      color: '#38BDF8',
    },
    {
      num: '02',
      title: 'تأهيل وتصنيف القادة وفق IPMA ICB4',
      desc: 'الاستثمار في الكفاءات السلوكية والسياقية لمديري المشاريع جنباً إلى جنب مع المهارات الفنية.',
      color: '#10B981',
    },
    {
      num: '03',
      title: 'اعتماد النموذج الهجين (ISO 21502 + Scrum)',
      desc: 'الجمع بين حوكمة ISO وبوابات المراحل مع فرق تنفيذ رشيقة في مشاريع التحول الرقمي.',
      color: '#F59E0B',
    },
    {
      num: '04',
      title: 'توظيف الذكاء الاصطناعي بضوابط البيانات والأمن',
      desc: 'استثمار التنبؤ الذكي والأتمتة مع ضمان جودة البيانات والأمن السيبراني والقرار القيادي البشري.',
      color: '#A855F7',
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 shadow-lg slide-visual-reveal"
    >
      <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-black text-[#FFFFFF] flex items-center gap-2">
          <Award className="w-4 h-4 text-[#F59E0B]" />
          4 توصيات عملية قابلة للتطبيق للمؤسسات والمديرين
        </span>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
          خارطة تطبيقية
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center gap-2">
        {recs.map((rec, idx) => (
          <div
            key={rec.num}
            className={`rounded-xl bg-[#18181B] border border-[#3F3F46] p-2.5 sm:p-3 flex items-start gap-2.5 slide-stagger-${
              idx + 1
            }`}
          >
            <span
              className="w-7 h-7 rounded-lg font-mono text-xs font-black flex items-center justify-center shrink-0 border"
              style={{ color: rec.color, borderColor: rec.color, backgroundColor: '#27272A' }}
            >
              {rec.num}
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-[13px] font-black text-[#FFFFFF] mb-0.5">{rec.title}</div>
              <p className="text-[11.5px] sm:text-xs text-[#D4D4D8] leading-snug">{rec.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-[#18181B] border border-[#10B981]/50 px-3 py-2 text-[11.5px] sm:text-xs text-[#F4F4F5] flex items-start gap-2 shrink-0">
        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
        <span className="leading-snug">
          <strong className="text-[#10B981]">ختاماً: </strong>
          تظل المعايير الدولية المكيّفة بوعي هي الجسر الذي يربط بين الحوكمة المحكمة والقيادة المؤهلة لتحقيق النجاح الاستراتيجي المستدام.
        </span>
      </div>
    </div>
  );
};

/**
 * SLIDE 17: References & Academic Discussion Summary Panel (+ Direct Battle CTA)
 */
export const ReferencesSummaryPanel: React.FC<{ onGoToBattle?: () => void }> = ({
  onGoToBattle,
}) => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF] flex items-center gap-2">
        <BookOpen className="w-4 h-4 text-[#38BDF8]" />
        خلاصة المنظومة المرجعية للبحث
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8]">
        مناقشة علمية
      </span>
    </div>

    <div className="grid grid-cols-2 gap-2.5 my-auto">
      {[
        { name: 'PMBOK 7', role: '12 مبدأً · 8 نطاقات أداء', color: '#38BDF8' },
        { name: 'PRINCE2', role: 'الحوكمة · Business Case', color: '#A855F7' },
        { name: 'IPMA ICB4', role: '29 كفاءة لمدير المشروع', color: '#10B981' },
        { name: 'ISO 21502', role: '17 ممارسة دولية موحدة', color: '#F59E0B' },
        { name: 'Scrum', role: 'سباقات مرنة لتسليم القيمة', color: '#14B8A6' },
        { name: 'PM@Siemens', role: 'نموذج قياس هجين واقعي', color: '#38BDF8' },
      ].map((item) => (
        <div
          key={item.name}
          className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3 flex flex-col gap-1 min-w-0"
        >
          <span dir="ltr" className="font-mono text-xs sm:text-sm font-black truncate" style={{ color: item.color }}>
            {item.name}
          </span>
          <span className="text-[11px] text-[#E4E4E7] break-words">{item.role}</span>
        </div>
      ))}
    </div>

    <div className="rounded-xl bg-[#18181B] border border-[#10B981]/50 p-3 text-center space-y-2 shrink-0">
      <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-black text-[#FFFFFF]">
        <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
        <span>شكراً لحسن الإصغاء — نرحب بأسئلتكم ومناقشاتكم</span>
      </div>
      {onGoToBattle ? (
        <button
          type="button"
          onClick={onGoToBattle}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-l from-[#10B981] to-[#38BDF8] hover:brightness-110 active:scale-[0.99] text-[#18181B] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer min-h-[42px]"
        >
          <Swords className="w-4 h-4 shrink-0" />
          <span>الانتقال إلى لعبة معركة المعايير (الشريحة 18)</span>
          <ChevronLeft className="w-4 h-4 shrink-0" />
        </button>
      ) : (
        <p className="text-xs text-[#A1A1AA]">
          اضغط حرف (G) للانتقال الفوري لأي شريحة أو الدخول إلى لعبة معركة المعايير.
        </p>
      )}
    </div>
  </div>
);

/**
 * Fallback Clean Panel (No text duplication)
 */
export const CleanVisualFallback: React.FC<{ title: string; subtitle: string }> = ({
  title,
  subtitle,
}) => (
  <div
    dir="rtl"
    className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-5 flex flex-col items-center justify-center text-center gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="w-12 h-12 rounded-xl bg-[#18181B] border border-[#38BDF8]/50 flex items-center justify-center">
      <Layers className="w-6 h-6 text-[#38BDF8]" />
    </div>
    <h3 className="text-base font-black text-[#FFFFFF]">
      <BidiText text={title} />
    </h3>
    <p className="text-xs text-[#D4D4D8] max-w-sm">
      <BidiText text={subtitle} />
    </p>
  </div>
);
