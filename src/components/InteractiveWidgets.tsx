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
 * SLIDE 4: Chapter 1 Req 2 — 100% OPEN Comparison Table (Standard vs Framework vs Methodology)
 * Zero hidden accordions or clickable tabs — immediately readable at first glance!
 */
export const OpenStandardVsMethodologyTable: React.FC = () => {
  const rows = [
    {
      criterion: 'السؤال الجوهري',
      standard: 'ماذا يجب تحقيقه؟',
      framework: 'ما القواعد والأدوار؟',
      methodology: 'كيف ننفذ خطوة بخطوة؟',
      highlight: true,
    },
    {
      criterion: 'مستوى المرونة',
      standard: 'عام وشامل لكل القطاعات',
      framework: 'مرن جداً (قابل للتخصيص)',
      methodology: 'مفصّل ومضبوط ببوابات',
    },
    {
      criterion: 'طبيعة الالتزام',
      standard: 'إرشادي بتوافق دولي',
      framework: 'تكيّفي حسب الفريق',
      methodology: 'ملزم داخل المؤسسة',
    },
    {
      criterion: 'المثال الأبرز',
      standard: 'ISO 21502 · معيار PMI',
      framework: 'Scrum · PMBOK 7',
      methodology: 'PRINCE2 · Waterfall',
    },
  ];

  return (
    <div
      dir="rtl"
      className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <Table2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
            جدول مقارنة مفتوح: المعيار القياسي مقابل المنهجية
          </span>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8]">
          مقارنة فورية
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center gap-1.5 min-w-0">
        <div className="sm:hidden flex items-center justify-end text-[10px] font-bold text-[#38BDF8]">
          <span>اسحب الجدول أفقياً لعرض جميع الأعمدة ⇆</span>
        </div>
        <div className="mobile-scroll-edge-hint">
          <div className="mobile-scroll-box">
            <table className="w-full min-w-[440px] sm:min-w-0 text-right border-collapse rounded-xl overflow-hidden bg-[#18181B] border border-[#3F3F46] text-[10.5px] sm:text-xs">
              <thead>
                <tr className="bg-[#202024] border-b border-[#3F3F46]">
                  <th className="p-1.5 sm:p-2.5 font-black text-[#A1A1AA]">المعيار</th>
                  <th className="p-1.5 sm:p-2.5 font-black text-[#38BDF8]">المعيار (Standard)</th>
                  <th className="p-1.5 sm:p-2.5 font-black text-[#10B981]">الإطار (Framework)</th>
                  <th className="p-1.5 sm:p-2.5 font-black text-[#A855F7]">المنهجية (Methodology)</th>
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
                    <td className="p-1.5 sm:p-2.5 font-black text-[#FFFFFF] whitespace-nowrap">{r.criterion}</td>
                    <td className="p-1.5 sm:p-2.5 text-[#E0F2FE] font-semibold leading-snug">
                      <BidiText text={r.standard} />
                    </td>
                    <td className="p-1.5 sm:p-2.5 text-[#D1FAE5] font-semibold leading-snug">
                      <BidiText text={r.framework} />
                    </td>
                    <td className="p-1.5 sm:p-2.5 text-[#F3E8FF] font-semibold leading-snug">
                      <BidiText text={r.methodology} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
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
 * SLIDE 12: Siemens Case Study (4/4) — Open Before vs After Measurement Board + Battle CTA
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
      className="w-full h-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-lg slide-visual-reveal"
    >
      <div className="flex items-center justify-between border-b border-[#3F3F46] pb-2.5 shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#10B981] shrink-0" />
          <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
            لوحة القياس في Siemens (قبل التطبيق vs بعد التطبيق)
          </span>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#18181B] border border-[#10B981]/40 text-[#10B981]">
          PM@Siemens
        </span>
      </div>

      {/* Open Before vs After Table */}
      <div className="flex-1 flex flex-col justify-center gap-1.5 min-w-0">
        <div className="sm:hidden flex items-center justify-end text-[10px] font-bold text-[#10B981]">
          <span>اسحب الجدول أفقياً لعرض المقارنة كاملة ⇆</span>
        </div>
        <div className="mobile-scroll-edge-hint">
          <div className="mobile-scroll-box">
            <table className="w-full min-w-[440px] sm:min-w-0 text-right border-collapse rounded-xl overflow-hidden bg-[#18181B] border border-[#3F3F46] text-[10.5px] sm:text-xs">
              <thead>
                <tr className="bg-[#202024] border-b border-[#3F3F46]">
                  <th className="p-1.5 sm:p-2 font-black text-[#FFFFFF]">محور القياس</th>
                  <th className="p-1.5 sm:p-2 font-black text-[#EF4444]">
                    <span className="inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      قبل التطبيق
                    </span>
                  </th>
                  <th className="p-1.5 sm:p-2 font-black text-[#10B981]">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      بعد PM@Siemens
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={idx} className="border-b border-[#27272A] last:border-0">
                    <td className="p-1.5 sm:p-2 font-black text-[#FFFFFF]">
                      <div>{r.axis}</div>
                      <span
                        dir="ltr"
                        className="inline-block mt-0.5 text-[9.5px] sm:text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#27272A]"
                        style={{ color: r.color }}
                      >
                        {r.standard}
                      </span>
                    </td>
                    <td className="p-1.5 sm:p-2 text-[#FCA5A5] leading-snug">
                      <BidiText text={r.before} />
                    </td>
                    <td className="p-1.5 sm:p-2 text-[#D1FAE5] font-semibold leading-snug">
                      <BidiText text={r.after} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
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
