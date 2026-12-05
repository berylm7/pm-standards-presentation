import React, { useState, useEffect, useCallback } from 'react';
import { Swords, CheckCircle2, Radio, RefreshCw } from 'lucide-react';
import { BATTLE_QUESTIONS, VoteOptionKey } from '../data/battleQuestions';
import {
  BattleSessionState,
  castAudienceVote,
  fetchBattleSession,
  getOrCreateVoterId,
  subscribeLocalBattleUpdates,
} from '../services/battleVoteService';
import { BidiText } from './BidiText';

interface AudienceVotePageProps {
  sessionId: string;
}

const OPTION_STYLES: Record<
  VoteOptionKey,
  { bg: string; activeBg: string; border: string; accent: string }
> = {
  A: {
    bg: 'bg-[#27272A]',
    activeBg: 'bg-[#38BDF8] text-[#18181B]',
    border: 'border-[#38BDF8]/60',
    accent: '#38BDF8',
  },
  B: {
    bg: 'bg-[#27272A]',
    activeBg: 'bg-[#10B981] text-[#18181B]',
    border: 'border-[#10B981]/60',
    accent: '#10B981',
  },
  C: {
    bg: 'bg-[#27272A]',
    activeBg: 'bg-[#A855F7] text-[#FFFFFF]',
    border: 'border-[#A855F7]/60',
    accent: '#A855F7',
  },
};

export const AudienceVotePage: React.FC<AudienceVotePageProps> = ({ sessionId }) => {
  const [session, setSession] = useState<BattleSessionState | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<VoteOptionKey | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [connected, setConnected] = useState(true);
  const [voterId] = useState<string>(() => getOrCreateVoterId());

  const loadState = useCallback(async () => {
    const data = await fetchBattleSession(sessionId);
    if (data) {
      setSession((prev) => {
        if (
          prev &&
          (prev.waveIndex !== data.waveIndex || prev.roundNonce !== data.roundNonce)
        ) {
          setSelectedChoice(null);
        }
        return data;
      });
      setConnected(true);
    } else {
      setConnected(false);
    }
  }, [sessionId]);

  useEffect(() => {
    loadState();
    const interval = window.setInterval(loadState, 1800);
    const unsub = subscribeLocalBattleUpdates(sessionId, (nextState) => {
      setSession((prev) => {
        if (
          prev &&
          (prev.waveIndex !== nextState.waveIndex || prev.roundNonce !== nextState.roundNonce)
        ) {
          setSelectedChoice(null);
        }
        return nextState;
      });
      setConnected(true);
    });
    return () => {
      window.clearInterval(interval);
      unsub();
    };
  }, [sessionId, loadState]);

  const activeWaveIdx = session ? session.waveIndex : 0;
  const fallbackQuestion = BATTLE_QUESTIONS[activeWaveIdx] || BATTLE_QUESTIONS[0];
  const questionText = session?.questionText || fallbackQuestion.question;
  const options = session?.options || fallbackQuestion.options;
  const isLocked = session?.status === 'resolved';

  const handleVote = async (choice: VoteOptionKey) => {
    if (isLocked || submitting) return;
    setSubmitting(true);
    setSelectedChoice(choice);
    const updated = await castAudienceVote({
      sessionId,
      waveIndex: activeWaveIdx,
      roundNonce: session?.roundNonce ?? 1,
      choice,
      voterId,
    });
    if (updated) {
      setSession(updated);
      setConnected(true);
    }
    setSubmitting(false);
  };

  return (
    <main
      dir="rtl"
      className="min-h-[100dvh] w-full bg-[#18181B] text-[#FFFFFF] flex flex-col justify-between p-4 sm:p-6 overflow-y-auto select-none"
    >
      {/* Compact Header */}
      <header className="w-full max-w-md mx-auto flex items-center justify-between border-b border-[#3F3F46] pb-3 gap-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#27272A] border border-[#38BDF8]/50 flex items-center justify-center">
            <Swords className="w-5 h-5 text-[#38BDF8]" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-black text-[#FFFFFF]">
              معركة المعايير
            </h1>
            <p className="text-[11px] text-[#A1A1AA] font-mono">
              جلسة: {sessionId} · الموجة {activeWaveIdx + 1} / {BATTLE_QUESTIONS.length}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadState}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#27272A] border border-[#3F3F46] text-[11px] font-bold text-[#F4F4F5] active:scale-95 cursor-pointer"
        >
          <Radio
            className={`w-3.5 h-3.5 ${
              connected ? 'text-[#10B981] animate-pulse' : 'text-[#F59E0B]'
            }`}
          />
          <span>{connected ? 'متصل' : 'تحديث'}</span>
          <RefreshCw className="w-3 h-3 text-[#A1A1AA]" />
        </button>
      </header>

      {/* Main 3-Button Voting Area */}
      <section className="w-full max-w-md mx-auto my-auto py-5 space-y-4">
        <div className="rounded-2xl bg-[#27272A] border border-[#3F3F46] p-4 shadow-lg">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-black text-[#38BDF8]">
              السؤال الحالي (الموجة {activeWaveIdx + 1})
            </span>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                isLocked
                  ? 'bg-[#18181B] text-[#F59E0B] border-[#F59E0B]/50'
                  : 'bg-[#18181B] text-[#10B981] border-[#10B981]/50'
              }`}
            >
              {isLocked ? 'تم حسم الموجة' : 'التصويت مفتوح'}
            </span>
          </div>
          <p className="text-sm sm:text-base font-bold text-[#FFFFFF] leading-relaxed">
            <BidiText text={questionText} />
          </p>
        </div>

        {/* 3 Giant Touch-Friendly Buttons (A, B, C) */}
        <div className="flex flex-col gap-3">
          {(['A', 'B', 'C'] as VoteOptionKey[]).map((key) => {
            const style = OPTION_STYLES[key];
            const isSelected = selectedChoice === key;
            return (
              <button
                key={key}
                type="button"
                disabled={isLocked}
                onClick={() => handleVote(key)}
                className={`w-full min-h-[82px] rounded-2xl p-4 border-2 transition-all active:scale-[0.98] flex items-center gap-3.5 text-right shadow-md cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                  isSelected
                    ? `${style.activeBg} border-[#FFFFFF] shadow-xl`
                    : `${style.bg} ${style.border} hover:border-[#FFFFFF]/60 text-[#FFFFFF]`
                }`}
              >
                <span
                  className={`w-12 h-12 rounded-xl font-mono text-2xl font-black flex items-center justify-center shrink-0 border ${
                    isSelected
                      ? 'bg-[#18181B] text-[#FFFFFF] border-[#18181B]'
                      : 'bg-[#18181B] border-[#3F3F46]'
                  }`}
                  style={!isSelected ? { color: style.accent } : undefined}
                >
                  {key}
                </span>
                <span className="text-sm sm:text-base font-black leading-snug flex-1">
                  <BidiText text={options[key]} />
                </span>
                {isSelected && <CheckCircle2 className="w-6 h-6 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Status Feedback */}
        {selectedChoice && (
          <div className="rounded-xl bg-[#27272A] border border-[#10B981]/60 p-3.5 text-center space-y-1 animate-fadeIn">
            <div className="text-sm font-black text-[#10B981]">
              تم تسجيل صوتك للخيار ({selectedChoice}) بنجاح!
            </div>
            <p className="text-xs text-[#D4D4D8]">
              {isLocked
                ? 'شاهد شاشة العرض الآن لمعرفة نتيجة الهجمة! سيتحدث هاتفك تلقائياً في الموجة التالية.'
                : 'يمكنك تغيير اختيارك قبل أن يضغط المُقدّم على تنفيذ الهجمة.'}
            </p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="w-full max-w-md mx-auto text-center text-[11px] text-[#71717A] border-t border-[#3F3F46] pt-3">
        عرض المرجعيات والمعايير الدولية في إدارة المشاريع · إجمالي المصوتين في الموجة:{' '}
        <span className="font-mono font-bold text-[#F4F4F5]">{session?.total ?? 0}</span>
      </footer>
    </main>
  );
};
