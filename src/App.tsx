import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ALL_SLIDES, TOTAL_SLIDES_COUNT } from './data/allSlides';
import { SlideCanvas } from './components/SlideCanvas';
import { SpeakerNotesDrawer, SlideOverviewGrid } from './components/PresenterOverlays';
import { AudienceVotePage } from './components/AudienceVotePage';
import { ChevronRight, ChevronLeft, Mic, Grid } from 'lucide-react';

function getVoteRouteSession(): string | null {
  if (typeof window === 'undefined') return null;
  const pathname = window.location.pathname.replace(/\/+$/, '');
  const params = new URLSearchParams(window.location.search);
  const isVoteRoute = pathname === '/vote' || params.get('vote') === '1';
  if (!isVoteRoute) return null;
  return (params.get('session') || params.get('s') || 'PM2026').trim().toUpperCase();
}

export function App() {
  const voteSessionId = getVoteRouteSession();
  if (voteSessionId) {
    return <AudienceVotePage sessionId={voteSessionId} />;
  }

  return <PresentationApp />;
}

function PresentationApp() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const stageScrollRef = useRef<HTMLDivElement | null>(null);

  const currentSlide = ALL_SLIDES[currentSlideIndex] || ALL_SLIDES[0];

  const goToSlide = useCallback((index: number) => {
    const bounded = Math.max(0, Math.min(TOTAL_SLIDES_COUNT - 1, index));
    setCurrentSlideIndex(bounded);
    setActiveCardIndex(0);
    if (stageScrollRef.current) {
      stageScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleNext = useCallback(() => {
    if (currentSlideIndex < TOTAL_SLIDES_COUNT - 1) {
      goToSlide(currentSlideIndex + 1);
    }
  }, [currentSlideIndex, goToSlide]);

  const handlePrev = useCallback(() => {
    if (currentSlideIndex > 0) {
      goToSlide(currentSlideIndex - 1);
    }
  }, [currentSlideIndex, goToSlide]);

  // Keyboard navigation (RTL aware + Presenter Shortcuts N & G)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.key === 'n' || e.key === 'N' || e.key === 'ى') {
        e.preventDefault();
        setIsNotesOpen((prev) => !prev);
        return;
      }

      if (e.key === 'g' || e.key === 'G' || e.key === 'ل') {
        e.preventDefault();
        setIsOverviewOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        setIsNotesOpen(false);
        setIsOverviewOpen(false);
        return;
      }

      if (isNotesOpen || isOverviewOpen) return;

      // Avoid accidental slide advance via Space while interacting inside the Battle Game
      if (e.key === ' ' && currentSlide.layout === 'battle-game') {
        return;
      }

      // In Arabic RTL presentation: Left Arrow / Space / PageDown = Next Slide
      if (e.key === 'ArrowLeft' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(TOTAL_SLIDES_COUNT - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, goToSlide, isNotesOpen, isOverviewOpen, currentSlide.layout]);

  // Mobile Touch Swipe Navigation (ignores range sliders so interactive sliders work smoothly)
  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.closest('input[type="range"]') ||
        target.closest('button'))
    ) {
      touchStartX.current = null;
      touchStartY.current = null;
      return;
    }
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    if (Math.abs(deltaX) > Math.abs(deltaY) * 1.2 && Math.abs(deltaX) > 50) {
      if (deltaX > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  const currentSlideNum = currentSlideIndex + 1;
  const progressPercentage = (currentSlideNum / TOTAL_SLIDES_COUNT) * 100;

  return (
    <main
      dir="rtl"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full max-w-full min-h-[100dvh] h-[100dvh] overflow-x-hidden overflow-y-hidden bg-[#18181B] text-[#FFFFFF] flex flex-col justify-between relative select-none"
    >
      {/* Main Slide Stage: Smooth vertical scroll on mobile, locked full-screen stage on desktop */}
      <div
        ref={stageScrollRef}
        className="relative z-10 flex-1 w-full max-w-full min-h-0 overflow-x-hidden overflow-y-auto lg:overflow-y-hidden scroll-smooth"
      >
        <div key={currentSlide.id} className="w-full max-w-full min-h-full lg:h-full">
          <SlideCanvas
            slide={currentSlide}
            activeCardIndex={activeCardIndex}
            onSelectCard={setActiveCardIndex}
          />
        </div>
      </div>

      {/* Bottom Presenter Control & Navigation Bar */}
      <footer className="relative z-30 min-h-[58px] sm:h-16 bg-[#18181B] border-t border-[#3F3F46] px-2.5 sm:px-8 py-1.5 sm:py-0 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 w-full max-w-full">
        {/* Right Group: Previous Slide Button + Speaker Notes Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={handlePrev}
            disabled={currentSlideIndex === 0}
            aria-label="الشريحة السابقة"
            className="flex items-center justify-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#27272A] hover:bg-[#3F3F46] active:scale-95 disabled:opacity-35 disabled:pointer-events-none border border-[#3F3F46] text-[#FFFFFF] text-xs sm:text-sm font-bold transition-all cursor-pointer min-h-[44px]"
          >
            <ChevronRight className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <span>السابق</span>
          </button>

          <button
            onClick={() => setIsNotesOpen(true)}
            title="ملاحظات الإلقاء الشفهي (حرف N)"
            aria-label="ملاحظات الإلقاء الشفهي"
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#27272A] hover:bg-[#3F3F46] text-[#F4F4F5] border border-[#3F3F46] text-xs font-bold transition-all cursor-pointer min-h-[44px] min-w-[44px]"
          >
            <Mic className="w-4 h-4 text-[#F59E0B] shrink-0" />
            <span className="hidden md:inline">ملاحظات الإلقاء (N)</span>
          </button>
        </div>

        {/* Center Group: Research Title + Single Slide Counter & Animated Progress Bar */}
        <div className="flex flex-col items-center gap-1 flex-1 min-w-0 max-w-[160px] sm:max-w-md mx-1 sm:mx-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold text-[#F4F4F5] px-2.5 sm:px-3 py-0.5 rounded-lg bg-[#27272A] border border-[#3F3F46]">
            <span className="hidden lg:inline text-[11px] font-bold text-[#38BDF8] border-l border-[#3F3F46] pl-2 ml-0.5 truncate max-w-[260px]">
              المرجعيات والمعايير الدولية في إدارة المشاريع
            </span>
            <span className="font-mono text-[#FFFFFF] font-black">{currentSlideNum}</span>
            <span className="text-[#71717A]">/</span>
            <span className="font-mono text-[#F4F4F5]">{TOTAL_SLIDES_COUNT}</span>
          </div>

          <div className="w-full h-1.5 bg-[#27272A] rounded-full overflow-hidden p-0.5 border border-[#3F3F46]">
            <div
              className="h-full bg-gradient-to-l from-[#38BDF8] to-[#10B981] rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Left Group: Overview Grid Button + Next Slide Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => setIsOverviewOpen(true)}
            title="فهرس الشرائح السريع (حرف G)"
            aria-label="فهرس الشرائح السريع"
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#27272A] hover:bg-[#3F3F46] text-[#F4F4F5] border border-[#3F3F46] text-xs font-bold transition-all cursor-pointer min-h-[44px] min-w-[44px]"
          >
            <Grid className="w-4 h-4 text-[#A855F7] shrink-0" />
            <span className="hidden md:inline">الشرائح (G)</span>
          </button>

          <button
            onClick={handleNext}
            disabled={currentSlideIndex === TOTAL_SLIDES_COUNT - 1}
            aria-label="الشريحة التالية"
            className="flex items-center justify-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] active:scale-95 disabled:opacity-35 disabled:pointer-events-none text-[#18181B] text-xs sm:text-sm font-black transition-all shadow-md cursor-pointer min-h-[44px]"
          >
            <span>التالي</span>
            <ChevronLeft className="w-4 h-4 text-[#18181B] shrink-0" />
          </button>
        </div>
      </footer>

      {/* Speaker Notes Drawer (Press N) */}
      <SpeakerNotesDrawer
        slide={currentSlide}
        isOpen={isNotesOpen}
        onClose={() => setIsNotesOpen(false)}
      />

      {/* Quick Slide Overview Grid (Press G) */}
      <SlideOverviewGrid
        slides={ALL_SLIDES}
        currentSlideIndex={currentSlideIndex}
        onSelectSlide={goToSlide}
        isOpen={isOverviewOpen}
        onClose={() => setIsOverviewOpen(false)}
      />
    </main>
  );
}

export default App;
