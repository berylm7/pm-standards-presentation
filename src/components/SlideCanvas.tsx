import React, { useState, useEffect } from 'react';
import { SlideData } from '../types/slides';
import { BidiText } from './BidiText';
import {
  deriveConciseBullets,
  formatAcademicBreadcrumb,
  getSlideVisualWidgetType,
} from '../utils/presentationHelpers';
import {
  InteractiveVisualTable,
  Prince2GovernanceWidget,
  IsoEvolutionToggle,
  CaseCrisisDashboard,
  CaseGovernanceBlueprint,
  CaseImpactComparison,
} from './InteractiveWidgets';
import {
  ProjectValueTriangleSvg,
  StandardsHierarchySvg,
  PmbokShiftSvg,
  IpmaEyeSvg,
  ScrumSprintLoopSvg,
  HybridCasePipelineSvg,
  ResilientIllustratedCard,
} from './AnimatedSvgDiagrams';
import { BattleOfStandardsGame } from './BattleOfStandardsGame';
import {
  Sparkles,
  BookOpen,
  Lightbulb,
  CheckCircle2,
  ArrowLeft,
  Layers,
  ChevronDown,
  ChevronUp,
  User,
  Award,
} from 'lucide-react';

interface SlideCanvasProps {
  slide: SlideData;
  activeCardIndex?: number;
  onSelectCard?: (idx: number) => void;
  onExitBattle?: () => void;
  onOpenOverview?: () => void;
}

const ACCENT_COLORS = ['#38BDF8', '#10B981', '#A855F7', '#F59E0B'] as const;

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slide,
  activeCardIndex = 0,
  onSelectCard,
  onExitBattle,
  onOpenOverview,
}) => {
  const isDynamicCaseSlide = slide.id >= 18 && slide.id <= 21;
  const [expandedCardIndex, setExpandedCardIndex] = useState<number | null>(
    isDynamicCaseSlide ? 0 : null
  );

  useEffect(() => {
    setExpandedCardIndex(isDynamicCaseSlide ? 0 : null);
  }, [slide.id, isDynamicCaseSlide]);

  useEffect(() => {
    if (isDynamicCaseSlide) {
      setExpandedCardIndex(activeCardIndex);
    }
  }, [activeCardIndex, isDynamicCaseSlide]);

  // Full-stage Immersive Dark Fantasy Game Slide (Slide 22: معركة المعايير)
  if (slide.layout === 'battle-game') {
    return (
      <BattleOfStandardsGame
        onExitBattle={onExitBattle}
        onOpenOverview={onOpenOverview}
      />
    );
  }

  const conciseBullets = deriveConciseBullets(slide);
  const breadcrumb = formatAcademicBreadcrumb(slide);
  const widgetType = getSlideVisualWidgetType(slide);

  const handleCardClick = (idx: number, hasDetails: boolean) => {
    onSelectCard?.(idx);
    if (isDynamicCaseSlide) {
      setExpandedCardIndex(idx);
      return;
    }
    if (hasDetails) {
      setExpandedCardIndex((prev) => (prev === idx ? null : idx));
    }
  };

  const renderLeftVisualContent = () => {
    switch (widgetType) {
      case 'svg-project-triangle':
        return (
          <ProjectValueTriangleSvg
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'svg-standards-hierarchy':
        return (
          <StandardsHierarchySvg
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'svg-pmbok-shift':
        return (
          <PmbokShiftSvg
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'widget-prince2-governance':
        return (
          <Prince2GovernanceWidget
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'svg-ipma-eye':
        return (
          <IpmaEyeSvg
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'widget-iso-evolution':
        return <IsoEvolutionToggle />;
      case 'svg-scrum-loop':
        return (
          <ScrumSprintLoopSvg
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'case-crisis-dashboard':
        return (
          <CaseCrisisDashboard
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'case-governance-blueprint':
        return (
          <CaseGovernanceBlueprint
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'svg-case-hybrid-pipeline':
        return (
          <HybridCasePipelineSvg
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'case-impact-comparison':
        return <CaseImpactComparison />;
      case 'static-table':
        return (
          <InteractiveVisualTable
            slide={slide}
            activeStepIndex={activeCardIndex}
            onSelectStep={onSelectCard}
          />
        );
      case 'static-flow': {
        const steps = slide.flowSteps || [];
        const extraSteps = steps.slice(4);
        return (
          <div className="w-full max-w-full h-full flex flex-col justify-between bg-[#27272A] border border-[#3F3F46] rounded-2xl p-4 lg:p-5 shadow-xl overflow-hidden gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3F3F46] pb-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Layers className="w-4 h-4 text-[#A855F7] shrink-0" />
                <h3 className="text-xs sm:text-sm lg:text-base font-black text-[#FFFFFF] break-words">
                  مسار التسلسل المنهجي ({steps.length} مستويات)
                </h3>
              </div>
              <span className="text-xs font-bold text-[#38BDF8] bg-[#18181B] px-2.5 py-1 rounded-lg border border-[#38BDF8]/40 shrink-0">
                مخطط تدفقي (RTL)
              </span>
            </div>

            <div className="my-auto py-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 items-stretch">
                {steps.slice(0, 4).map((step, i) => {
                  const isSelected = activeCardIndex === i;
                  const nodeColor = ACCENT_COLORS[i % ACCENT_COLORS.length];
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onSelectCard?.(i)}
                      style={isSelected ? { borderColor: nodeColor } : undefined}
                      className={`text-right p-3 rounded-xl border transition-all duration-200 flex flex-col justify-between min-h-[92px] sm:min-h-[104px] cursor-pointer ${
                        isSelected
                          ? 'bg-[#18181B] shadow-md'
                          : 'bg-[#18181B]/90 border-[#3F3F46] hover:border-[#71717A]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1.5">
                        <span
                          className="w-6 h-6 rounded-md font-mono text-xs font-black flex items-center justify-center border shrink-0"
                          style={{
                            backgroundColor: isSelected ? nodeColor : '#27272A',
                            color: isSelected ? '#18181B' : nodeColor,
                            borderColor: nodeColor,
                          }}
                        >
                          0{i + 1}
                        </span>
                        {i < 3 && (
                          <ArrowLeft
                            className="w-3.5 h-3.5 hidden md:block animate-pulse shrink-0"
                            style={{ color: nodeColor }}
                          />
                        )}
                      </div>
                      <div className="text-[11px] font-bold" style={{ color: nodeColor }}>
                        المرحلة 0{i + 1}
                      </div>
                      <div className="text-xs font-black text-[#FFFFFF] mt-1 leading-snug break-words">
                        <BidiText text={step.metricOrTag || step.subtitle || step.title} />
                      </div>
                    </button>
                  );
                })}
              </div>

              {extraSteps.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-[#3F3F46]">
                  {extraSteps.map((step, idx) => {
                    const extraColor = idx === 0 ? '#10B981' : '#F59E0B';
                    return (
                      <div
                        key={idx + 4}
                        className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-3 flex flex-col gap-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-xs font-black text-[#FFFFFF]">
                            0{idx + 5}. <BidiText text={step.title} />
                          </span>
                          {step.metricOrTag && (
                            <span
                              className="text-[11px] font-mono font-bold bg-[#27272A] px-2 py-0.5 rounded border shrink-0"
                              style={{
                                color: extraColor,
                                borderColor: `${extraColor}66`,
                              }}
                            >
                              <BidiText text={step.metricOrTag} />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#F4F4F5] leading-relaxed">
                          <BidiText text={step.description} />
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {(slide.practicalExample || slide.leadParagraph) && (
              <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-3.5 shrink-0">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
                  <span className="text-xs font-black text-[#FFFFFF] break-words">
                    {slide.practicalExample
                      ? slide.practicalExample.title
                      : 'الإطار المنهجي للتسلسل'}
                  </span>
                </div>
                <p className="text-xs lg:text-sm text-[#F4F4F5] leading-relaxed">
                  <BidiText
                    text={
                      slide.practicalExample
                        ? `${slide.practicalExample.scenario} — ${slide.practicalExample.outcome}`
                        : slide.leadParagraph || ''
                    }
                  />
                </p>
              </div>
            )}
          </div>
        );
      }
      case 'static-visual':
      default:
        return <ResilientIllustratedCard slide={slide} activeStepIndex={activeCardIndex} />;
    }
  };

  // Cover Slide (Slide 1)
  if (slide.layout === 'cover') {
    const coverPillars = conciseBullets.slice(0, 4);

    return (
      <div className="w-full max-w-full min-h-full lg:h-full flex flex-col justify-start lg:justify-between p-4 md:p-6 lg:p-8 relative overflow-x-hidden bg-[#18181B] select-none animate-fadeIn gap-4 lg:gap-0">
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
          {/* Right Column: Main Title + 4 Click-to-Expand Pillars */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4 text-right min-w-0">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#27272A] border border-[#3F3F46] text-[#FFFFFF] text-xs font-bold max-w-full">
                <Sparkles className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                <span className="break-words">عرض تقديمي أكاديمي تفاعلي — انقر على أي بطاقة للتفاصيل</span>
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
                const isExpanded = expandedCardIndex === i;
                const hasDetails = pillar.expandedDetails.length > 0;
                return (
                  <div
                    key={i}
                    onClick={() => handleCardClick(i, hasDetails)}
                    className={`bg-[#27272A] border rounded-xl p-3 flex flex-col gap-1.5 transition-all duration-200 shadow-md min-w-0 ${
                      hasDetails ? 'cursor-pointer' : ''
                    } ${
                      isExpanded
                        ? 'border-[#71717A] bg-[#27272A]'
                        : 'border-[#3F3F46] hover:border-[#71717A]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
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
                      {hasDetails && (
                        <span className="text-[#A1A1AA] shrink-0">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#F4F4F5] leading-relaxed pr-0 sm:pr-8 break-words">
                      <BidiText text={pillar.microExplanation} />
                    </p>
                    {isExpanded && hasDetails && (
                      <div className="mt-1 pt-2 border-t border-[#3F3F46] space-y-1 pr-0 sm:pr-8">
                        {pillar.expandedDetails.map((detail, dIdx) => (
                          <p key={dIdx} className="text-xs text-[#D4D4D8] leading-relaxed">
                            <BidiText text={detail} />
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Left Column: Research Scope & Hybrid Case Snapshot Card */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#27272A] border border-[#3F3F46] rounded-2xl p-4 lg:p-5 shadow-xl min-w-0 gap-3">
            <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#3F3F46] pb-2.5">
                <span className="text-xs font-black text-[#F59E0B] flex items-center gap-1.5">
                  <Award className="w-4 h-4 shrink-0" />
                  خريطة المرجعيات ودراسة الحالة الهجينة
                </span>
                <span dir="ltr" className="text-[11px] font-mono font-bold text-[#10B981] bg-[#27272A] px-2 py-0.5 rounded border border-[#10B981]/40">
                  Hybrid PM
                </span>
              </div>

              <div>
                <h2 className="text-base sm:text-lg font-black text-[#FFFFFF] mb-1">
                  <BidiText text="PMBOK 7 · PRINCE2 · IPMA ICB · ISO 21502 · Scrum" />
                </h2>
                <p className="text-xs text-[#F4F4F5] leading-relaxed">
                  <BidiText text="منظومة متكاملة تجمع الحوكمة القياسية ووضوح الصلاحيات وكفاءة القائد مع مرونة التسليم في المشاريع الرقمية." />
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="bg-[#27272A] border border-[#3F3F46] rounded-lg p-2 text-center">
                  <div dir="ltr" className="text-sm font-black font-mono text-[#38BDF8]">ISO 21502</div>
                  <div className="text-[10px] text-[#F4F4F5]">حوكمة ومعايير</div>
                </div>
                <div className="bg-[#27272A] border border-[#3F3F46] rounded-lg p-2 text-center">
                  <div dir="ltr" className="text-sm font-black font-mono text-[#10B981]">Scrum</div>
                  <div className="text-[10px] text-[#F4F4F5]">مرونة التنفيذ</div>
                </div>
                <div className="bg-[#27272A] border border-[#3F3F46] rounded-lg p-2 text-center">
                  <div className="text-sm font-black font-mono text-[#F59E0B]">8 موجات</div>
                  <div className="text-[10px] text-[#F4F4F5]">معركة المعايير</div>
                </div>
              </div>
            </div>

            {slide.leadParagraph && (
              <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-3.5">
                <div className="text-xs font-black text-[#FFFFFF] mb-1">
                  المنطلق البحثي للدراسة:
                </div>
                <p className="text-xs sm:text-sm text-[#F4F4F5] leading-relaxed break-words">
                  <BidiText text={slide.leadParagraph} />
                </p>
              </div>
            )}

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

  // Standard 3-Level Academic Slide Layout
  return (
    <div className="w-full max-w-full min-h-full lg:h-full flex flex-col justify-start lg:justify-between p-4 md:p-6 lg:px-8 lg:py-5 bg-[#18181B] overflow-x-hidden select-none animate-fadeIn gap-3 lg:gap-0">
      {/* LEVEL 1: Breadcrumb + Section Badge + Main Title */}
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
                <span className="text-[#FFFFFF] font-bold truncate max-w-[260px] lg:max-w-[330px]">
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
            <p className="text-xs sm:text-sm text-[#F4F4F5] font-medium lg:shrink-0 lg:max-w-[42%] lg:line-clamp-1 break-words">
              <BidiText text={slide.subtitle} />
            </p>
          )}
        </div>
      </header>

      {/* MAIN SPLIT SCREEN (RTL): 50% / 50% on dynamic case study slides, 12-col split otherwise */}
      <div
        className={`grid grid-cols-1 ${
          isDynamicCaseSlide ? 'lg:grid-cols-2' : 'lg:grid-cols-12'
        } gap-4 lg:gap-6 lg:my-auto py-1 lg:py-2.5 flex-1 min-h-0 items-stretch w-full max-w-full`}
      >
        {/* RIGHT PANEL: Click-to-Expand Academic Cards */}
        <div
          className={`${
            isDynamicCaseSlide ? '' : 'lg:col-span-7'
          } flex flex-col justify-between gap-2.5 min-h-0 min-w-0`}
        >
          <div className="flex flex-col gap-2.5 my-auto lg:overflow-y-auto lg:max-h-full pr-0.5">
            {conciseBullets.map((item, idx) => {
              const isSelected = activeCardIndex === idx;
              const isExpanded = expandedCardIndex === idx;
              const hasDetails = item.expandedDetails.length > 0;
              const accentColor = ACCENT_COLORS[idx % ACCENT_COLORS.length];

              return (
                <div
                  key={idx}
                  onClick={() => handleCardClick(idx, hasDetails)}
                  style={
                    isDynamicCaseSlide && isSelected
                      ? { borderColor: accentColor }
                      : undefined
                  }
                  className={`group relative rounded-xl p-3 sm:p-3.5 transition-all duration-200 flex flex-col gap-1.5 shadow-sm cursor-pointer bg-[#27272A] border min-w-0 ${
                    isSelected || isExpanded
                      ? 'border-[#71717A] shadow-md'
                      : 'border-[#3F3F46] hover:border-[#52525B]'
                  }`}
                >
                  <div
                    className="absolute top-2.5 bottom-2.5 right-0 w-1 rounded-l-full transition-all"
                    style={{
                      backgroundColor: isSelected || isExpanded ? accentColor : `${accentColor}99`,
                    }}
                  />

                  <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-2 pr-2.5 min-w-0">
                    <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                      <span
                        className="w-6 h-6 rounded-lg text-xs font-mono font-black flex items-center justify-center shrink-0 border transition-colors mt-0.5 sm:mt-0"
                        style={{
                          backgroundColor: isSelected ? accentColor : '#18181B',
                          color: isSelected ? '#18181B' : accentColor,
                          borderColor: accentColor,
                        }}
                      >
                        0{idx + 1}
                      </span>
                      <h2 className="text-sm sm:text-base lg:text-[16.5px] font-black text-[#FFFFFF] leading-snug break-words min-w-0">
                        <BidiText text={item.title} />
                      </h2>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 mr-8 sm:mr-0">
                      {item.metricBadge && (
                        <span
                          dir="ltr"
                          className="text-xs font-mono font-black bg-[#18181B] px-2.5 py-0.5 rounded-md border shrink-0"
                          style={{
                            color: accentColor,
                            borderColor: `${accentColor}66`,
                          }}
                        >
                          {item.metricBadge}
                        </span>
                      )}
                      {hasDetails && (
                        <span
                          className="w-6 h-6 rounded-md bg-[#18181B] border border-[#3F3F46] flex items-center justify-center text-[#D4D4D8] group-hover:text-[#FFFFFF]"
                          title={isExpanded ? 'إخفاء التفاصيل' : 'انقر لعرض التفاصيل المعمقة'}
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm lg:text-[14px] text-[#F4F4F5] leading-relaxed pr-8 sm:pr-9 font-normal break-words">
                    <BidiText text={item.microExplanation} />
                  </p>

                  {/* Click-to-Expand Deep Academic Explanation */}
                  {isExpanded && hasDetails && (
                    <div className="mt-1 pt-2 border-t border-[#3F3F46] pr-8 sm:pr-9 space-y-1.5 animate-fadeIn">
                      {item.expandedDetails.map((detail, dIdx) => (
                        <p key={dIdx} className="text-xs sm:text-[13px] text-[#D4D4D8] leading-relaxed">
                          <BidiText text={detail} />
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Key Takeaway Banner */}
          {slide.keyTakeaway && (
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-xl px-3.5 py-2.5 flex items-center gap-3 shrink-0 shadow-sm min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#18181B] border border-[#10B981]/50 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-black text-[#10B981] block">
                  الخلاصة الأكاديمية المركزة:
                </span>
                <p className="text-xs sm:text-sm font-bold text-[#FFFFFF] leading-snug break-words">
                  <BidiText text={slide.keyTakeaway} />
                </p>
              </div>
            </div>
          )}
        </div>

        {/* LEFT PANEL */}
        <div
          className={`${
            isDynamicCaseSlide ? '' : 'lg:col-span-5'
          } flex flex-col w-full max-w-full min-h-[290px] sm:min-h-[320px] lg:min-h-0 lg:h-full min-w-0 pb-2 lg:pb-0`}
        >
          {renderLeftVisualContent()}
        </div>
      </div>
    </div>
  );
};
