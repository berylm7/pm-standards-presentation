import React from 'react';
import {
  Table2,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Swords,
  ChevronLeft,
} from 'lucide-react';
import { BidiText } from './BidiText';

/**
 * SLIDE 4: Chapter 1 Req 2 — 100% OPEN Comparison (Standard vs Framework vs Methodology)
 * Desktop (>=768px): 4-column horizontal table
 * Mobile (<768px): Responsive Stacked Comparison Cards (Zero horizontal scroll, zero text squish)
 */
export const OpenStandardVsMethodologyTable: React.FC = () => {
  const rows = [
    {
      criterion: 'السؤال الجوهري',
      standard: 'ماذا يجب تحقيقه من مبادئ وحوكمة؟',
      framework: 'ما القواعد والأدوار والإيقاع العام؟',
      methodology: 'كيف ننفّذ العمل خطوة بخطوة؟',
      highlight: true,
    },
    {
      criterion: 'مستوى التفصيل',
      standard: 'مرتفع المستوى وشامل للقطاعات',
      framework: 'متوسط — يحدد الهيكل ويترك الأدوات للفريق',
      methodology: 'تفصيلي جداً — إجراءات وقوالب وبوابات',
    },
    {
      criterion: 'درجة المرونة',
      standard: 'مرونة تأويلية وتطبيقية عالية',
      framework: 'مرن جداً وسريع التكيّف مع التغيير',
      methodology: 'مضبوطة ومقيدة بمراحل وبوابات قرار',
    },
    {
      criterion: 'الإلزامية',
      standard: 'إرشادي بتوافق دولي (غير إلزامي قانوناً)',
      framework: 'تكيّفي يُلتزم بقواعده الأساسية فقط',
      methodology: 'ملزم داخلياً عند اعتماده في المؤسسة',
    },
    {
      criterion: 'مثال عملي',
      standard: 'ISO 21502 · معيار PMI لإدارة المشاريع',
      framework: 'Scrum · PMBOK 7 · Kanban',
      methodology: 'PRINCE2 · المنهجية الشلالية (Waterfall)',
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
    >
      <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Table2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF] break-words">
            مقارنة مفتوحة: المعيار القياسي مقابل المنهجية
          </span>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8] shrink-0">
          مقارنة فورية
        </span>
      </div>

      {/* MOBILE (<768px): Responsive Stacked Comparison Cards — Zero Horizontal Scroll */}
      <div className="flex flex-col gap-2.5 md:hidden w-full max-w-full">
        {rows.map((r, idx) => (
          <div
            key={idx}
            className={`rounded-xl bg-[#18181B] border p-3 flex flex-col gap-2 ${
              r.highlight ? 'border-[#38BDF8]/60' : 'border-[#3F3F46]'
            }`}
          >
            <div className="text-xs font-black text-[#FFFFFF] border-b border-[#27272A] pb-1.5">
              {r.criterion}
            </div>
            <div className="flex flex-col gap-1.5 text-[12.5px] leading-snug">
              <div className="flex items-start justify-between gap-2 bg-[#202024] rounded-lg px-2.5 py-1.5">
                <span className="font-black text-[#38BDF8] shrink-0">المعيار (Standard):</span>
                <span className="text-[#E0F2FE] font-semibold text-left break-words">
                  <BidiText text={r.standard} />
                </span>
              </div>
              <div className="flex items-start justify-between gap-2 bg-[#202024] rounded-lg px-2.5 py-1.5">
                <span className="font-black text-[#10B981] shrink-0">الإطار (Framework):</span>
                <span className="text-[#D1FAE5] font-semibold text-left break-words">
                  <BidiText text={r.framework} />
                </span>
              </div>
              <div className="flex items-start justify-between gap-2 bg-[#202024] rounded-lg px-2.5 py-1.5">
                <span className="font-black text-[#A855F7] shrink-0">المنهجية (Methodology):</span>
                <span className="text-[#F3E8FF] font-semibold text-left break-words">
                  <BidiText text={r.methodology} />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP (>=768px): Classic 4-Column Comparison Table */}
      <div className="hidden md:flex flex-1 items-center w-full max-w-full">
        <table className="w-full table-fixed text-right border-collapse rounded-xl overflow-hidden bg-[#18181B] border border-[#3F3F46] text-xs">
          <thead>
            <tr className="bg-[#202024] border-b border-[#3F3F46]">
              <th className="w-[18%] p-2.5 font-black text-[#A1A1AA]">المعيار</th>
              <th className="w-[27%] p-2.5 font-black text-[#38BDF8]">المعيار (Standard)</th>
              <th className="w-[27%] p-2.5 font-black text-[#10B981]">الإطار (Framework)</th>
              <th className="w-[28%] p-2.5 font-black text-[#A855F7]">المنهجية (Methodology)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr
                key={idx}
                className={`border-b border-[#27272A] last:border-0 ${
                  r.highlight ? 'bg-[#27272A]/60' : ''
                }`}
              >
                <td className="p-2.5 font-black text-[#FFFFFF] whitespace-normal break-words">{r.criterion}</td>
                <td className="p-2.5 text-[#E0F2FE] font-semibold leading-snug whitespace-normal break-words">
                  <BidiText text={r.standard} />
                </td>
                <td className="p-2.5 text-[#D1FAE5] font-semibold leading-snug whitespace-normal break-words">
                  <BidiText text={r.framework} />
                </td>
                <td className="p-2.5 text-[#F3E8FF] font-semibold leading-snug whitespace-normal break-words">
                  <BidiText text={r.methodology} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl bg-[#18181B] border border-[#10B981]/40 px-3 py-2 text-xs text-[#F4F4F5] shrink-0">
        <span className="font-black text-[#10B981]">القاعدة الذهبية: </span>
        المؤسسات الناضجة تسترشد بـ <strong className="text-[#38BDF8]">المعيار</strong> وتختار{' '}
        <strong className="text-[#10B981]">الإطار</strong> أو <strong className="text-[#A855F7]">المنهجية</strong> الأنسب لتنفيذه.
      </div>
    </div>
  );
};

/**
 * SLIDE 15: Siemens Case Study (4/4) — Open Before vs After Measurement Board + Battle CTA
 * Uses `w-full table-fixed` with clean text wrapping (`whitespace-normal break-words`, 12px) on all widths — zero horizontal scroll!
 */
export const SiemensImpactBoard: React.FC<{ onGoToBattle?: () => void }> = ({ onGoToBattle }) => {
  const rows = [
    {
      axis: 'لغة الإدارة والتقارير',
      before: 'تشتت الأساليب بين الفروع (+190 دولة)',
      after: 'لغة وتقارير موحدة عبر PM@Siemens',
      standard: 'ISO 21502',
      color: '#38BDF8',
    },
    {
      axis: 'التكاليف والجدول الزمني',
      before: 'اكتشاف متأخر للانحرافات وتجاوز الميزانية',
      after: 'ضبط مبكر عبر Quality Gates وBusiness Case',
      standard: 'PRINCE2 + PMBOK',
      color: '#A855F7',
    },
    {
      axis: 'جاهزية مديري المشاريع',
      before: 'تعيين غير موحد دون مقياس تعقيد موحد',
      after: 'تصنيف وتأهيل المديرين تقنياً وسلوكياً وسياقياً',
      standard: 'IPMA ICB',
      color: '#10B981',
    },
    {
      axis: 'سرعة الإطلاق الرقمي',
      before: 'بطء الاستجابة لتغير متطلبات العملاء',
      after: 'إطلاقات برمجية متسارعة في Digital Industries',
      standard: 'Scrum المرن',
      color: '#F59E0B',
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full max-w-full h-auto lg:h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
    >
      <div className="flex flex-wrap items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <TrendingUp className="w-4 h-4 text-[#10B981] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF] break-words">
            لوحة القياس في Siemens (قبل التطبيق vs بعد التطبيق)
          </span>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981] shrink-0">
          PM@Siemens
        </span>
      </div>

      {/* 3-Column Fluid Table (`w-full table-fixed` + clean wrapping, zero horizontal overflow) */}
      <div className="flex-1 flex items-center w-full max-w-full">
        <table className="w-full table-fixed text-right border-collapse rounded-xl overflow-hidden bg-[#18181B] border border-[#3F3F46] text-[12px] leading-snug">
          <thead>
            <tr className="bg-[#202024] border-b border-[#3F3F46]">
              <th className="w-[30%] p-2 font-black text-[#FFFFFF] whitespace-normal break-words">
                محور القياس
              </th>
              <th className="w-[35%] p-2 font-black text-[#EF4444] whitespace-normal break-words">
                <span className="inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>قبل التطبيق</span>
                </span>
              </th>
              <th className="w-[35%] p-2 font-black text-[#10B981] whitespace-normal break-words">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>بعد PM@Siemens</span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx} className="border-b border-[#27272A] last:border-0 align-top">
                <td className="p-2 font-black text-[#FFFFFF] whitespace-normal break-words">
                  <div>{r.axis}</div>
                  <span
                    dir="ltr"
                    className="inline-block mt-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#27272A] max-w-full break-words"
                    style={{ color: r.color }}
                  >
                    {r.standard}
                  </span>
                </td>
                <td className="p-2 text-[#FCA5A5] whitespace-normal break-words">
                  <BidiText text={r.before} />
                </td>
                <td className="p-2 text-[#D1FAE5] font-semibold whitespace-normal break-words">
                  <BidiText text={r.after} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Direct Prominent CTA to Interactive Battle of Standards Game */}
      {onGoToBattle && (
        <button
          type="button"
          onClick={onGoToBattle}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-l from-[#10B981] to-[#38BDF8] hover:brightness-110 active:scale-[0.99] text-[#18181B] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer shrink-0 min-h-[44px]"
        >
          <Swords className="w-4 h-4 shrink-0" />
          <span>الانتقال إلى معركة المعايير</span>
          <ChevronLeft className="w-4 h-4 shrink-0" />
        </button>
      )}
    </div>
  );
};
