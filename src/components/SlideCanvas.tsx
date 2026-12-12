import React from 'react';
import { SlideData } from '../types/slides';
import { BidiText } from './BidiText';
import {
  deriveConciseBullets,
  formatAcademicBreadcrumb,
  getSlideVisualWidgetType,
  SIX_STUDENT_ASSIGNMENTS,
} from '../utils/presentationHelpers';
import {
  OpenStandardVsMethodologyTable,
  SiemensImpactBoard,
} from './InteractiveWidgets';
import {
  IntroFlowDiagram,
  ProjectTriangleAndLanguageDiagram,
  StandardsHistoryTimelineDiagram,
  PmbokVsPrince2VisualCompare,
  IpmaCompetenceTriadDiagram,
  MethodologyComparisonAndDecisionDiagram,
  IsoEvolutionFlowDiagram,
  ScrumAutoCycleDiagram,
  ChallengesVsAiOutlookDiagram,
  SiemensChallengeFlowDiagram,
  SiemensTriadArchitectureDiagram,
  SiemensHybridDualDiagram,
  ConclusionRecommendationsPanel,
  ReferencesSummaryPanel,
  CleanVisualFallback,
} from './AnimatedSvgDiagrams';
const LazyBattleOfStandardsGame = React.lazy(() =>
  import('./BattleOfStandardsGame').then((m) => ({
    default: m.BattleOfStandardsGame,
  }))
);
import {
  Sparkles,
  BookOpen,
  Lightbulb,
  CheckCircle2,
  User,
  Users,
  Award,
} from 'lucide-react';

interface SlideCanvasProps {
  slide: SlideData;
  activeCardIndex?: number;
  onSelectCard?: (idx: number) => void;
  onExitBattle?: () => void;
  onOpenOverview?: () => void;
  onGoToBattle?: () => void;
}

const ACCENT_COLORS = ['#38BDF8', '#10B981', '#A855F7', '#F59E0B'] as const;
const STAGGER_CLASSES = [
  'slide-stagger-1',
  'slide-stagger-2',
  'slide-stagger-3',
  'slide-stagger-4',
] as const;

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slide,
  onExitBattle,
  onOpenOverview,
  onGoToBattle,
}) => {
  // Full-stage Immersive Game Slide (lazy-loaded so Slides 1–17 stay fast on mobile 4G!)
  if (slide.layout === 'battle-game') {
    return (
      <React.Suspense
        fallback={
          <div
            dir="rtl"
            className="w-full h-full min-h-[100dvh] bg-[#0B0F17] flex flex-col items-center justify-center gap-3 text-center px-4"
          >
            <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8]/30 border-t-[#38BDF8] animate-spin" />
            <p className="text-sm font-black text-white">جاري تجهيز ساحة معركة المعايير...</p>
            <p className="text-xs text-[#94A3B8]">تحميل الشخصيات ونظام التزامن اللحظي</p>
          </div>
        }
      >
        <LazyBattleOfStandardsGame
          onExitBattle={onExitBattle}
          onOpenOverview={onOpenOverview}
        />
      </React.Suspense>
    );
  }

  const conciseBullets = deriveConciseBullets(slide);
  const breadcrumb = formatAcademicBreadcrumb(slide);
  const widgetType = getSlideVisualWidgetType(slide);

  const renderLeftVisualContent = () => {
    switch (widgetType) {
      case 'intro-flow':
        return <IntroFlowDiagram />;
      case 'project-triangle':
        return <ProjectTriangleAndLanguageDiagram />;
      case 'open-standard-table':
        return <OpenStandardVsMethodologyTable />;
      case 'standards-timeline':
        return <StandardsHistoryTimelineDiagram />;
      case 'pmbok-vs-prince2':
        return <PmbokVsPrince2VisualCompare />;
      case 'ipma-triad':
        return <IpmaCompetenceTriadDiagram />;
      case 'methodology-selection':
        return <MethodologyComparisonAndDecisionDiagram />;
      case 'iso-evolution':
        return <IsoEvolutionFlowDiagram />;
      case 'scrum-cycle':
        return <ScrumAutoCycleDiagram />;
      case 'digital-ai-outlook':
        return <ChallengesVsAiOutlookDiagram />;
      case 'siemens-challenge':
        return <SiemensChallengeFlowDiagram />;
      case 'siemens-triad':
        return <SiemensTriadArchitectureDiagram />;
      case 'siemens-hybrid':
        return <SiemensHybridDualDiagram />;
      case 'siemens-impact':
        return <SiemensImpactBoard onGoToBattle={onGoToBattle} />;
      case 'conclusion-recs':
        return <ConclusionRecommendationsPanel />;
      case 'references-summary':
        return <ReferencesSummaryPanel onGoToBattle={onGoToBattle} />;
      case 'clean-fallback':
      default:
        return <CleanVisualFallback title={slide.title} subtitle={slide.subtitle} />;
    }
  };

  // Cover Slide (Slide 1 — 100% Open, Zero Click-to-Expand)
  if (slide.layout === 'cover') {
    const coverPillars = conciseBullets.slice(0, 4);

    return (
      <div className="w-full max-w-full min-h-full lg:h-full flex flex-col justify-start lg:justify-between p-4 md:p-6 lg:p-8 relative overflow-x-hidden bg-[#18181B] mobile-pan-zoom animate-fadeIn gap-4 lg:gap-0">
        {/* Top Academic Header Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#3F3F46] pb-3 shrink-0">
          <div className="flex items-center gap-2 bg-[#27272A] border border-[#3F3F46] px-3 sm:px-3.5 py-1.5 rounded-lg max-w-full">
            <BookOpen className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-[#FFFFFF]">
              بحث أكاديمي — إدارة المشاريع والمعايير الدولية
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {slide.academicCitation && (
              <div className="hidden md:flex items-center gap-2 bg-[#27272A] px-3 py-1 rounded-lg border border-[#3F3F46] text-xs text-[#F4F4F5] font-medium">
                <BidiText text={slide.academicCitation} />
              </div>
            )}
            <div className="inline-flex items-center gap-1.5 bg-[#27272A] border border-[#38BDF8]/50 px-2.5 py-1 rounded-lg text-xs font-black text-[#38BDF8] shrink-0">
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>{slide.presenterStudent}</span>
            </div>
          </div>
        </div>

        {/* Main Cover Content Split */}
        <div className="relative z-10 lg:my-auto py-1 lg:py-3 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch w-full max-w-full">
          {/* Right Column: Main Title + 4 Open Roadmap Cards */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4 text-right min-w-0">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#27272A] border border-[#3F3F46] text-[#FFFFFF] text-xs font-bold max-w-full">
                <Sparkles className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                <span className="break-words">عرض تقديمي أكاديمي مباشر — المباحث ودراسة حالة Siemens</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#FFFFFF] leading-tight tracking-tight break-words">
                {slide.title}
              </h1>

              {slide.subtitle && (
                <p className="text-xs sm:text-base text-[#F4F4F5] font-medium leading-relaxed break-words">
                  <BidiText text={slide.subtitle} />
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
              {coverPillars.map((pillar, i) => {
                const badgeColor = ACCENT_COLORS[i % ACCENT_COLORS.length];
                const stagger = STAGGER_CLASSES[i % STAGGER_CLASSES.length];
                return (
                  <div
                    key={i}
                    className={`bg-[#27272A] border border-[#3F3F46] rounded-xl p-3.5 flex flex-col gap-1.5 shadow-md min-w-0 ${stagger}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-6 rounded-md bg-[#18181B] border font-mono text-xs font-black flex items-center justify-center shrink-0"
                          style={{ color: badgeColor, borderColor: badgeColor }}
                        >
                          0{i + 1}
                        </span>
                        <h3 className="text-sm font-black text-[#FFFFFF] break-words">
                          <BidiText text={pillar.title} />
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[#E4E4E7] leading-relaxed pr-0 sm:pr-8 break-words">
                      <BidiText text={pillar.microExplanation} />
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Left Column: Siemens Case Study & Standards Map Card */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#27272A] border border-[#3F3F46] rounded-2xl p-4 lg:p-5 shadow-xl min-w-0 gap-3 slide-visual-reveal">
            <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#3F3F46] pb-2.5">
                <span className="text-xs font-black text-[#F59E0B] flex items-center gap-1.5">
                  <Award className="w-4 h-4 shrink-0" />
                  دراسة الحالة الواقعية والتطبيق التفاعلي
                </span>
                <span dir="ltr" className="text-[11px] font-mono font-bold text-[#10B981] bg-[#27272A] px-2 py-0.5 rounded border border-[#10B981]/40">
                  PM@Siemens
                </span>
              </div>

              <div>
                <h2 className="text-base sm:text-lg font-black text-[#FFFFFF] mb-1">
                  <BidiText text="شركة سيمنز (Siemens) — التحول الرقمي والمعايير" />
                </h2>
                <p className="text-xs text-[#F4F4F5] leading-relaxed">
                  <BidiText text="قياس مباشر لتكامل PMBOK وPRINCE2 وIPMA ICB وISO 21502 وScrum في شركة عالمية تعمل في أكثر من 190 دولة." />
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="bg-[#27272A] border border-[#3F3F46] rounded-lg p-2 text-center">
                  <div dir="ltr" className="text-sm font-black font-mono text-[#38BDF8]">ISO 21502</div>
                  <div className="text-[10px] text-[#F4F4F5]">حوكمة موحدة</div>
                </div>
                <div className="bg-[#27272A] border border-[#3F3F46] rounded-lg p-2 text-center">
                  <div dir="ltr" className="text-sm font-black font-mono text-[#10B981]">Scrum</div>
                  <div className="text-[10px] text-[#F4F4F5]">Digital Ind.</div>
                </div>
                <div className="bg-[#27272A] border border-[#3F3F46] rounded-lg p-2 text-center">
                  <div className="text-sm font-black font-mono text-[#F59E0B]">10 موجات</div>
                  <div className="text-[10px] text-[#F4F4F5]">معركة المعايير</div>
                </div>
              </div>
            </div>

            {/* Compact 6-Student Presentation Role Distribution Card */}
            <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2 border-b border-[#27272A] pb-1.5">
                <span className="text-xs font-black text-[#38BDF8] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  توزيع أدوار العرض (6 طلبة)
                </span>
                <span className="text-[10px] font-mono font-bold text-[#A1A1AA]">18 شريحة</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {SIX_STUDENT_ASSIGNMENTS.map((role, idx) => (
                  <div
                    key={role.student}
                    className="rounded-lg bg-[#27272A] border border-[#3F3F46] px-2.5 py-1.5 flex items-start gap-2 min-w-0"
                  >
                    <span
                      className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#18181B] border shrink-0"
                      style={{
                        color: ACCENT_COLORS[idx % ACCENT_COLORS.length],
                        borderColor: `${ACCENT_COLORS[idx % ACCENT_COLORS.length]}66`,
                      }}
                    >
                      {role.student}
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#F4F4F5] leading-snug break-words">
                      {role.scope}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {slide.keyTakeaway && (
              <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-3 flex items-center gap-2.5">
                <Lightbulb className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <p className="text-xs sm:text-sm font-bold text-[#FFFFFF] leading-snug break-words">
                  <BidiText text={slide.keyTakeaway} />
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Standard Clean Academic Slide Layout (100% Open, Staggered Reveal, Zero Accordions, Zero Duplication)
  return (
    <div className="w-full max-w-full min-h-full lg:h-full flex flex-col justify-start lg:justify-between p-4 md:p-6 lg:px-8 lg:py-5 bg-[#18181B] overflow-x-hidden mobile-pan-zoom animate-fadeIn gap-3 lg:gap-0">
      {/* HEADER: Breadcrumb + Citation + Main Title */}
      <header className="flex flex-col gap-1.5 border-b border-[#3F3F46] pb-2.5 shrink-0 w-full max-w-full">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 bg-[#27272A] border border-[#3F3F46] px-3 py-1 rounded-lg max-w-full">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-[#FFFFFF] tracking-wide break-words">
              <BidiText text={breadcrumb} />
            </span>
          </div>

          <div className="flex items-center gap-2">
            {slide.academicCitation && (
              <div className="hidden md:flex items-center gap-1.5 text-xs font-medium text-[#F4F4F5] bg-[#27272A] px-2.5 py-1 rounded-lg border border-[#3F3F46] max-w-full">
                <span className="shrink-0">المرجع:</span>
                <span className="text-[#FFFFFF] font-bold truncate max-w-[260px] lg:max-w-[340px]">
                  <BidiText text={slide.academicCitation} />
                </span>
              </div>
            )}

            <div
              className="inline-flex items-center gap-1.5 text-xs font-black text-[#38BDF8] bg-[#27272A] px-2.5 py-1 rounded-lg border border-[#38BDF8]/50 shrink-0"
              data-testid="student-badge"
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>{slide.presenterStudent}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-baseline justify-between gap-1 lg:gap-4 min-w-0">
          <h1 className="text-lg sm:text-xl md:text-2xl lg:text-[25px] font-black text-[#FFFFFF] leading-snug tracking-tight break-words">
            <BidiText text={slide.title} />
          </h1>
          {slide.subtitle && (
            <p className="text-xs sm:text-sm text-[#D4D4D8] font-medium lg:shrink-0 lg:max-w-[44%] lg:line-clamp-1 break-words">
              <BidiText text={slide.subtitle} />
            </p>
          )}
        </div>
      </header>

      {/* MAIN SPLIT SCREEN (RTL): Right = Crisp Open Bullets (5 cols) | Left = Dedicated Visual Diagram (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 lg:my-auto py-1 lg:py-2.5 flex-1 min-h-0 items-stretch w-full max-w-full">
        {/* RIGHT PANEL (5 cols): Open Staggered Academic Talking Points (Zero Click-to-Expand!) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-2.5 min-h-0 min-w-0 lg:overflow-y-auto lg:pl-1">
          <div className="flex flex-col gap-2 my-auto">
            {conciseBullets.map((item, idx) => {
              const accentColor = ACCENT_COLORS[idx % ACCENT_COLORS.length];
              const stagger = STAGGER_CLASSES[idx % STAGGER_CLASSES.length];

              return (
                <div
                  key={item.id}
                  className={`relative rounded-xl p-3 sm:p-3.5 flex flex-col gap-1.5 shadow-sm bg-[#27272A] border border-[#3F3F46] min-w-0 ${stagger}`}
                >
                  <div
                    className="absolute top-2.5 bottom-2.5 right-0 w-1 rounded-l-full"
                    style={{ backgroundColor: accentColor }}
                  />

                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 pr-2.5 min-w-0">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span
                        className="w-6 h-6 rounded-lg text-xs font-mono font-black flex items-center justify-center shrink-0 border"
                        style={{
                          backgroundColor: '#18181B',
                          color: accentColor,
                          borderColor: accentColor,
                        }}
                      >
                        0{idx + 1}
                      </span>
                      <h2 className="text-sm sm:text-[15px] font-black text-[#FFFFFF] leading-snug break-words min-w-0">
                        <BidiText text={item.title} />
                      </h2>
                    </div>

                    {item.metricBadge && (
                      <span
                        dir="ltr"
                        className="text-[10.5px] font-mono font-black bg-[#18181B] px-2 py-0.5 rounded-md border shrink-0"
                        style={{
                          color: accentColor,
                          borderColor: `${accentColor}66`,
                        }}
                      >
                        {item.metricBadge}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#F4F4F5] leading-relaxed pr-2.5 sm:pr-8 font-normal break-words">
                    <BidiText text={item.microExplanation} />
                  </p>

                  {item.expandedDetails.length > 0 && (
                    <ul className="space-y-1 pr-2.5 sm:pr-8 pt-0.5 border-t border-[#3F3F46]/60">
                      {item.expandedDetails.map((detail, dIdx) => (
                        <li
                          key={dIdx}
                          className="flex items-start gap-1.5 text-[11.5px] sm:text-[12.5px] text-[#D4D4D8] leading-relaxed break-words"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                            style={{ backgroundColor: accentColor }}
                          />
                          <span className="min-w-0 flex-1">
                            <BidiText text={detail} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Key Takeaway Strip */}
          {slide.keyTakeaway && (
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-xl px-3.5 py-2.5 flex items-center gap-3 shrink-0 shadow-sm min-w-0 slide-stagger-4">
              <div className="w-8 h-8 rounded-lg bg-[#18181B] border border-[#10B981]/50 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-black text-[#10B981] block">
                  الخلاصة السريعة:
                </span>
                <p className="text-xs sm:text-[13px] font-bold text-[#FFFFFF] leading-snug break-words">
                  <BidiText text={slide.keyTakeaway} />
                </p>
              </div>
            </div>
          )}
        </div>

        {/* LEFT PANEL (7 cols): Single Clear Auto-Animated Visual Diagram / Open Comparison Table */}
        <div className="lg:col-span-7 flex flex-col w-full max-w-full min-h-0 lg:h-full min-w-0 pb-4 lg:pb-0 lg:overflow-y-auto">
          {renderLeftVisualContent()}
        </div>
      </div>
    </div>
  );
};
