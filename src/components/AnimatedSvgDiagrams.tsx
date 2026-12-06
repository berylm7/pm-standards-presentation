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
 * SLIDE 2: Introduction — Auto-Animated Problem -> Standards -> Success RTL Flowchart
 */
export const IntroFlowDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        المسار المنهجي: من الفوضى إلى النجاح القياسي
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8]">
        مخطط تدفقي تلقائي
      </span>
    </div>

    <div className="flex-1 flex items-center justify-center min-h-0 min-w-0">
      <div className="mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <svg
            viewBox="0 0 540 250"
            className="w-full min-w-[460px] sm:min-w-0 h-auto max-h-[260px] select-none"
            role="img"
            aria-label="مخطط التحول من فوضى المشاريع إلى النجاح عبر المعايير الدولية"
          >
        {/* Right Node: Project Chaos */}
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

        {/* Animated Arrow 1 -> 2 */}
        <line x1="368" y1="120" x2="342" y2="120" stroke="#38BDF8" strokeWidth="3" className="animate-svg-flow" />
        <polygon points="338,120 349,113 349,127" fill="#38BDF8" />
        <circle r="4.5" fill="#38BDF8">
          <animateMotion dur="1.8s" repeatCount="indefinite" path="M 368 120 L 340 120" />
        </circle>

        {/* Center Node: International Standards */}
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

        {/* Animated Arrow 2 -> 3 */}
        <line x1="190" y1="120" x2="164" y2="120" stroke="#10B981" strokeWidth="3" className="animate-svg-flow" />
        <polygon points="160,120 171,113 171,127" fill="#10B981" />
        <circle r="4.5" fill="#10B981">
          <animateMotion dur="1.8s" begin="0.5s" repeatCount="indefinite" path="M 190 120 L 162 120" />
        </circle>

        {/* Left Node: Project Success */}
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
      </div>
    </div>

    <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] px-3.5 py-2.5 text-xs text-[#F4F4F5] flex items-center gap-2 shrink-0">
      <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
      <span>اتجاه القراءة والتأثير: معالجة العشوائية بالمعايير الدولية تقود مباشرة إلى تسليم قيمة موثوقة.</span>
    </div>
  </div>
);

/**
 * SLIDE 3: Chapter 1 Req 1 — Project Value Triangle + Global Language Banner
 */
export const ProjectTriangleAndLanguageDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        مثلث قيود المشروع وتوحيد لغة العمل العالمية
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
        منظومة القيمة
      </span>
    </div>

    <div className="flex-1 flex items-center justify-center min-h-0 min-w-0">
      <div className="mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <svg
            viewBox="0 0 520 220"
            className="w-full min-w-[440px] sm:min-w-0 h-auto max-h-[220px] select-none"
            role="img"
            aria-label="مثلث إدارة المشاريع وتوحيد اللغة المهنية"
          >
        <polygon
          points="260,26 424,192 96,192"
          fill="#18181B"
          fillOpacity="0.7"
          stroke="#52525B"
          strokeWidth="2.2"
          className="animate-svg-flow"
        />
        <circle r="4.5" fill="#38BDF8">
          <animateMotion dur="4.2s" repeatCount="indefinite" path="M 260 26 L 424 192 L 96 192 Z" />
        </circle>

        <rect x="188" y="8" width="144" height="44" rx="10" fill="#18181B" stroke="#38BDF8" strokeWidth="2" />
        <text x="260" y="27" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          SCOPE
        </text>
        <text x="260" y="44" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
          النطاق والجودة
        </text>

        <rect x="352" y="166" width="146" height="44" rx="10" fill="#18181B" stroke="#10B981" strokeWidth="2" />
        <text x="425" y="185" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          TIME
        </text>
        <text x="425" y="202" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
          الجدول الزمني
        </text>

        <rect x="22" y="166" width="146" height="44" rx="10" fill="#18181B" stroke="#A855F7" strokeWidth="2" />
        <text x="95" y="185" textAnchor="middle" fill="#A855F7" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          COST
        </text>
        <text x="95" y="202" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
          الميزانية والمخاطر
        </text>

        <circle cx="260" cy="126" r="38" fill="#18181B" stroke="#F59E0B" strokeWidth="2.6" />
        <text x="260" y="122" textAnchor="middle" fill="#F59E0B" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          VALUE
        </text>
        <text x="260" y="139" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
          القيمة والأثر
        </text>
      </svg>
        </div>
      </div>
    </div>

    {/* Dedicated Banner: Importance of Unifying Global Work Language */}
    <div className="rounded-xl bg-[#18181B] border border-[#38BDF8]/40 p-3 flex items-center gap-3 shrink-0">
      <div className="w-9 h-9 rounded-lg bg-[#27272A] border border-[#38BDF8]/50 flex items-center justify-center shrink-0">
        <Globe className="w-5 h-5 text-[#38BDF8]" />
      </div>
      <div className="min-w-0">
        <div className="text-xs font-black text-[#38BDF8]">شريط توحيد لغة العمل العالمية</div>
        <p className="text-xs text-[#F4F4F5] leading-snug">
          المصطلحات الموحدة (ميثاق المشروع، سجل المخاطر، بوابات القرار) تتيح لفرق متعددة الدول العمل بتناغم فوري.
        </p>
      </div>
    </div>
  </div>
);

/**
 * SLIDE 5: Chapter 2 Req 1 — Open Visual Comparison Cards Linked by Arrows: PMBOK 7 <-> PRINCE2
 */
export const PmbokVsPrince2VisualCompare: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        مقارنة بصرية مفتوحة: PMBOK 7 ⇄ PRINCE2
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#A855F7]/40 text-[#A855F7]">
        علاقة تكامل
      </span>
    </div>

    <div className="flex-1 grid grid-cols-1 sm:grid-cols-11 gap-2.5 items-stretch min-h-0">
      {/* PMBOK 7 Card */}
      <div className="sm:col-span-5 rounded-xl bg-[#18181B] border-2 border-[#38BDF8]/70 p-3.5 flex flex-col justify-between gap-2">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span dir="ltr" className="font-mono text-sm font-black text-[#38BDF8]">PMBOK 7</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#27272A] text-[#38BDF8]">PMI</span>
          </div>
          <div className="text-xs font-black text-[#FFFFFF]">مرجع معرفي ومبدئي للقيمة</div>
          <ul className="space-y-1.5 text-xs text-[#F4F4F5] pt-1">
            <li>• 12 مبدأً توجيهياً للقيادة والفريق</li>
            <li>• 8 نطاقات أداء مترابطة</li>
            <li>• مرونة عالية بالتكييف (Tailoring)</li>
          </ul>
        </div>
        <div className="rounded-lg bg-[#27272A] border border-[#38BDF8]/40 px-2.5 py-1.5 text-[11px]">
          <span className="font-black text-[#38BDF8]">مثال واقعي: </span>
          <span className="text-[#FFFFFF] font-bold">مشاريع NASA وBoeing</span>
        </div>
      </div>

      {/* Center Animated SVG Connector */}
      <div className="sm:col-span-1 flex items-center justify-center py-1">
        <svg viewBox="0 0 44 120" className="w-10 h-16 sm:h-28 select-none">
          <line x1="22" y1="18" x2="22" y2="102" stroke="#F59E0B" strokeWidth="2.5" className="animate-svg-flow" />
          <circle cx="22" cy="60" r="16" fill="#18181B" stroke="#F59E0B" strokeWidth="2" />
          <text x="22" y="64" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="900">
            ⇄
          </text>
        </svg>
      </div>

      {/* PRINCE2 Card */}
      <div className="sm:col-span-5 rounded-xl bg-[#18181B] border-2 border-[#A855F7]/70 p-3.5 flex flex-col justify-between gap-2">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span dir="ltr" className="font-mono text-sm font-black text-[#A855F7]">PRINCE2</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#27272A] text-[#A855F7]">PeopleCert</span>
          </div>
          <div className="text-xs font-black text-[#FFFFFF]">منهجية حوكمة ومراحل مضبوطة</div>
          <ul className="space-y-1.5 text-xs text-[#F4F4F5] pt-1">
            <li>• مبرر تجاري مستمر (Business Case)</li>
            <li>• صلاحيات صارمة (Project Board)</li>
            <li>• الإدارة بالمراحل والاستثناء</li>
          </ul>
        </div>
        <div className="rounded-lg bg-[#27272A] border border-[#A855F7]/40 px-2.5 py-1.5 text-[11px]">
          <span className="font-black text-[#A855F7]">مثال واقعي: </span>
          <span className="text-[#FFFFFF] font-bold">المشاريع الحكومية البريطانية</span>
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
 * SLIDE 6: Chapter 2 Req 2 — IPMA ICB4 Three-Circle / Three-Column Competence Model
 */
export const IpmaCompetenceTriadDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        مخطط كفاءات IPMA ICB4 الثلاثية (29 عنصر كفاءة)
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
        تقييم مدير المشروع
      </span>
    </div>

    <div className="flex-1 flex items-center justify-center min-h-0 min-w-0">
      <div className="mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <svg
            viewBox="0 0 540 245"
            className="w-full min-w-[460px] sm:min-w-0 h-auto max-h-[250px] select-none"
            role="img"
            aria-label="مخطط كفاءات IPMA ICB الثلاثة"
          >
        {/* Converging animated lines to bottom Manager Hub */}
        <line x1="445" y1="142" x2="270" y2="196" stroke="#38BDF8" strokeWidth="2.4" className="animate-svg-flow" />
        <line x1="270" y1="142" x2="270" y2="188" stroke="#10B981" strokeWidth="2.4" className="animate-svg-flow" />
        <line x1="95" y1="142" x2="270" y2="196" stroke="#A855F7" strokeWidth="2.4" className="animate-svg-flow" />

        {/* Column 1: Technical / Practice */}
        <rect x="366" y="14" width="158" height="128" rx="16" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
        <circle cx="445" cy="44" r="18" fill="#27272A" stroke="#38BDF8" strokeWidth="2" />
        <text x="445" y="49" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          14
        </text>
        <text x="445" y="80" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="800">
          الكفاءات التقنية
        </text>
        <text x="445" y="100" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          Practice
        </text>
        <text x="445" y="124" textAnchor="middle" fill="#D4D4D8" fontSize="10.5">
          النطاق · الزمن · المخاطر
        </text>

        {/* Column 2: Behavioral / People */}
        <rect x="191" y="14" width="158" height="128" rx="16" fill="#18181B" stroke="#10B981" strokeWidth="2.2" />
        <circle cx="270" cy="44" r="18" fill="#27272A" stroke="#10B981" strokeWidth="2" />
        <text x="270" y="49" textAnchor="middle" fill="#10B981" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          10
        </text>
        <text x="270" y="80" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="800">
          الكفاءات السلوكية
        </text>
        <text x="270" y="100" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          People
        </text>
        <text x="270" y="124" textAnchor="middle" fill="#D4D4D8" fontSize="10.5">
          القيادة · التواصل · التفاوض
        </text>

        {/* Column 3: Contextual / Perspective */}
        <rect x="16" y="14" width="158" height="128" rx="16" fill="#18181B" stroke="#A855F7" strokeWidth="2.2" />
        <circle cx="95" cy="44" r="18" fill="#27272A" stroke="#A855F7" strokeWidth="2" />
        <text x="95" y="49" textAnchor="middle" fill="#A855F7" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          5
        </text>
        <text x="95" y="80" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="800">
          الكفاءات السياقية
        </text>
        <text x="95" y="100" textAnchor="middle" fill="#D8B4FE" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          Perspective
        </text>
        <text x="95" y="124" textAnchor="middle" fill="#D4D4D8" fontSize="10.5">
          الاستراتيجية · الحوكمة
        </text>

        {/* Bottom Converged Hub: Project Manager Evaluation */}
        <rect x="108" y="184" width="324" height="50" rx="14" fill="#18181B" stroke="#F59E0B" strokeWidth="2.4" />
        <text x="270" y="206" textAnchor="middle" fill="#F59E0B" fontSize="12.5" fontWeight="800">
          تقييم كفاءة "مدير المشروع" نفسه (ليس المشروع فقط)
        </text>
        <text x="270" y="224" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
          IPMA 4-Level Certification: Level D ◄ C ◄ B ◄ A
        </text>
      </svg>
        </div>
      </div>
    </div>
  </div>
);

/**
 * SLIDE 7: Chapter 3 Req 1 — ISO 21500 -> ISO 21502 Evolution Flow
 */
export const IsoEvolutionFlowDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        مخطط التطور المعياري: ISO 21500 ◄ ISO 21502
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#F59E0B]/40 text-[#F59E0B]">
        من العمليات إلى الممارسات
      </span>
    </div>

    <div className="flex-1 flex items-center justify-center min-h-0 min-w-0">
      <div className="mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <svg
            viewBox="0 0 540 235"
            className="w-full min-w-[460px] sm:min-w-0 h-auto max-h-[245px] select-none"
            role="img"
            aria-label="تطور ISO 21500 إلى ISO 21502"
          >
        {/* Right Box: ISO 21500 */}
        <rect x="316" y="24" width="206" height="186" rx="16" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
        <text x="419" y="54" textAnchor="middle" fill="#38BDF8" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          ISO 21500 (2012 / 2021)
        </text>
        <text x="419" y="76" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          العمليات والمظلة المفاهيمية
        </text>
        <rect x="334" y="92" width="170" height="28" rx="7" fill="#27272A" />
        <text x="419" y="110" textAnchor="middle" fill="#F4F4F5" fontSize="10.5">
          توحيد المصطلحات الدولية
        </text>
        <rect x="334" y="128" width="170" height="28" rx="7" fill="#27272A" />
        <text x="419" y="146" textAnchor="middle" fill="#F4F4F5" fontSize="10.5">
          سياق المحافظ والبرامج والمشاريع
        </text>
        <rect x="334" y="164" width="170" height="28" rx="7" fill="#27272A" />
        <text x="419" y="182" textAnchor="middle" fill="#7DD3FC" fontSize="10.5">
          وثيقة مظلة شاملة (2021)
        </text>

        {/* Animated Evolution Arrow */}
        <line x1="308" y1="117" x2="242" y2="117" stroke="#F59E0B" strokeWidth="3.5" className="animate-svg-flow" />
        <polygon points="236,117 250,108 250,126" fill="#F59E0B" />
        <circle r="5" fill="#F59E0B">
          <animateMotion dur="1.7s" repeatCount="indefinite" path="M 308 117 L 238 117" />
        </circle>
        <text x="275" y="100" textAnchor="middle" fill="#F59E0B" fontSize="10.5" fontWeight="800">
          نقلة 2020
        </text>

        {/* Left Box: ISO 21502 */}
        <rect x="18" y="24" width="214" height="186" rx="16" fill="#18181B" stroke="#F59E0B" strokeWidth="2.6" />
        <text x="125" y="54" textAnchor="middle" fill="#F59E0B" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          ISO 21502 (2020)
        </text>
        <text x="125" y="76" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
          الممارسات المتكاملة والحوكمة
        </text>
        <rect x="34" y="92" width="182" height="28" rx="7" fill="#27272A" stroke="#F59E0B" strokeOpacity="0.4" />
        <text x="125" y="110" textAnchor="middle" fill="#FFFFFF" fontSize="10.5">
          17 ممارسة إدارية مرنة ومتكاملة
        </text>
        <rect x="34" y="128" width="182" height="28" rx="7" fill="#27272A" stroke="#10B981" strokeOpacity="0.4" />
        <text x="125" y="146" textAnchor="middle" fill="#FFFFFF" fontSize="10.5">
          أدوار واضحة (الراعي والمدير)
        </text>
        <rect x="34" y="164" width="182" height="28" rx="7" fill="#27272A" stroke="#38BDF8" strokeOpacity="0.4" />
        <text x="125" y="182" textAnchor="middle" fill="#6EE7B7" fontSize="10.5" fontWeight="700">
          التركيز على المنافع + Agile
        </text>
      </svg>
        </div>
      </div>
    </div>
  </div>
);

/**
 * SLIDE 8: Chapter 3 Req 2 — Auto-Animated Scrum Circular Loop + Spotify/Microsoft
 */
export const ScrumAutoCycleDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        دورة إطار Scrum التلقائية نحو تقديم القيمة
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
        Spotify · Microsoft
      </span>
    </div>

    <div className="flex-1 flex items-center justify-center min-h-0 min-w-0">
      <div className="mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <svg
            viewBox="0 0 540 230"
            className="w-full min-w-[460px] sm:min-w-0 h-auto max-h-[240px] select-none"
            role="img"
            aria-label="دورة Scrum الدائرية المتحركة"
          >
        {/* Product Backlog (Right) */}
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

        {/* Arrow Backlog -> Sprint */}
        <line x1="390" y1="118" x2="352" y2="118" stroke="#38BDF8" strokeWidth="2.8" className="animate-svg-flow" />
        <polygon points="348,118 358,112 358,124" fill="#38BDF8" />

        {/* Center Rotating Sprint Circle */}
        <circle cx="268" cy="122" r="76" fill="#18181B" stroke="#10B981" strokeWidth="3" className="animate-svg-flow" />
        <circle r="5.5" fill="#10B981">
          <animateMotion
            dur="3.2s"
            repeatCount="indefinite"
            path="M 344 122 A 76 76 0 1 1 343.9 121"
          />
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

        {/* Top Daily Scrum Orbit */}
        <circle cx="268" cy="34" r="24" fill="#18181B" stroke="#F59E0B" strokeWidth="2.2" />
        <text x="268" y="31" textAnchor="middle" fill="#F59E0B" fontSize="9.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          Daily
        </text>
        <text x="268" y="44" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
          15 د
        </text>

        {/* Arrow Sprint -> Increment */}
        <line x1="188" y1="118" x2="152" y2="118" stroke="#F59E0B" strokeWidth="2.8" className="animate-svg-flow" />
        <polygon points="148,118 158,112 158,124" fill="#F59E0B" />

        {/* Increment (Left) */}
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
      </div>
    </div>

    <div className="rounded-xl bg-[#18181B] border border-[#10B981]/40 px-3 py-2 text-xs text-[#F4F4F5] shrink-0">
      <span className="font-black text-[#10B981]">مثال واقعي: </span>
      توظّف <bdi dir="ltr" className="font-mono font-bold text-[#FFFFFF]">Spotify</bdi> و
      <bdi dir="ltr" className="font-mono font-bold text-[#FFFFFF]">Microsoft</bdi> هذه الدورة لإطلاق ميزات مستمرة كل أسبوعين.
    </div>
  </div>
);

/**
 * SLIDE 9: Siemens Case Study (1/4) — Global Dispersion -> PM@Siemens -> Operational Efficiency
 */
export const SiemensChallengeFlowDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        مسار التحول في Siemens: من التشتت العالمي إلى PM@Siemens
      </span>
      <span dir="ltr" className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8]">
        +190 Countries
      </span>
    </div>

    <div className="flex-1 flex items-center justify-center min-h-0 min-w-0">
      <div className="mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <svg
            viewBox="0 0 540 240"
            className="w-full min-w-[460px] sm:min-w-0 h-auto max-h-[250px] select-none"
            role="img"
            aria-label="مخطط تشتت عالمي إلى مرجعية PM@Siemens وكفاءة تشغيلية"
          >
        {/* 1. Global Dispersion */}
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

        {/* 2. PM@Siemens */}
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

        {/* 3. Operational Efficiency */}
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
    </div>
  </div>
);

/**
 * SLIDE 10: Siemens Case Study (2/4) — Structural Diagram: PMBOK + PRINCE2 + IPMA ICB -> PM@Siemens
 */
export const SiemensTriadArchitectureDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        الهيكل التطبيقي لتكامل المرجعيات الثلاث داخل Siemens
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#A855F7]/40 text-[#A855F7]">
        إسقاط المبحث 2
      </span>
    </div>

    <div className="flex-1 flex items-center justify-center min-h-0 min-w-0">
      <div className="mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <svg
            viewBox="0 0 540 245"
            className="w-full min-w-[460px] sm:min-w-0 h-auto max-h-[255px] select-none"
            role="img"
            aria-label="ربط PMBOK وPRINCE2 وIPMA بنموذج PM@Siemens"
          >
        {/* Row 1: PMBOK */}
        <rect x="348" y="14" width="176" height="62" rx="12" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
        <text x="436" y="38" textAnchor="middle" fill="#38BDF8" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          PMBOK (PMI)
        </text>
        <text x="436" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
          النطاق · المخاطر · القيمة
        </text>
        <line x1="344" y1="45" x2="188" y2="112" stroke="#38BDF8" strokeWidth="2.4" className="animate-svg-flow" />

        {/* Row 2: PRINCE2 */}
        <rect x="348" y="92" width="176" height="62" rx="12" fill="#18181B" stroke="#A855F7" strokeWidth="2.2" />
        <text x="436" y="116" textAnchor="middle" fill="#A855F7" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          PRINCE2
        </text>
        <text x="436" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
          Quality Gates + Business Case
        </text>
        <line x1="344" y1="123" x2="188" y2="123" stroke="#A855F7" strokeWidth="2.6" className="animate-svg-flow" />

        {/* Row 3: IPMA ICB */}
        <rect x="348" y="170" width="176" height="62" rx="12" fill="#18181B" stroke="#10B981" strokeWidth="2.2" />
        <text x="436" y="194" textAnchor="middle" fill="#10B981" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
          IPMA ICB
        </text>
        <text x="436" y="216" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
          تصنيف وتأهيل المديرين
        </text>
        <line x1="344" y1="201" x2="188" y2="134" stroke="#10B981" strokeWidth="2.4" className="animate-svg-flow" />

        {/* Animated Pulses */}
        <circle r="4" fill="#38BDF8">
          <animateMotion dur="2s" repeatCount="indefinite" path="M 344 45 L 188 112" />
        </circle>
        <circle r="4" fill="#A855F7">
          <animateMotion dur="1.8s" begin="0.3s" repeatCount="indefinite" path="M 344 123 L 188 123" />
        </circle>
        <circle r="4" fill="#10B981">
          <animateMotion dur="2s" begin="0.6s" repeatCount="indefinite" path="M 344 201 L 188 134" />
        </circle>

        {/* Left Converged Core: PM@Siemens */}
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
    </div>
  </div>
);

/**
 * SLIDE 11: Siemens Case Study (3/4) — Dual Layer Hybrid Diagram: ISO 21502 + Scrum (Digital Industries)
 */
export const SiemensHybridDualDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
        المخطط الهجين المزدوج في Siemens Digital Industries
      </span>
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
        إسقاط المبحث 3
      </span>
    </div>

    <div className="flex-1 flex items-center justify-center min-h-0 min-w-0">
      <div className="mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <svg
            viewBox="0 0 540 245"
            className="w-full min-w-[460px] sm:min-w-0 h-auto max-h-[255px] select-none"
            role="img"
            aria-label="الدمج الهجين بين ISO 21502 وScrum في سيمنز"
          >
        {/* Top Layer: ISO 21500 / 21502 Global Governance */}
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

        {/* Animated Bidirectional Sync Connectors */}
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

        {/* Bottom Layer: Scrum inside Siemens Digital Industries */}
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
    </div>
  </div>
);

/**
 * SLIDE 5 (NEW): Chapter 1 Req 3 — Animated Horizontal Historical Timeline -> 3 Impact Indicators
 */
export const StandardsHistoryTimelineDiagram: React.FC = () => (
  <div
    dir="rtl"
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
      <span className="text-xs sm:text-sm font-black text-[#FFFFFF] flex items-center gap-2">
        <History className="w-4 h-4 text-[#38BDF8] shrink-0" />
        الخط الزمني لتطور المعايير الدولية وأثرها في الحوكمة
      </span>
      <span dir="ltr" className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8] shrink-0">
        1960s → 2020
      </span>
    </div>

    <div className="flex-1 flex flex-col justify-center gap-1 min-h-0 min-w-0">
      <div className="sm:hidden flex items-center justify-end text-[10px] font-bold text-[#38BDF8]">
        <span>اسحب الخط الزمني أفقياً أو كبّر بإصبعين ⇆</span>
      </div>
      <div className="mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <svg
            viewBox="0 0 560 272"
            className="w-full min-w-[490px] sm:min-w-0 h-auto max-h-[275px] select-none"
            role="img"
            aria-label="خط زمني متحرك لتطور المعايير الدولية إلى مؤشرات الأثر الثلاثة"
          >
        {/* Horizontal Timeline Track (RTL: Right -> Left) */}
        <line
          x1="490"
          y1="72"
          x2="70"
          y2="72"
          stroke="#38BDF8"
          strokeWidth="3"
          className="animate-svg-flow"
        />
        <circle r="4.5" fill="#38BDF8">
          <animateMotion dur="3.4s" repeatCount="indefinite" path="M 490 72 L 70 72" />
        </circle>

        {/* Stage 1 (Right): 1960s PERT/CPM */}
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

        {/* Arrow 1 -> 2 */}
        <polygon points="409,72 420,66 420,78" fill="#38BDF8" />

        {/* Stage 2: 1965-1969 IPMA & PMI */}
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

        {/* Arrow 2 -> 3 */}
        <polygon points="271,72 282,66 282,78" fill="#10B981" />

        {/* Stage 3: 1980s-1990s PMBOK & PRINCE2 */}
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

        {/* Arrow 3 -> 4 */}
        <polygon points="133,72 144,66 144,78" fill="#A855F7" />

        {/* Stage 4 (Left): 2012-2020 ISO & Agile Value */}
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

        {/* Final Converging Animated Arrow Down -> 3 Impact Indicators */}
        <path
          d="M 71 132 L 71 156 L 280 156 L 280 176"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.6"
          className="animate-svg-flow"
        />
        <line x1="280" y1="156" x2="462" y2="176" stroke="#38BDF8" strokeWidth="2.2" className="animate-svg-flow" />
        <line x1="280" y1="156" x2="98" y2="176" stroke="#10B981" strokeWidth="2.2" className="animate-svg-flow" />
        <circle r="4.5" fill="#F59E0B">
          <animateMotion dur="2.1s" repeatCount="indefinite" path="M 71 132 L 71 156 L 280 156 L 280 176" />
        </circle>

        {/* Impact 1: Clear Governance */}
        <rect x="378" y="180" width="170" height="76" rx="13" fill="#18181B" stroke="#38BDF8" strokeWidth="2.2" />
        <text x="463" y="207" textAnchor="middle" fill="#38BDF8" fontSize="12.5" fontWeight="800">
          1. حوكمة واضحة
        </text>
        <text x="463" y="229" textAnchor="middle" fill="#F4F4F5" fontSize="10.5">
          ضبط الصلاحيات والمساءلة
        </text>
        <text x="463" y="246" textAnchor="middle" fill="#7DD3FC" fontSize="9.5">
          وشفافية القرار المؤسسي
        </text>

        {/* Impact 2: Financial & Time Efficiency */}
        <rect x="195" y="180" width="170" height="76" rx="13" fill="#18181B" stroke="#10B981" strokeWidth="2.2" />
        <text x="280" y="207" textAnchor="middle" fill="#10B981" fontSize="12.5" fontWeight="800">
          2. كفاءة مالية وزمنية
        </text>
        <text x="280" y="229" textAnchor="middle" fill="#F4F4F5" fontSize="10.5">
          تقليل تجاوز التكاليف
        </text>
        <text x="280" y="246" textAnchor="middle" fill="#6EE7B7" fontSize="9.5">
          والحد من مخاطر الفشل
        </text>

        {/* Impact 3: Global Work Language */}
        <rect x="12" y="180" width="170" height="76" rx="13" fill="#18181B" stroke="#F59E0B" strokeWidth="2.2" />
        <text x="97" y="207" textAnchor="middle" fill="#F59E0B" fontSize="12.5" fontWeight="800">
          3. لغة عمل عالمية
        </text>
        <text x="97" y="229" textAnchor="middle" fill="#F4F4F5" fontSize="10.5">
          مصطلحات وتقارير موحدة
        </text>
        <text x="97" y="246" textAnchor="middle" fill="#FCD34D" fontSize="9.5">
          عبر الفرق والقطاعات
        </text>
      </svg>
        </div>
      </div>
    </div>
  </div>
);

/**
 * SLIDE 8 (NEW): Chapter 2 Req 3 — Open Analytical Table (PMBOK 7 | PRINCE2 | IPMA ICB) + Decision Flow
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
      ipma: 'مرنة ومرتبطة بنضج المدير',
    },
    {
      criterion: 'البيئة الأنسب',
      pmbok: 'مشاريع معقدة متعددة التخصصات',
      prince2: 'مؤسسات حكومية وعالية الرقابة',
      ipma: 'برامج تأهيل وتصنيف القادة',
    },
  ];

  const decisionPaths = [
    {
      need: 'حاجة لحوكمة صارمة',
      target: 'PRINCE2',
      color: '#A855F7',
    },
    {
      need: 'مشاريع معقدة متعددة التخصصات',
      target: 'PMBOK 7',
      color: '#38BDF8',
    },
    {
      need: 'تأهيل وتطوير قادة المشاريع',
      target: 'IPMA ICB',
      color: '#10B981',
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 shadow-lg slide-visual-reveal"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-black text-[#FFFFFF] flex items-center gap-2">
          <GitCompare className="w-4 h-4 text-[#A855F7] shrink-0" />
          مقارنة تحليلية مفتوحة + مخطط قرار الاختيار السريع
        </span>
        <span className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#18181B] border border-[#A855F7]/40 text-[#A855F7] shrink-0">
          Decision Matrix
        </span>
      </div>

      {/* Open Analytical Table */}
      <div className="shrink-0 flex flex-col gap-1 min-w-0">
        <div className="sm:hidden flex items-center justify-end text-[10px] font-bold text-[#A855F7]">
          <span>اسحب الجدول أفقياً لعرض جميع الأعمدة ⇆</span>
        </div>
        <div className="mobile-scroll-edge-hint">
          <div className="mobile-scroll-box">
            <table className="w-full min-w-[440px] sm:min-w-0 text-right border-collapse rounded-xl overflow-hidden bg-[#18181B] border border-[#3F3F46] text-[10.5px] sm:text-xs">
              <thead>
                <tr className="bg-[#202024] border-b border-[#3F3F46]">
                  <th className="p-1.5 sm:p-2 font-black text-[#A1A1AA]">معيار المقارنة</th>
                  <th dir="ltr" className="p-1.5 sm:p-2 font-mono font-black text-[#38BDF8] text-right">
                    PMBOK 7
                  </th>
                  <th dir="ltr" className="p-1.5 sm:p-2 font-mono font-black text-[#A855F7] text-right">
                    PRINCE2
                  </th>
                  <th dir="ltr" className="p-1.5 sm:p-2 font-mono font-black text-[#10B981] text-right">
                    IPMA ICB
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={idx} className="border-b border-[#27272A] last:border-0">
                    <td className="p-1.5 sm:p-2 font-black text-[#FFFFFF] whitespace-nowrap">{r.criterion}</td>
                    <td className="p-1.5 sm:p-2 text-[#E0F2FE] font-semibold leading-snug">
                      <BidiText text={r.pmbok} />
                    </td>
                    <td className="p-1.5 sm:p-2 text-[#F3E8FF] font-semibold leading-snug">
                      <BidiText text={r.prince2} />
                    </td>
                    <td className="p-1.5 sm:p-2 text-[#D1FAE5] font-semibold leading-snug">
                      <BidiText text={r.ipma} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Animated Decision Flow */}
      <div className="flex-1 min-h-0 rounded-xl bg-[#18181B] border border-[#3F3F46] p-2.5 sm:p-3 flex flex-col justify-center gap-2">
        <div className="text-[11px] font-black text-[#F59E0B] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>مخطط القرار السريع لاختيار المنهجية الأنسب:</span>
        </div>

        <div className="flex flex-col gap-1.5">
          {decisionPaths.map((p, idx) => (
            <div
              key={p.target}
              className={`grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-lg bg-[#27272A] border border-[#3F3F46] px-2.5 py-1.5 slide-stagger-${
                idx + 1
              }`}
            >
              <span className="text-[11px] sm:text-xs font-bold text-[#F4F4F5] truncate">
                {p.need}
              </span>

              <svg viewBox="0 0 46 16" className="w-10 h-4 shrink-0 select-none">
                <line
                  x1="42"
                  y1="8"
                  x2="10"
                  y2="8"
                  stroke={p.color}
                  strokeWidth="2.4"
                  className="animate-svg-flow"
                />
                <polygon points="4,8 13,3 13,13" fill={p.color} />
                <circle r="2.8" fill={p.color}>
                  <animateMotion dur="1.7s" begin={`${idx * 0.35}s`} repeatCount="indefinite" path="M 42 8 L 8 8" />
                </circle>
              </svg>

              <span
                dir="ltr"
                className="font-mono text-[11px] sm:text-xs font-black px-2.5 py-0.5 rounded-md bg-[#18181B] border shrink-0 min-w-[78px] text-center"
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
 * SLIDE 11 (NEW): Chapter 3 Req 3 — Opposing Dual-Column Animated Transformation Diagram (Challenges -> AI & Future Horizons)
 */
export const ChallengesVsAiOutlookDiagram: React.FC = () => {
  const pairs = [
    {
      challengeTitle: 'مقاومة التغيير الثقافي',
      challengeDesc: 'تمسك الفرق بالأساليب التقليدية وصعوبة تبني ثقافة قياسية جديدة داخل المؤسسات.',
      horizonTitle: 'التنبؤ بالمخاطر والجدولة بالذكاء الاصطناعي',
      horizonDesc: 'توظيف الذكاء الاصطناعي في التنبؤ المبكر بالمخاطر وأتمتة الجدولة ودعم القرار.',
      color: '#38BDF8',
    },
    {
      challengeTitle: 'البيروقراطية عند التطبيق الحرفي',
      challengeDesc: 'تحول النماذج والوثائق المعيارية إلى عبء إجرائي يبطئ الإنجاز عند نسخها دون تكييف.',
      horizonTitle: 'تصاعد النماذج الهجينة (Hybrid PM)',
      horizonDesc: 'الدمج الذكي بين انضباط الحوكمة القياسية ومرونة الأطر الرشيقة في التنفيذ.',
      color: '#10B981',
    },
    {
      challengeTitle: 'فجوة المهارات الرقمية',
      challengeDesc: 'نقص الكفاءات القادرة على تشغيل أدوات التحليل والبيانات ضمن بيئة المشاريع الحديثة.',
      horizonTitle: 'الاستدامة وتقديم القيمة المستمرة',
      horizonDesc: 'التركيز على الأثر الاقتصادي والبيئي المستدام وتعظيم القيمة الفعلية للمستفيدين.',
      color: '#F59E0B',
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 shadow-lg slide-visual-reveal"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-black text-[#FFFFFF] flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#10B981] shrink-0" />
          مخطط التحول المزدوج: التحديات الحالية ◄ الآفاق والذكاء الاصطناعي
        </span>
        <span dir="ltr" className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981] shrink-0">
          AI · Hybrid · Value
        </span>
      </div>

      <div className="sm:hidden flex items-center justify-end text-[10px] font-bold text-[#10B981]">
        <span>اسحب المخطط أفقياً للمقارنة الكاملة ⇆</span>
      </div>

      <div className="flex-1 min-h-0 flex flex-col justify-center mobile-scroll-edge-hint">
        <div className="mobile-scroll-box">
          <div className="min-w-[440px] sm:min-w-0 flex flex-col gap-2">
            {/* Column Headers */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 shrink-0 text-[10.5px] sm:text-[11px] font-black">
              <div className="rounded-lg bg-[#18181B] border border-[#EF4444]/50 px-2 py-1 text-[#FCA5A5] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                <span>التحديات الحالية (3 عوائق)</span>
              </div>
              <span className="text-[10px] font-bold text-[#F59E0B] px-1">تحوّل</span>
              <div className="rounded-lg bg-[#18181B] border border-[#10B981]/50 px-2 py-1 text-[#6EE7B7] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                <span>الآفاق والذكاء الاصطناعي</span>
              </div>
            </div>

            {/* 3 Opposing Transformation Rows with Animated Arrows */}
            <div className="flex flex-col justify-center gap-2">
              {pairs.map((item, idx) => (
                <div
                  key={idx}
                  className={`grid grid-cols-[1fr_auto_1fr] items-center gap-2 slide-stagger-${idx + 1}`}
                >
                  {/* Right: Challenge */}
                  <div className="h-full rounded-xl bg-[#18181B] border border-[#EF4444]/40 p-2 sm:p-2.5 flex flex-col justify-center gap-0.5">
                    <div className="text-[11px] sm:text-xs font-black text-[#FCA5A5] leading-snug">
                      {idx + 1}. {item.challengeTitle}
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-[#D4D4D8] leading-snug">
                      {item.challengeDesc}
                    </p>
                  </div>

                  {/* Center: Animated Transformation Arrow (RTL: Right -> Left) */}
                  <svg viewBox="0 0 42 20" className="w-8 sm:w-10 h-5 shrink-0 select-none">
                    <line
                      x1="38"
                      y1="10"
                      x2="9"
                      y2="10"
                      stroke={item.color}
                      strokeWidth="2.6"
                      className="animate-svg-flow"
                    />
                    <polygon points="3,10 12,4 12,16" fill={item.color} />
                    <circle r="3" fill={item.color}>
                      <animateMotion dur="1.8s" begin={`${idx * 0.4}s`} repeatCount="indefinite" path="M 38 10 L 6 10" />
                    </circle>
                  </svg>

                  {/* Left: AI & Future Horizon */}
                  <div
                    className="h-full rounded-xl bg-[#18181B] border p-2 sm:p-2.5 flex flex-col justify-center gap-0.5"
                    style={{ borderColor: `${item.color}88` }}
                  >
                    <div
                      className="text-[11px] sm:text-xs font-black leading-snug"
                      style={{ color: item.color }}
                    >
                      <BidiText text={`${idx + 1}. ${item.horizonTitle}`} />
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-[#F4F4F5] leading-snug">
                      <BidiText text={item.horizonDesc} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * SLIDE 16: Conclusion — 3 Open Practical Recommendations Panel
 */
export const ConclusionRecommendationsPanel: React.FC = () => {
  const recs = [
    {
      num: '01',
      title: 'التكييف الواعي (Tailoring) لا النسخ الحرفي',
      desc: 'اختيار الأدوات والوثائق على قدر حجم المشروع ومخاطرته لمنع البيروقراطية الثقيلة.',
      color: '#38BDF8',
    },
    {
      num: '02',
      title: 'الاستثمار في كفاءات القائد (IPMA ICB)',
      desc: 'تأهيل وتصنيف مديري المشاريع سلوكياً وسياقياً وليس بالاقتصار على الأدوات الفنية فقط.',
      color: '#10B981',
    },
    {
      num: '03',
      title: 'اعتماد النموذج الهجين (ISO + Scrum)',
      desc: 'الجمع بين حوكمة ISO 21502 وبوابات القرار مع مرونة فرق Scrum في المشاريع الرقمية.',
      color: '#F59E0B',
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
        <span className="text-xs sm:text-sm font-black text-[#FFFFFF] flex items-center gap-2">
          <Award className="w-4 h-4 text-[#F59E0B]" />
          3 توصيات عملية للمؤسسات والمديرين
        </span>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
          خارطة تطبيقية
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center gap-2.5">
        {recs.map((rec, idx) => (
          <div
            key={rec.num}
            className={`rounded-xl bg-[#18181B] border border-[#3F3F46] p-3.5 flex items-start gap-3 slide-stagger-${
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
              <div className="text-xs sm:text-sm font-black text-[#FFFFFF] mb-0.5">{rec.title}</div>
              <p className="text-xs text-[#D4D4D8] leading-relaxed">{rec.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-[#18181B] border border-[#10B981]/40 px-3 py-2 text-xs text-[#F4F4F5] flex items-center gap-2 shrink-0">
        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
        <span>المعيار الدولي الناجح هو أداة تمكين وتسريع للقيمة وليس قيداً ورقياً.</span>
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
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
  >
    <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0">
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
          className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3 flex flex-col gap-1"
        >
          <span dir="ltr" className="font-mono text-xs sm:text-sm font-black" style={{ color: item.color }}>
            {item.name}
          </span>
          <span className="text-[11px] text-[#E4E4E7]">{item.role}</span>
        </div>
      ))}
    </div>

    <div className="rounded-xl bg-[#18181B] border border-[#10B981]/50 p-3 text-center space-y-2 shrink-0">
      <div className="flex items-center justify-center gap-2 text-sm font-black text-[#FFFFFF]">
        <ShieldCheck className="w-4 h-4 text-[#10B981]" />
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
    className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-5 flex flex-col items-center justify-center text-center gap-3 shadow-lg slide-visual-reveal"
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
