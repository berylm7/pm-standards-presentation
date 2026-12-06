import React, { useState } from 'react';
import { SlideData } from '../types/slides';
import { BidiText } from './BidiText';
import {
  deriveSpeakerNotes,
  formatAcademicBreadcrumb,
  getSlideVisualWidgetType,
  SIX_STUDENT_ASSIGNMENTS,
} from '../utils/presentationHelpers';
import {
  X,
  Mic,
  BookOpen,
  Sparkles,
  Grid,
  Search,
  CheckCircle2,
  Layers,
  User,
} from 'lucide-react';

interface SpeakerNotesDrawerProps {
  slide: SlideData;
  isOpen: boolean;
  onClose: () => void;
}

export const SpeakerNotesDrawer: React.FC<SpeakerNotesDrawerProps> = ({
  slide,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const notes = deriveSpeakerNotes(slide);
  const breadcrumb = formatAcademicBreadcrumb(slide);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div
        className="w-full max-w-xl bg-[#18181B] border-r border-[#3F3F46] h-full flex flex-col justify-between p-5 sm:p-6 text-right shadow-2xl overflow-y-auto"
        dir="rtl"
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#3F3F46] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#27272A] border border-[#3F3F46] flex items-center justify-center text-[#38BDF8]">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#FFFFFF]">
                  دليل الإلقاء والمناقشة الأكاديمية (Speaker Notes)
                </h2>
                <p className="text-xs text-[#F4F4F5]">
                  الشريحة {slide.id} ({slide.presenterStudent}) — <BidiText text={breadcrumb} />
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] text-[#F4F4F5] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              title="إغلاق (N)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 bg-[#27272A] border border-[#3F3F46] rounded-xl p-3.5">
            <div className="text-xs text-[#F4F4F5] mb-1">عنوان الشريحة الحالية:</div>
            <div className="text-sm sm:text-base font-black text-[#FFFFFF]">
              <BidiText text={slide.title} />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-black text-[#FFFFFF]">
              <Sparkles className="w-4 h-4 text-[#F59E0B]" />
              <span>الشرح الأكاديمي التفصيلي للإلقاء الشفهي:</span>
            </div>
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-xl p-4 text-sm text-[#F4F4F5] leading-relaxed space-y-2">
              <p>
                <BidiText text={notes.detailedExplanation} />
              </p>
            </div>
          </div>

          {notes.talkingPoints.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-black text-[#FFFFFF]">
                <Layers className="w-4 h-4 text-[#A855F7]" />
                <span>النقاط التفصيلية الكاملة للاستشهاد أثناء النقاش:</span>
              </div>
              <div className="space-y-2">
                {notes.talkingPoints.map((pt, i) => (
                  <div
                    key={i}
                    className="bg-[#27272A] border border-[#3F3F46] rounded-xl p-3 text-xs sm:text-sm text-[#F4F4F5] leading-relaxed"
                  >
                    <BidiText text={pt} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 bg-[#27272A] border border-[#3F3F46] rounded-xl p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-black text-[#FFFFFF]">
              <BookOpen className="w-4 h-4 text-[#10B981]" />
              <span>التوثيق الأكاديمي المعتمد:</span>
            </div>
            <p className="text-xs text-[#F4F4F5] leading-relaxed">
              <BidiText text={notes.academicCitation} />
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#3F3F46] flex items-center justify-between">
          <span className="text-xs text-[#F4F4F5]">
            اضغط مفتاح (N) في لوحة المفاتيح لإظهار أو إخفاء الملاحظات سريعاً
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[#18181B] text-xs font-black transition-colors cursor-pointer"
          >
            إغلاق الملاحظات
          </button>
        </div>
      </div>
    </div>
  );
};

interface SlideOverviewGridProps {
  slides: SlideData[];
  currentSlideIndex: number;
  onSelectSlide: (index: number) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const SlideOverviewGrid: React.FC<SlideOverviewGridProps> = ({
  slides,
  currentSlideIndex,
  onSelectSlide,
  isOpen,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPart, setSelectedPart] = useState<string>('all');

  if (!isOpen) return null;

  const sections = [
    { id: 'all', label: `كل الشرائح (${slides.length})` },
    { id: 'intro', label: 'المقدمة (1-2)' },
    { id: 'ch1', label: 'المبحث الأول (3-5)' },
    { id: 'ch2', label: 'المبحث الثاني (6-8)' },
    { id: 'ch3', label: 'المبحث الثالث (9-11)' },
    { id: 'case', label: 'دراسة حالة Siemens (12-15)' },
    { id: 'closing', label: 'الخاتمة والمراجع (16-17)' },
    { id: 'battle', label: '⚔️ معركة المعايير (18)' },
  ];

  const filteredSlides = slides.filter((s) => {
    const matchesQuery =
      !searchQuery.trim() ||
      s.title.includes(searchQuery) ||
      (s.subtitle && s.subtitle.includes(searchQuery)) ||
      s.sectionTitle.includes(searchQuery) ||
      s.presenterStudent.includes(searchQuery);

    if (!matchesQuery) return false;

    if (selectedPart === 'intro') return s.sectionNumber === 1;
    if (selectedPart === 'ch1') return s.sectionNumber === 2;
    if (selectedPart === 'ch2') return s.sectionNumber === 3;
    if (selectedPart === 'ch3') return s.sectionNumber === 4;
    if (selectedPart === 'case') return s.sectionNumber === 5;
    if (selectedPart === 'closing') return s.sectionNumber === 6;
    if (selectedPart === 'battle') return s.sectionNumber === 7 || s.layout === 'battle-game';
    return true;
  });

  const getWidgetLabel = (slide: SlideData) => {
    const type = getSlideVisualWidgetType(slide);
    switch (type) {
      case 'intro-flow':
        return 'مخطط سهمي: فوضى ◄ معايير ◄ نجاح';
      case 'project-triangle':
        return 'مثلث القيمة ولغة العمل العالمية';
      case 'open-standard-table':
        return 'جدول مقارنة مفتوح (Standard vs Methodology)';
      case 'standards-timeline':
        return 'خط زمني متحرك (1960s ◄ 2020) + 3 مؤشرات أثر';
      case 'pmbok-vs-prince2':
        return 'مقارنة مرئية (PMBOK 7 ⇄ PRINCE2)';
      case 'ipma-triad':
        return 'مخطط كفاءات IPMA الثلاثي';
      case 'methodology-selection':
        return 'جدول مقارنة تحليلي + مخطط قرار الاختيار';
      case 'iso-evolution':
        return 'تطور ISO 21500 ◄ ISO 21502';
      case 'scrum-cycle':
        return 'دورة Scrum التلقائية (Spotify/Microsoft)';
      case 'digital-ai-outlook':
        return 'مخطط تحول مزدوج (التحديات ◄ آفاق AI)';
      case 'siemens-challenge':
        return 'PM@Siemens: تشتت عالمي ◄ لغة موحدة';
      case 'siemens-triad':
        return 'هيكل PMBOK + PRINCE2 + IPMA في سيمنز';
      case 'siemens-hybrid':
        return 'الدمج الهجين (ISO 21502 + Scrum)';
      case 'siemens-impact':
        return 'لوحة قياس Siemens (قبل vs بعد)';
      case 'battle-game':
        return '⚔️ لعبة معركة المعايير (8 أسئلة + لوحة الترتيب)';
      case 'conclusion-recs':
        return '3 نتائج + 3 توصيات عملية';
      case 'references-summary':
        return 'المصادر المعتمدة والانتقال للعبة';
      default:
        return 'شريحة غلاف مفتوحة + توزيع 6 طلبة';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#18181B]/95 backdrop-blur-md flex flex-col p-4 sm:p-6 lg:p-8 overflow-hidden animate-fadeIn"
      dir="rtl"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#3F3F46] pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#27272A] border border-[#3F3F46] flex items-center justify-center text-[#38BDF8]">
            <Grid className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#FFFFFF]">
              الفهرس البصري السريع: المرجعيات والمعايير الدولية في إدارة المشاريع ({slides.length} شريحة)
            </h2>
            <p className="text-xs text-[#F4F4F5]">
              انتقل فوراً لأي مبحث أو مطلب أو دراسة حالة أو لعبة معركة المعايير
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#38BDF8] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالعنوان أو المعيار (PMBOK, ISO...)"
              className="w-full bg-[#27272A] border border-[#3F3F46] focus:border-[#38BDF8] rounded-xl pr-9 pl-3 py-2 text-xs sm:text-sm text-[#FFFFFF] placeholder-[#A1A1AA] outline-none"
            />
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-xl bg-[#27272A] hover:bg-[#3F3F46] text-[#F4F4F5] hover:text-[#FFFFFF] border border-[#3F3F46] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto py-3 shrink-0 no-scrollbar">
        {sections.map((sec) => (
          <button
            key={sec.id}
            onClick={() => setSelectedPart(sec.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedPart === sec.id
                ? 'bg-[#FFFFFF] text-[#18181B] shadow-md'
                : 'bg-[#27272A] text-[#F4F4F5] hover:bg-[#3F3F46] border border-[#3F3F46]'
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* Compact 6-Student Role Filter Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 pb-2.5 shrink-0">
        {SIX_STUDENT_ASSIGNMENTS.map((role) => {
          const isSelected = searchQuery.trim() === role.student;
          return (
            <button
              key={role.student}
              type="button"
              onClick={() => {
                setSelectedPart('all');
                setSearchQuery(isSelected ? '' : role.student);
              }}
              className={`text-right rounded-xl px-2.5 py-1.5 border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#FFFFFF]'
                  : 'bg-[#27272A]/70 border-[#3F3F46] hover:border-[#71717A] text-[#E4E4E7]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[10.5px] font-black text-[#38BDF8]">
                <span>{role.student}</span>
                <span className="font-mono text-[9.5px] text-[#A1A1AA]">{role.slidesRange}</span>
              </div>
              <div className="text-[10px] text-[#D4D4D8] truncate mt-0.5">{role.scope}</div>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 py-2 pr-1">
        {filteredSlides.map((s) => {
          const isCurrent = s.id - 1 === currentSlideIndex;
          return (
            <button
              key={s.id}
              onClick={() => {
                onSelectSlide(s.id - 1);
                onClose();
              }}
              className={`text-right p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 cursor-pointer group ${
                isCurrent
                  ? 'bg-[#27272A] border-[#38BDF8] shadow-lg'
                  : 'bg-[#27272A]/80 border-[#3F3F46] hover:border-[#71717A] hover:bg-[#27272A]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono text-xs font-black ${
                      isCurrent
                        ? 'bg-[#38BDF8] text-[#18181B]'
                        : 'bg-[#18181B] text-[#FFFFFF] border border-[#3F3F46]'
                    }`}
                  >
                    شريحة {s.id}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#38BDF8] bg-[#18181B] px-2 py-0.5 rounded border border-[#38BDF8]/40">
                    <User className="w-3 h-3" />
                    {s.presenterStudent}
                  </span>
                </div>

                <div className="text-[11px] font-semibold text-[#F4F4F5] line-clamp-1">
                  <BidiText text={formatAcademicBreadcrumb(s)} />
                </div>

                <h3 className="text-sm font-black text-[#FFFFFF] line-clamp-2 leading-snug">
                  <BidiText text={s.title} />
                </h3>
              </div>

              <div className="pt-2 border-t border-[#3F3F46] flex items-center justify-between text-[11px] text-[#F4F4F5]">
                <span className="text-[#10B981] font-bold">{getWidgetLabel(s)}</span>
                {isCurrent ? (
                  <span className="inline-flex items-center gap-1 text-[#38BDF8] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    الحالية
                  </span>
                ) : (
                  <span>انتقال</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
