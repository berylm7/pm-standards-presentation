import React, { useState, useEffect } from 'react';
import { SlideData } from '../types/slides';
import { BidiText } from './BidiText';
import { Sparkles, Target, TrendingUp, ShieldCheck, Layers } from 'lucide-react';

interface SyncedVisualProps {
  activeStepIndex?: number;
  onSelectStep?: (idx: number) => void;
}

/**
 * 1. Animated SVG: Extended Project Constraints Triangle & Value Hub (Slide 4)
 */
export const ProjectValueTriangleSvg: React.FC<SyncedVisualProps> = ({
  activeStepIndex = 0,
  onSelectStep,
}) => {
  const [selected, setSelected] = useState<number>(0);

  useEffect(() => {
    setSelected(activeStepIndex % 4);
  }, [activeStepIndex]);

  const handleSelect = (idx: number) => {
    setSelected(idx);
    onSelectStep?.(idx);
  };

  const nodes = [
    {
      title: 'خصائص المشروع الفريدة',
      metric: 'بداية ونهاية محددة',
      desc: 'مسعى مؤقت يُنشئ منتجاً أو خدمة فريدة تختلف عن العمليات التشغيلية المتكررة.',
      color: '#38BDF8',
    },
    {
      title: 'المثلث الحديدي (النطاق · الزمن · التكلفة)',
      metric: 'توازن القيود الثلاثة',
      desc: 'تغيير أي ضلع من أضلاع المثلث يؤثر مباشرة على الضلعين الآخرين وعلى جودة المخرج.',
      color: '#10B981',
    },
    {
      title: 'القيمة والمنافع (Value Center)',
      metric: 'الهدف الأعلى للمشروع',
      desc: 'النجاح الحديث يُقاس بالأثر الاستراتيجي والعائد الفعلي المحقق للمؤسسة والمستفيد.',
      color: '#F59E0B',
    },
    {
      title: 'دورة الحياة وأصحاب المصلحة',
      metric: 'إشراك مستمر',
      desc: 'تتكامل المراحل (بدء، تخطيط، تنفيذ، متابعة، إغلاق) عبر إشراك أصحاب المصلحة باستمرار.',
      color: '#A855F7',
    },
  ];

  const active = nodes[selected] || nodes[0];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-bold text-[#FFFFFF]">
          مثلث قيود المشروع ومنظومة القيمة
        </span>
        <span
          className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border shrink-0"
          style={{ color: active.color, borderColor: active.color }}
        >
          {active.metric}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 520 236" className="w-full h-auto max-h-[230px] select-none" role="img" aria-label="مثلث إدارة المشاريع والقيمة">
          <polygon
            points="260,28 430,204 90,204"
            fill="#18181B"
            fillOpacity="0.65"
            stroke="#52525B"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />

          <circle r="4.5" fill="#38BDF8">
            <animateMotion dur="4.2s" repeatCount="indefinite" path="M 260 28 L 430 204 L 90 204 Z" />
          </circle>

          {/* Top Vertex: Scope */}
          <g onClick={() => handleSelect(0)} className="cursor-pointer">
            <rect
              x="185"
              y="10"
              width="150"
              height="46"
              rx="10"
              fill={selected === 0 ? '#18181B' : '#27272A'}
              stroke={selected === 0 ? '#38BDF8' : '#3F3F46'}
              strokeWidth={selected === 0 ? '2.2' : '1.4'}
            />
            <text x="260" y="30" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              SCOPE
            </text>
            <text x="260" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              النطاق والجودة
            </text>
          </g>

          {/* Right Vertex: Time */}
          <g onClick={() => handleSelect(1)} className="cursor-pointer">
            <rect
              x="355"
              y="178"
              width="145"
              height="48"
              rx="10"
              fill={selected === 1 ? '#18181B' : '#27272A'}
              stroke={selected === 1 ? '#10B981' : '#3F3F46'}
              strokeWidth={selected === 1 ? '2.2' : '1.4'}
            />
            <text x="427" y="198" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              SCHEDULE
            </text>
            <text x="427" y="216" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              الجدول الزمني
            </text>
          </g>

          {/* Left Vertex: Cost */}
          <g onClick={() => handleSelect(3)} className="cursor-pointer">
            <rect
              x="20"
              y="178"
              width="145"
              height="48"
              rx="10"
              fill={selected === 3 ? '#18181B' : '#27272A'}
              stroke={selected === 3 ? '#A855F7' : '#3F3F46'}
              strokeWidth={selected === 3 ? '2.2' : '1.4'}
            />
            <text x="92" y="198" textAnchor="middle" fill="#A855F7" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              COST & RISK
            </text>
            <text x="92" y="216" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              الميزانية والمخاطر
            </text>
          </g>

          {/* Center Value Hub */}
          <g onClick={() => handleSelect(2)} className="cursor-pointer">
            <circle
              cx="260"
              cy="132"
              r="38"
              fill={selected === 2 ? '#F59E0B' : '#18181B'}
              stroke="#F59E0B"
              strokeWidth="2.4"
            />
            <text
              x="260"
              y="128"
              textAnchor="middle"
              fill={selected === 2 ? '#18181B' : '#F59E0B'}
              fontSize="12"
              fontWeight="800"
              fontFamily="IBM Plex Mono, monospace"
            >
              VALUE
            </text>
            <text
              x="260"
              y="145"
              textAnchor="middle"
              fill={selected === 2 ? '#18181B' : '#FFFFFF'}
              fontSize="10"
              fontWeight="700"
            >
              القيمة والأثر
            </text>
          </g>
        </svg>
      </div>

      <div className="rounded-lg bg-[#18181B] border border-[#3F3F46] p-3 shrink-0">
        <div className="text-xs font-black mb-1" style={{ color: active.color }}>
          <BidiText text={active.title} />
        </div>
        <p className="text-xs text-[#F4F4F5] leading-relaxed">
          <BidiText text={active.desc} />
        </p>
      </div>
    </div>
  );
};

/**
 * 2. Animated SVG: 3-Layer Conceptual Pyramid — Standard / Framework / Methodology (Slide 6)
 */
export const StandardsHierarchySvg: React.FC<SyncedVisualProps> = ({
  activeStepIndex = 0,
  onSelectStep,
}) => {
  const [selected, setSelected] = useState<number>(0);

  useEffect(() => {
    setSelected(activeStepIndex % 4);
  }, [activeStepIndex]);

  const handleSelect = (idx: number) => {
    setSelected(idx);
    onSelectStep?.(idx);
  };

  const layers = [
    {
      title: 'طبقة المعيار القياسي (Standard)',
      badge: 'ماذا يجب تحقيقه؟',
      desc: 'مبادئ وإرشادات دولية متوافق عليها (مثل ISO 21502) توحّد المصطلحات والحوكمة دون فرض أداة واحدة.',
      color: '#38BDF8',
    },
    {
      title: 'طبقة الإطار المنهجي (Framework)',
      badge: 'الهيكل والقواعد المرنة',
      desc: 'إطار خفيف يحدد الأدوار والإيقاع (مثل Scrum أو PMBOK 7) ويترك للفريق مرونة اختيار التقنيات.',
      color: '#10B981',
    },
    {
      title: 'طبقة المنهجية التطبيقية (Methodology)',
      badge: 'كيف ننفذ خطوة بخطوة؟',
      desc: 'مجموعة إجراءات وقوالب وبوابات قرار مفصلة (مثل PRINCE2) تضبط التنفيذ والرقابة اليومية.',
      color: '#A855F7',
    },
    {
      title: 'التكييف التنظيمي (Tailoring)',
      badge: 'ربط الطبقات بالسياق',
      desc: 'تكييف الطبقات الثلاث وفق حجم المشروع ومخاطره وثقافة المؤسسة لتجنب البيروقراطية.',
      color: '#F59E0B',
    },
  ];

  const active = layers[selected] || layers[0];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-bold text-[#FFFFFF]">
          الهرم المفاهيمي للمعايير والأطر والمنهجيات
        </span>
        <span
          className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border shrink-0"
          style={{ color: active.color, borderColor: active.color }}
        >
          {active.badge}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 520 232" className="w-full h-auto max-h-[225px] select-none" role="img" aria-label="هرم المعيار والإطار والمنهجية">
          {/* Layer 1: Standard (Top) */}
          <g onClick={() => handleSelect(0)} className="cursor-pointer">
            <rect
              x="120"
              y="12"
              width="280"
              height="52"
              rx="12"
              fill={selected === 0 ? '#18181B' : '#27272A'}
              stroke={selected === 0 ? '#38BDF8' : '#3F3F46'}
              strokeWidth={selected === 0 ? '2.4' : '1.4'}
            />
            <text x="260" y="33" textAnchor="middle" fill="#38BDF8" fontSize="11.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              STANDARD (WHAT?)
            </text>
            <text x="260" y="52" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              المعيار القياسي — ISO 21502
            </text>
          </g>

          {/* Layer 2: Framework (Middle) */}
          <g onClick={() => handleSelect(1)} className="cursor-pointer">
            <rect
              x="70"
              y="78"
              width="380"
              height="54"
              rx="12"
              fill={selected === 1 ? '#18181B' : '#27272A'}
              stroke={selected === 1 ? '#10B981' : '#3F3F46'}
              strokeWidth={selected === 1 ? '2.4' : '1.4'}
            />
            <text x="260" y="100" textAnchor="middle" fill="#10B981" fontSize="11.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              FRAMEWORK (FLEXIBLE STRUCTURE)
            </text>
            <text x="260" y="119" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              الإطار المنهجي — Scrum / PMBOK 7
            </text>
          </g>

          {/* Layer 3: Methodology (Base) */}
          <g onClick={() => handleSelect(2)} className="cursor-pointer">
            <rect
              x="22"
              y="146"
              width="476"
              height="56"
              rx="12"
              fill={selected === 2 ? '#18181B' : '#27272A'}
              stroke={selected === 2 ? '#A855F7' : '#3F3F46'}
              strokeWidth={selected === 2 ? '2.4' : '1.4'}
            />
            <text x="260" y="169" textAnchor="middle" fill="#A855F7" fontSize="11.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              METHODOLOGY (HOW? STEP-BY-STEP)
            </text>
            <text x="260" y="188" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              المنهجية التطبيقية — PRINCE2 / العمليات التفصيلية
            </text>
          </g>

          {/* Tailoring Pill */}
          <g onClick={() => handleSelect(3)} className="cursor-pointer">
            <rect
              x="165"
              y="208"
              width="190"
              height="22"
              rx="11"
              fill={selected === 3 ? '#F59E0B' : '#18181B'}
              stroke="#F59E0B"
              strokeWidth="1.5"
            />
            <text
              x="260"
              y="223"
              textAnchor="middle"
              fill={selected === 3 ? '#18181B' : '#F59E0B'}
              fontSize="10"
              fontWeight="800"
            >
              التكييف التنظيمي (Tailoring)
            </text>
          </g>
        </svg>
      </div>

      <div className="rounded-lg bg-[#18181B] border border-[#3F3F46] p-3 shrink-0">
        <div className="text-xs font-black mb-1" style={{ color: active.color }}>
          <BidiText text={active.title} />
        </div>
        <p className="text-xs text-[#F4F4F5] leading-relaxed">
          <BidiText text={active.desc} />
        </p>
      </div>
    </div>
  );
};

/**
 * 3. Animated SVG: PMBOK 6th vs 7th Edition Evolution (Slide 8)
 */
export const PmbokShiftSvg: React.FC<SyncedVisualProps> = ({
  activeStepIndex = 0,
  onSelectStep,
}) => {
  const [selected, setSelected] = useState<number>(0);

  useEffect(() => {
    setSelected(activeStepIndex % 4);
  }, [activeStepIndex]);

  const handleSelect = (idx: number) => {
    setSelected(idx);
    onSelectStep?.(idx);
  };

  const stages = [
    {
      title: 'الإصدار السادس (مقاربة العمليات ITTOs)',
      badge: '49 عملية · 10 مجالات',
      desc: 'يركز على تسلسل العمليات والمدخلات والأدوات والمخرجات، مما يجعله قوياً في المشاريع التنبؤية الثابتة.',
      color: '#38BDF8',
    },
    {
      title: 'الإصدار السابع: 12 مبدأً توجيهياً',
      badge: 'قيادة وسلوك',
      desc: 'مبادئ شاملة كالإشراف والفريق وأصحاب المصلحة والقيمة والتكييف والتعقيد والمخاطر والمرونة.',
      color: '#10B981',
    },
    {
      title: 'الإصدار السابع: 8 نطاقات أداء مترابطة',
      badge: '8 Domains',
      desc: 'نطاقات تفاعلية تشمل التخطيط والعمل والتسليم والقياس وعدم اليقين بدلاً من العزلة بين المجالات.',
      color: '#A855F7',
    },
    {
      title: 'الغاية النهائية: نظام تسليم القيمة',
      badge: 'Value Delivery',
      desc: 'ربط المشروع بالبرنامج والمحفظة لتحقيق مخرجات تخلق قيمة استراتيجية ومنافع ملموسة.',
      color: '#F59E0B',
    },
  ];

  const active = stages[selected] || stages[0];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-bold text-[#FFFFFF]">
          التحول المعماري في دليل PMBOK (الإصدار 6 ◄ 7)
        </span>
        <span
          className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border shrink-0"
          style={{ color: active.color, borderColor: active.color }}
        >
          {active.badge}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 520 226" className="w-full h-auto max-h-[220px] select-none" role="img" aria-label="تطور دليل PMBOK">
          {/* PMBOK 6 Box (Right in RTL) */}
          <g onClick={() => handleSelect(0)} className="cursor-pointer">
            <rect
              x="344"
              y="26"
              width="154"
              height="168"
              rx="14"
              fill={selected === 0 ? '#18181B' : '#27272A'}
              stroke={selected === 0 ? '#38BDF8' : '#3F3F46'}
              strokeWidth={selected === 0 ? '2.4' : '1.4'}
            />
            <text x="421" y="54" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              PMBOK 6th
            </text>
            <text x="421" y="76" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              إدارة قائمة على العمليات
            </text>
            <rect x="362" y="92" width="118" height="24" rx="6" fill="#27272A" stroke="#3F3F46" />
            <text x="421" y="108" textAnchor="middle" fill="#F4F4F5" fontSize="10">
              5 مجموعات عمليات
            </text>
            <rect x="362" y="124" width="118" height="24" rx="6" fill="#27272A" stroke="#3F3F46" />
            <text x="421" y="140" textAnchor="middle" fill="#F4F4F5" fontSize="10">
              10 مجالات معرفية
            </text>
            <rect x="362" y="156" width="118" height="24" rx="6" fill="#27272A" stroke="#3F3F46" />
            <text x="421" y="172" textAnchor="middle" fill="#F4F4F5" fontSize="10">
              49 عملية (ITTOs)
            </text>
          </g>

          {/* Animated Transition Arrow (Right to Left) */}
          <line x1="336" y1="110" x2="294" y2="110" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 4" />
          <polygon points="292,110 302,104 302,116" fill="#F59E0B" />
          <circle r="4" fill="#10B981">
            <animateMotion dur="1.8s" repeatCount="indefinite" path="M 336 110 L 294 110" />
          </circle>

          {/* PMBOK 7 Container (Left) */}
          <rect x="18" y="16" width="268" height="194" rx="16" fill="#18181B" stroke="#52525B" strokeWidth="1.6" />
          <text x="152" y="38" textAnchor="middle" fill="#10B981" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            PMBOK 7th EDITION (2021)
          </text>

          {/* 12 Principles */}
          <g onClick={() => handleSelect(1)} className="cursor-pointer">
            <rect
              x="32"
              y="48"
              width="240"
              height="44"
              rx="10"
              fill={selected === 1 ? '#27272A' : '#18181B'}
              stroke={selected === 1 ? '#10B981' : '#3F3F46'}
              strokeWidth={selected === 1 ? '2.2' : '1.4'}
            />
            <text x="152" y="67" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="800">
              12 مبدأً توجيهياً لإدارة المشاريع
            </text>
            <text x="152" y="83" textAnchor="middle" fill="#D4D4D8" fontSize="9.5">
              الإشراف · الفريق · القيمة · التكييف · القيادة
            </text>
          </g>

          {/* 8 Performance Domains */}
          <g onClick={() => handleSelect(2)} className="cursor-pointer">
            <rect
              x="32"
              y="100"
              width="240"
              height="44"
              rx="10"
              fill={selected === 2 ? '#27272A' : '#18181B'}
              stroke={selected === 2 ? '#A855F7' : '#3F3F46'}
              strokeWidth={selected === 2 ? '2.2' : '1.4'}
            />
            <text x="152" y="119" textAnchor="middle" fill="#A855F7" fontSize="11" fontWeight="800">
              8 نطاقات أداء تفاعلية متكاملة
            </text>
            <text x="152" y="135" textAnchor="middle" fill="#D4D4D8" fontSize="9.5">
              التخطيط · التسليم · القياس · عدم اليقين
            </text>
          </g>

          {/* Value Delivery System */}
          <g onClick={() => handleSelect(3)} className="cursor-pointer">
            <rect
              x="32"
              y="152"
              width="240"
              height="46"
              rx="10"
              fill={selected === 3 ? '#F59E0B' : '#27272A'}
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <text
              x="152"
              y="172"
              textAnchor="middle"
              fill={selected === 3 ? '#18181B' : '#F59E0B'}
              fontSize="11.5"
              fontWeight="800"
            >
              نظام تسليم القيمة (Value Delivery)
            </text>
            <text
              x="152"
              y="189"
              textAnchor="middle"
              fill={selected === 3 ? '#18181B' : '#FFFFFF'}
              fontSize="9.5"
              fontWeight="700"
            >
              التنبؤي + المرن + الهجين في مظلة واحدة
            </text>
          </g>
        </svg>
      </div>

      <div className="rounded-lg bg-[#18181B] border border-[#3F3F46] p-3 shrink-0">
        <div className="text-xs font-black mb-1" style={{ color: active.color }}>
          <BidiText text={active.title} />
        </div>
        <p className="text-xs text-[#F4F4F5] leading-relaxed">
          <BidiText text={active.desc} />
        </p>
      </div>
    </div>
  );
};

/**
 * 4. Animated SVG: IPMA Eye of Competence (Slide 11)
 */
export const IpmaEyeSvg: React.FC<SyncedVisualProps> = ({
  activeStepIndex = 0,
  onSelectStep,
}) => {
  const [selected, setSelected] = useState<number>(0);

  useEffect(() => {
    setSelected(activeStepIndex % 4);
  }, [activeStepIndex]);

  const handleSelect = (idx: number) => {
    setSelected(idx);
    onSelectStep?.(idx);
  };

  const parts = [
    {
      title: 'بُعد السياق (Perspective — 5 كفاءات)',
      badge: 'البيئة والاستراتيجية',
      desc: 'فهم الاستراتيجية، الحوكمة، الامتثال، علاقات السلطة والمصالح، والثقافة والقيم المؤسسية.',
      color: '#38BDF8',
    },
    {
      title: 'بُعد الأفراد (People — 10 كفاءات)',
      badge: 'الكفاءات السلوكية',
      desc: 'القيادة، الذكاء العاطفي، التواصل، التفاوض، إدارة النزاعات، والعمل الجماعي الفعّال.',
      color: '#10B981',
    },
    {
      title: 'بُعد الممارسة (Practice — 14 كفاءة)',
      badge: 'الكفاءات الفنية',
      desc: 'النطاق، الجدول الزمني، التمويل، المخاطر، المشتريات، الجودة، والرقابة على التغيير.',
      color: '#A855F7',
    },
    {
      title: 'عين الكفاءة الشاملة (IPMA ICB4)',
      badge: '29 عنصر كفاءة',
      desc: 'تكامل الأبعاد الثلاثة يمكّن مدير المشروع من رؤية الصورة الكلية وقيادة المشاريع المعقدة.',
      color: '#F59E0B',
    },
  ];

  const active = parts[selected] || parts[0];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-bold text-[#FFFFFF]">
          نموذج "عين الكفاءة" (IPMA Eye of Competence)
        </span>
        <span
          className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border shrink-0"
          style={{ color: active.color, borderColor: active.color }}
        >
          {active.badge}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 520 226" className="w-full h-auto max-h-[220px] select-none" role="img" aria-label="عين الكفاءة IPMA">
          {/* Outer Eye Shape */}
          <path
            d="M 40 113 Q 260 12 480 113 Q 260 214 40 113 Z"
            fill="#18181B"
            stroke="#52525B"
            strokeWidth="2.5"
          />

          {/* Orbit Ring */}
          <circle cx="260" cy="113" r="68" fill="none" stroke="#3F3F46" strokeWidth="1.5" strokeDasharray="4 4" />

          {/* Perspective (Top) */}
          <g onClick={() => handleSelect(0)} className="cursor-pointer">
            <rect
              x="185"
              y="22"
              width="150"
              height="40"
              rx="10"
              fill={selected === 0 ? '#18181B' : '#27272A'}
              stroke={selected === 0 ? '#38BDF8' : '#3F3F46'}
              strokeWidth={selected === 0 ? '2.2' : '1.4'}
            />
            <text x="260" y="39" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              PERSPECTIVE (5)
            </text>
            <text x="260" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
              السياق والاستراتيجية
            </text>
          </g>

          {/* People (Right) */}
          <g onClick={() => handleSelect(1)} className="cursor-pointer">
            <rect
              x="355"
              y="92"
              width="142"
              height="44"
              rx="10"
              fill={selected === 1 ? '#18181B' : '#27272A'}
              stroke={selected === 1 ? '#10B981' : '#3F3F46'}
              strokeWidth={selected === 1 ? '2.2' : '1.4'}
            />
            <text x="426" y="110" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              PEOPLE (10)
            </text>
            <text x="426" y="127" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
              المهارات السلوكية
            </text>
          </g>

          {/* Practice (Left) */}
          <g onClick={() => handleSelect(2)} className="cursor-pointer">
            <rect
              x="23"
              y="92"
              width="142"
              height="44"
              rx="10"
              fill={selected === 2 ? '#18181B' : '#27272A'}
              stroke={selected === 2 ? '#A855F7' : '#3F3F46'}
              strokeWidth={selected === 2 ? '2.2' : '1.4'}
            />
            <text x="94" y="110" textAnchor="middle" fill="#A855F7" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              PRACTICE (14)
            </text>
            <text x="94" y="127" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
              الممارسة الفنية
            </text>
          </g>

          {/* Center Pupil: ICB4 */}
          <g onClick={() => handleSelect(3)} className="cursor-pointer">
            <circle
              cx="260"
              cy="128"
              r="38"
              fill={selected === 3 ? '#F59E0B' : '#27272A'}
              stroke="#F59E0B"
              strokeWidth="2.4"
            />
            <text
              x="260"
              y="125"
              textAnchor="middle"
              fill={selected === 3 ? '#18181B' : '#F59E0B'}
              fontSize="12"
              fontWeight="800"
              fontFamily="IBM Plex Mono, monospace"
            >
              ICB 4.0
            </text>
            <text
              x="260"
              y="141"
              textAnchor="middle"
              fill={selected === 3 ? '#18181B' : '#FFFFFF'}
              fontSize="9.5"
              fontWeight="700"
            >
              كفاءة المدير
            </text>
          </g>
        </svg>
      </div>

      <div className="rounded-lg bg-[#18181B] border border-[#3F3F46] p-3 shrink-0">
        <div className="text-xs font-black mb-1" style={{ color: active.color }}>
          <BidiText text={active.title} />
        </div>
        <p className="text-xs text-[#F4F4F5] leading-relaxed">
          <BidiText text={active.desc} />
        </p>
      </div>
    </div>
  );
};

/**
 * 5. Animated SVG: Scrum Sprint Cycle (Slide 16)
 */
export const ScrumSprintLoopSvg: React.FC<SyncedVisualProps> = ({
  activeStepIndex = 0,
  onSelectStep,
}) => {
  const [selected, setSelected] = useState<number>(0);

  useEffect(() => {
    setSelected(activeStepIndex % 4);
  }, [activeStepIndex]);

  const handleSelect = (idx: number) => {
    setSelected(idx);
    onSelectStep?.(idx);
  };

  const nodes = [
    {
      title: 'Product Backlog ومالك المنتج (Product Owner)',
      badge: 'ترتيب الأولويات',
      desc: 'قائمة حية مرتبة حسب القيمة التجارية يديرها مالك المنتج لتوجيه كل سباق نحو الأثر الأعلى.',
      color: '#38BDF8',
    },
    {
      title: 'تيسير السباق وإزالة العوائق (Scrum Master)',
      badge: 'Daily Scrum · 15m',
      desc: 'يحمي الفريق ويضمن شفافية الاجتماع اليومي وتطبيق مبادئ Scrum بكفاءة عالية.',
      color: '#10B981',
    },
    {
      title: 'سباق التطوير وبناء الزيادة (Sprint 2 Weeks)',
      badge: 'Increment جاهز',
      desc: 'فريق المطورين يحول عناصر Sprint Backlog إلى نسخة منتج مختبرة وقابلة للإطلاق الفوري.',
      color: '#A855F7',
    },
    {
      title: 'المراجعة والاسترجاع (Review & Retrospective)',
      badge: 'فحص وتكييف',
      desc: 'عرض المنجز لأصحاب المصلحة في Review، وتحسين طريقة عمل الفريق للسباق القادم في Retrospective.',
      color: '#F59E0B',
    },
  ];

  const active = nodes[selected] || nodes[0];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-bold text-[#FFFFFF]">
          دورة إطار Scrum التفاعلية (Sprint Loop)
        </span>
        <span
          className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border shrink-0"
          style={{ color: active.color, borderColor: active.color }}
        >
          {active.badge}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 520 226" className="w-full h-auto max-h-[220px] select-none" role="img" aria-label="دورة Scrum">
          {/* Product Backlog (Right) */}
          <g onClick={() => handleSelect(0)} className="cursor-pointer">
            <rect
              x="386"
              y="48"
              width="120"
              height="124"
              rx="12"
              fill={selected === 0 ? '#18181B' : '#27272A'}
              stroke={selected === 0 ? '#38BDF8' : '#3F3F46'}
              strokeWidth={selected === 0 ? '2.4' : '1.4'}
            />
            <text x="446" y="72" textAnchor="middle" fill="#38BDF8" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              BACKLOG
            </text>
            <text x="446" y="90" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
              Product Owner
            </text>
            <rect x="402" y="102" width="88" height="14" rx="4" fill="#38BDF8" fillOpacity="0.25" />
            <rect x="402" y="122" width="88" height="14" rx="4" fill="#38BDF8" fillOpacity="0.18" />
            <rect x="402" y="142" width="88" height="14" rx="4" fill="#38BDF8" fillOpacity="0.12" />
          </g>

          {/* Flow Arrow into Sprint */}
          <line x1="384" y1="112" x2="342" y2="112" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="4 3" />

          {/* Main Sprint Circle (Center) */}
          <g onClick={() => handleSelect(2)} className="cursor-pointer">
            <circle
              cx="256"
              cy="118"
              r="76"
              fill="#18181B"
              stroke={selected === 2 ? '#A855F7' : '#52525B'}
              strokeWidth={selected === 2 ? '3' : '2'}
              strokeDasharray="10 5"
            />
            <circle r="5" fill="#A855F7">
              <animateMotion
                dur="3.6s"
                repeatCount="indefinite"
                path="M 332 118 A 76 76 0 1 1 331.9 117"
              />
            </circle>
            <text x="256" y="108" textAnchor="middle" fill="#A855F7" fontSize="13" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              SPRINT
            </text>
            <text x="256" y="127" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              1 – 4 أسابيع
            </text>
            <text x="256" y="145" textAnchor="middle" fill="#D4D4D8" fontSize="9.5">
              فريق المطورين
            </text>
          </g>

          {/* Daily Scrum Orbit (Top) */}
          <g onClick={() => handleSelect(1)} className="cursor-pointer">
            <circle
              cx="256"
              cy="32"
              r="24"
              fill={selected === 1 ? '#10B981' : '#27272A'}
              stroke="#10B981"
              strokeWidth="2"
            />
            <text
              x="256"
              y="30"
              textAnchor="middle"
              fill={selected === 1 ? '#18181B' : '#10B981'}
              fontSize="8.5"
              fontWeight="800"
              fontFamily="IBM Plex Mono, monospace"
            >
              24h
            </text>
            <text
              x="256"
              y="42"
              textAnchor="middle"
              fill={selected === 1 ? '#18181B' : '#FFFFFF'}
              fontSize="8.5"
              fontWeight="700"
            >
              يومي
            </text>
          </g>

          {/* Flow Arrow out to Increment */}
          <line x1="178" y1="112" x2="136" y2="112" stroke="#F59E0B" strokeWidth="2.2" strokeDasharray="4 3" />

          {/* Increment + Review/Retro (Left) */}
          <g onClick={() => handleSelect(3)} className="cursor-pointer">
            <rect
              x="14"
              y="48"
              width="120"
              height="124"
              rx="12"
              fill={selected === 3 ? '#18181B' : '#27272A'}
              stroke={selected === 3 ? '#F59E0B' : '#3F3F46'}
              strokeWidth={selected === 3 ? '2.4' : '1.4'}
            />
            <text x="74" y="74" textAnchor="middle" fill="#F59E0B" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              INCREMENT
            </text>
            <text x="74" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
              نسخة قابلة للإطلاق
            </text>
            <rect x="24" y="110" width="100" height="22" rx="6" fill="#27272A" stroke="#3F3F46" />
            <text x="74" y="124" textAnchor="middle" fill="#F4F4F5" fontSize="9.5">
              Sprint Review
            </text>
            <rect x="24" y="138" width="100" height="22" rx="6" fill="#27272A" stroke="#3F3F46" />
            <text x="74" y="152" textAnchor="middle" fill="#F4F4F5" fontSize="9.5">
              Retrospective
            </text>
          </g>
        </svg>
      </div>

      <div className="rounded-lg bg-[#18181B] border border-[#3F3F46] p-3 shrink-0">
        <div className="text-xs font-black mb-1" style={{ color: active.color }}>
          <BidiText text={active.title} />
        </div>
        <p className="text-xs text-[#F4F4F5] leading-relaxed">
          <BidiText text={active.desc} />
        </p>
      </div>
    </div>
  );
};

/**
 * 6. Animated SVG: Hybrid Case Study Architecture (Slide 20)
 */
export const HybridCasePipelineSvg: React.FC<SyncedVisualProps> = ({
  activeStepIndex = 0,
  onSelectStep,
}) => {
  const [selected, setSelected] = useState<number>(0);

  useEffect(() => {
    setSelected(activeStepIndex % 4);
  }, [activeStepIndex]);

  const handleSelect = (idx: number) => {
    setSelected(idx);
    onSelectStep?.(idx);
  };

  const info = [
    {
      title: '1. ترتيب الأولويات بيد Product Owner',
      badge: 'MVP أولاً',
      desc: 'تم تصفية 64 مطلباً عشوائياً وإعادة ترتيبها في Product Backlog حسب أعلى قيمة للمستخدم.',
      color: '#38BDF8',
    },
    {
      title: '2. سباقات قصيرة لمدة أسبوعين (Sprints)',
      badge: 'تسليم متكرر',
      desc: 'كل أسبوعين تُسلّم وحدة عاملة ومختبرة (التسجيل، الدفع، لوحة الدورات، التقارير).',
      color: '#10B981',
    },
    {
      title: '3. مظلة الحوكمة ISO 21502 + PMBOK 7',
      badge: 'رقابة بدون بيروقراطية',
      desc: 'يراقب مجلس المشروع الميزانية والمخاطر عبر بوابات المراحل دون التدخل اليومي في الفريق.',
      color: '#A855F7',
    },
    {
      title: '4. التحسين المستمر وجودة الإطلاق',
      badge: 'Retrospective + DoD',
      desc: 'ارتفعت سرعة الإنجاز 38% وانخفضت الأعطال الحرجة بعد اعتماد تعريف التمام والاختبار الآلي.',
      color: '#F59E0B',
    },
  ];

  const active = info[selected] || info[0];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2 shrink-0 gap-2">
        <span className="text-xs sm:text-sm font-bold text-[#FFFFFF]">
          معمارية الحل الهجين في المنصة الرقمية
        </span>
        <span
          className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border shrink-0"
          style={{ color: active.color, borderColor: active.color }}
        >
          {active.badge}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 520 226" className="w-full h-auto max-h-[220px] select-none" role="img" aria-label="معمارية الحل الهجين">
          {/* Top Governance Layer: ISO 21502 + PMBOK */}
          <g onClick={() => handleSelect(2)} className="cursor-pointer">
            <rect
              x="20"
              y="14"
              width="480"
              height="60"
              rx="12"
              fill={selected === 2 ? '#18181B' : '#27272A'}
              stroke={selected === 2 ? '#A855F7' : '#52525B'}
              strokeWidth={selected === 2 ? '2.4' : '1.5'}
            />
            <text x="260" y="37" textAnchor="middle" fill="#A855F7" fontSize="11.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
              GOVERNANCE LAYER: ISO 21502 + PMBOK 7
            </text>
            <text x="260" y="57" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
              الراعي التنفيذي · الميزانية والمخاطر · بوابات القرار · مؤشرات CPI / SPI
            </text>
          </g>

          {/* Connector Pulses */}
          <line x1="260" y1="74" x2="260" y2="104" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="4 3" />
          <circle r="4" fill="#38BDF8">
            <animateMotion dur="1.6s" repeatCount="indefinite" path="M 260 74 L 260 104" />
          </circle>

          {/* Bottom Execution Engine: Scrum Sprints */}
          <rect x="20" y="106" width="480" height="106" rx="14" fill="#18181B" stroke="#3F3F46" strokeWidth="1.6" />
          <text x="260" y="126" textAnchor="middle" fill="#10B981" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            AGILE EXECUTION ENGINE: SCRUM 2-WEEK SPRINTS
          </text>

          {/* Node 1: Backlog */}
          <g onClick={() => handleSelect(0)} className="cursor-pointer">
            <rect
              x="356"
              y="138"
              width="130"
              height="60"
              rx="10"
              fill={selected === 0 ? '#27272A' : '#18181B'}
              stroke={selected === 0 ? '#38BDF8' : '#3F3F46'}
              strokeWidth={selected === 0 ? '2.2' : '1.4'}
            />
            <text x="421" y="162" textAnchor="middle" fill="#38BDF8" fontSize="10.5" fontWeight="800">
              Product Backlog
            </text>
            <text x="421" y="182" textAnchor="middle" fill="#F4F4F5" fontSize="9.5">
              أولويات القيمة (PO)
            </text>
          </g>

          {/* Node 2: Sprints */}
          <g onClick={() => handleSelect(1)} className="cursor-pointer">
            <rect
              x="194"
              y="138"
              width="132"
              height="60"
              rx="10"
              fill={selected === 1 ? '#27272A' : '#18181B'}
              stroke={selected === 1 ? '#10B981' : '#3F3F46'}
              strokeWidth={selected === 1 ? '2.2' : '1.4'}
            />
            <text x="260" y="162" textAnchor="middle" fill="#10B981" fontSize="10.5" fontWeight="800">
              Sprints 1 → 4
            </text>
            <text x="260" y="182" textAnchor="middle" fill="#F4F4F5" fontSize="9.5">
              تطوير + اختبار يومي
            </text>
          </g>

          {/* Node 3: Release & Retro */}
          <g onClick={() => handleSelect(3)} className="cursor-pointer">
            <rect
              x="34"
              y="138"
              width="130"
              height="60"
              rx="10"
              fill={selected === 3 ? '#27272A' : '#18181B'}
              stroke={selected === 3 ? '#F59E0B' : '#3F3F46'}
              strokeWidth={selected === 3 ? '2.2' : '1.4'}
            />
            <text x="99" y="162" textAnchor="middle" fill="#F59E0B" fontSize="10.5" fontWeight="800">
              MVP & Releases
            </text>
            <text x="99" y="182" textAnchor="middle" fill="#F4F4F5" fontSize="9.5">
              إطلاق + Retrospective
            </text>
          </g>

          {/* Horizontal Arrows */}
          <line x1="354" y1="168" x2="328" y2="168" stroke="#10B981" strokeWidth="2" />
          <line x1="192" y1="168" x2="166" y2="168" stroke="#F59E0B" strokeWidth="2" />
        </svg>
      </div>

      <div className="rounded-lg bg-[#18181B] border border-[#3F3F46] p-3 shrink-0">
        <div className="text-xs font-black mb-1" style={{ color: active.color }}>
          <BidiText text={active.title} />
        </div>
        <p className="text-xs text-[#F4F4F5] leading-relaxed">
          <BidiText text={active.desc} />
        </p>
      </div>
    </div>
  );
};

const SECTION_THEMES: Record<
  number,
  { accent: string; label: string; badge: string }
> = {
  1: { accent: '#38BDF8', label: 'المدخل الإشكالي وأهمية المعايير', badge: 'المقدمة' },
  2: { accent: '#10B981', label: 'التأصيل المفاهيمي لإدارة المشاريع', badge: 'المبحث الأول' },
  3: { accent: '#A855F7', label: 'المرجعيات والمنهجيات العالمية', badge: 'المبحث الثاني' },
  4: { accent: '#F59E0B', label: 'مواصفات ISO والأطر المرنة', badge: 'المبحث الثالث' },
  5: { accent: '#38BDF8', label: 'تقييم الدمج المعياري في مشروع رقمي', badge: 'دراسة الحالة' },
  6: { accent: '#10B981', label: 'النتائج والتوصيات والمراجع المعتمدة', badge: 'الخاتمة' },
};

/**
 * 7. Resilient Conceptual & Analytical Panel (Default Left Panel)
 */
export const ResilientIllustratedCard: React.FC<{
  slide: SlideData;
  activeStepIndex?: number;
}> = ({ slide, activeStepIndex = 0 }) => {
  const theme = SECTION_THEMES[slide.sectionNumber] || SECTION_THEMES[1];
  const secondaryDetails: string[] = [];

  if (slide.cards) {
    slide.cards.forEach((c) => {
      if (c.points.length > 1) {
        c.points.slice(1).forEach((pt) => secondaryDetails.push(pt));
      }
    });
  }

  const activeCard = slide.cards?.[activeStepIndex];

  return (
    <div
      dir="rtl"
      className="w-full max-w-full h-full rounded-xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 overflow-hidden flex flex-col justify-between gap-3 shadow-md"
    >
      {/* Header */}
      <div className="border-b border-[#3F3F46] pb-2 flex items-center justify-between gap-2 shrink-0 min-w-0">
        <span className="text-xs sm:text-sm font-bold text-[#FFFFFF] break-words sm:truncate min-w-0 flex-1">
          <BidiText
            text={slide.practicalExample ? slide.practicalExample.title : theme.label}
          />
        </span>
        <span
          className="px-2.5 py-0.5 rounded bg-[#18181B] border text-[11px] font-bold shrink-0"
          style={{ color: theme.accent, borderColor: `${theme.accent}66` }}
        >
          {slide.practicalExample ? 'إسقاط تطبيقي' : theme.badge}
        </span>
      </div>

      {/* Conceptual Banner */}
      <div className="relative rounded-xl bg-[#18181B] border border-[#3F3F46] p-3.5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 bg-[#27272A]"
            style={{ borderColor: `${theme.accent}66`, color: theme.accent }}
          >
            {slide.sectionNumber === 5 ? (
              <Sparkles className="w-5 h-5" />
            ) : slide.sectionNumber === 4 ? (
              <TrendingUp className="w-5 h-5" />
            ) : slide.sectionNumber === 3 ? (
              <Target className="w-5 h-5" />
            ) : slide.sectionNumber === 6 ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <Layers className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold" style={{ color: theme.accent }}>
              {slide.subSectionTitle || slide.sectionTitle}
            </div>
            <div className="text-xs sm:text-sm font-black text-[#FFFFFF] leading-snug line-clamp-2">
              <BidiText text={activeCard ? activeCard.title : slide.title} />
            </div>
          </div>
        </div>
        <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] shrink-0">
          {slide.presenterStudent}
        </span>
      </div>

      {/* Analytical Context / Practical Example */}
      <div className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 overflow-y-auto">
        {slide.practicalExample ? (
          <div className="rounded-lg bg-[#18181B] border border-[#3F3F46] p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <p className="text-xs sm:text-[13px] text-[#FFFFFF] font-semibold leading-relaxed">
                <BidiText text={slide.practicalExample.scenario} />
              </p>
              <div className="space-y-1.5">
                {slide.practicalExample.stepsOrMetrics.map((step, sIdx) => (
                  <div
                    key={sIdx}
                    className="rounded bg-[#27272A] border border-[#3F3F46] px-2.5 py-2 text-xs text-[#F4F4F5] leading-relaxed"
                  >
                    <BidiText text={step} />
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded bg-[#27272A] border border-[#10B981]/50 px-3 py-2 text-xs">
              <span className="font-bold text-[#10B981] ml-1">الخلاصة التطبيقية:</span>
              <span className="text-[#FFFFFF]">
                <BidiText text={slide.practicalExample.outcome} />
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-[#18181B] border border-[#3F3F46] p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
            {slide.leadParagraph && (
              <p className="text-xs sm:text-[13px] text-[#F4F4F5] leading-relaxed">
                <BidiText text={slide.leadParagraph} />
              </p>
            )}
            {activeCard && activeCard.points[1] ? (
              <div className="rounded bg-[#27272A] border border-[#3F3F46] px-3 py-2.5 text-xs text-[#FFFFFF] leading-relaxed">
                <span className="font-bold block mb-1" style={{ color: theme.accent }}>
                  تفصيل العنصر المحدد:
                </span>
                <BidiText text={activeCard.points[1]} />
              </div>
            ) : (
              secondaryDetails.length > 0 && (
                <div className="space-y-1.5">
                  {secondaryDetails.slice(0, 2).map((detail, dIdx) => (
                    <div
                      key={dIdx}
                      className="rounded bg-[#27272A] border border-[#3F3F46] px-2.5 py-2 text-xs text-[#F4F4F5] leading-relaxed"
                    >
                      <BidiText text={detail} />
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};
