import React, { useState, useEffect } from 'react';
import {
  Crown,
  Medal,
  Users,
  Swords,
  Lock,
  Trophy,
  Skull,
  Scale,
  RotateCcw,
  Sparkles,
  UserCheck,
  Shuffle,
} from 'lucide-react';
import {
  BATTLE_AVATARS,
  BattleAvatarId,
  BattleAvatarSvg,
  pickRandomAvatarId,
} from './BattleAvatars';
import {
  BattlePlayerProfile,
  LeaderboardEntry,
  MAX_PLAYER_NAME_LENGTH,
  TOTAL_WAVES,
  UnifiedBattleState,
  validatePlayerName,
} from '../services/battleVoteService';

/* ============================================================================
   1. PLAYER REGISTRATION CARD (DARK FANTASY ARENA)
   ============================================================================ */
export const PlayerRegistrationCard: React.FC<{
  initialName: string;
  initialAvatarId: BattleAvatarId;
  isReturningPlayer: boolean;
  joinedCount: number | null;
  isConnected: boolean;
  isSubmitting: boolean;
  errorText: string | null;
  onSubmitJoin: (name: string, avatarId: BattleAvatarId) => Promise<void>;
  onOpenPresenterPin: () => void;
}> = ({
  initialName,
  initialAvatarId,
  isReturningPlayer,
  joinedCount,
  isConnected,
  isSubmitting,
  errorText,
  onSubmitJoin,
  onOpenPresenterPin,
}) => {
  const [nameInput, setNameInput] = useState<string>(initialName);
  const [selectedAvatar, setSelectedAvatar] = useState<BattleAvatarId>(initialAvatarId);
  const [localError, setLocalError] = useState<string>('');

  useEffect(() => {
    if (initialName && !nameInput) {
      setNameInput(initialName);
    }
  }, [initialName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validatePlayerName(nameInput);
    if (!check.valid) {
      setLocalError(check.error || 'يرجى إدخال اسم صالح.');
      return;
    }
    setLocalError('');
    await onSubmitJoin(check.cleaned, selectedAvatar);
  };

  const handleRandomizeAvatar = () => {
    const others = BATTLE_AVATARS.filter((a) => a.id !== selectedAvatar);
    const pick = others[Math.floor(Math.random() * others.length)]?.id ?? pickRandomAvatarId();
    setSelectedAvatar(pick);
  };

  const activeError = localError || errorText;

  return (
    <div className="flex-1 min-h-0 w-full flex items-center justify-center p-1.5 sm:p-3 overflow-y-auto no-scrollbar">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-gradient-to-b from-[#121628]/95 to-[#0b0e18]/98 border border-[#2d3658] p-3.5 sm:p-5 shadow-[0_0_40px_rgba(0,0,0,0.85)] space-y-3 sm:space-y-4 animate-fadeIn"
      >
        {/* Top Row: Title + Quick Presenter Unlock */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#151b30] border border-[#38BDF8]/40 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.2)] shrink-0">
              <Swords className="w-5 h-5 text-[#38BDF8]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-[#FFFFFF] leading-tight">
                انضم إلى معركة المعايير
              </h2>
              <p className="text-[11px] text-[#94A3B8] mt-0.5 flex items-center gap-1.5">
                <Users className="w-3 h-3 text-[#10B981] shrink-0" />
                <span>
                  {joinedCount !== null
                    ? `المنضمون الآن: ${joinedCount} لاعباً`
                    : 'سجّل اسمك وشخصيتك للمنافسة اللحظية (10 أسئلة)'}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPresenterPin}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#15192b] hover:bg-[#1e243d] border border-[#F59E0B]/50 text-[#F59E0B] text-[10.5px] font-bold cursor-pointer shrink-0"
          >
            <Lock className="w-3 h-3" />
            <span>دخول المُقدّم</span>
          </button>
        </div>

        {isReturningPlayer && (
          <div className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/35 px-3 py-1.5 text-[11px] font-bold text-[#A7F3D0] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
            <span>جولة جديدة بدأت — اضغط «انضم إلى المعركة» مباشرة بنفس اسمك وشخصيتك أو عدّلهما.</span>
          </div>
        )}

        {/* Name Input */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="battle-player-name" className="font-bold text-[#E2E8F0]">
              اسمك في لوحة الترتيب <span className="text-[#EF4444]">*</span>
            </label>
            <span dir="ltr" className="font-mono text-[10.5px] text-[#94A3B8] tabular-nums">
              {nameInput.trim().length}/{MAX_PLAYER_NAME_LENGTH}
            </span>
          </div>
          <input
            id="battle-player-name"
            type="text"
            maxLength={MAX_PLAYER_NAME_LENGTH}
            autoComplete="name"
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (localError) setLocalError('');
            }}
            placeholder="أدخل اسمك (حرفان على الأقل)..."
            className="w-full rounded-xl bg-[#08090d] border border-[#333c5e] focus:border-[#38BDF8] px-3.5 py-2.5 text-sm font-bold text-[#FFFFFF] placeholder:text-[#64748B] outline-none transition-colors"
          />
          {activeError && (
            <p className="text-[11px] font-bold text-[#F87171]">{activeError}</p>
          )}
        </div>

        {/* 5 Dark Fantasy Avatars Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#E2E8F0]">اختر شخصيتك (تم اختيار واحدة تلقائياً)</span>
            <button
              type="button"
              onClick={handleRandomizeAvatar}
              className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#38BDF8] hover:text-[#7DD3FC] cursor-pointer"
            >
              <Shuffle className="w-3 h-3" />
              <span>عشوائي</span>
            </button>
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {BATTLE_AVATARS.map((av) => {
              const isSelected = selectedAvatar === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setSelectedAvatar(av.id)}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#162038] scale-[1.03]'
                      : 'bg-[#0c0f19] border-[#242b45] hover:border-[#475569] opacity-80 hover:opacity-100'
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: av.accent,
                          boxShadow: `0 0 14px ${av.accent}44`,
                        }
                      : undefined
                  }
                >
                  <BattleAvatarSvg avatarId={av.id} className="w-10 h-10 sm:w-12 sm:h-12" />
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#E2E8F0] leading-tight text-center line-clamp-2">
                    {av.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit Join Button */}
        <button
          type="submit"
          disabled={isSubmitting || !isConnected}
          className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-gradient-to-l from-[#10B981] to-[#38BDF8] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 text-[#08090d] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-[0_0_22px_rgba(56,189,248,0.35)] cursor-pointer min-h-[44px]"
        >
          <UserCheck className="w-4 h-4 shrink-0" />
          <span>{isSubmitting ? 'جاري الانضمام...' : 'انضم إلى المعركة'}</span>
        </button>
      </form>
    </div>
  );
};

/* ============================================================================
   2. HOST LOBBY LIVE ROSTER (SHOWN TO PRESENTER IN LOBBY PHASE)
   ============================================================================ */
export const HostLobbyRoster: React.FC<{
  playersList: BattlePlayerProfile[];
}> = ({ playersList }) => {
  return (
    <div className="w-full max-w-2xl rounded-xl bg-[#111525]/90 border border-[#262f4d] px-2.5 py-2 flex flex-col gap-1.5 min-h-0 max-h-[125px] sm:max-h-[145px]">
      <div className="flex items-center justify-between text-[11px] sm:text-xs font-black shrink-0">
        <span className="inline-flex items-center gap-1.5 text-[#38BDF8]">
          <Users className="w-3.5 h-3.5 shrink-0" />
          <span>المنضمون: {playersList.length} لاعباً</span>
        </span>
        <span className="text-[10px] font-bold text-[#94A3B8]">
          {playersList.length === 0 ? 'بانتظار دخول الطلبة...' : 'تحديث فوري لحظي'}
        </span>
      </div>

      {playersList.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 overflow-y-auto pr-0.5 min-h-0">
          {playersList.map((p) => (
            <div
              key={p.voterId}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#171c30] border border-[#2d3658] text-[10.5px] sm:text-xs font-bold text-[#F8FAFC] max-w-[155px]"
            >
              <BattleAvatarSvg avatarId={p.avatarId} className="w-5 h-5" />
              <span className="truncate">{p.name}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-[11px] text-[#64748B] text-center py-2">
          سيظهر هنا اسم وصورة كل طالب فور انضمامه من جواله...
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   3. FINISHED LEADERBOARD PANEL (PODIUM TOP 3 + FULL SCROLLABLE 40+ TABLE)
   ============================================================================ */
export const FinishedLeaderboardPanel: React.FC<{
  battle: UnifiedBattleState;
  leaderboard: LeaderboardEntry[];
  currentVoterId: string;
  isPresenterUnlocked: boolean;
  isActionBusy: boolean;
  avgAccuracy: number;
  onRequestReset: () => void;
}> = ({
  battle,
  leaderboard,
  currentVoterId,
  isPresenterUnlocked,
  isActionBusy,
  avgAccuracy,
  onRequestReset,
}) => {
  const halfWaves = Math.floor(TOTAL_WAVES / 2);
  const resolvedFinalOutcome =
    battle.finalOutcome !== 'ongoing'
      ? battle.finalOutcome
      : battle.knightWins > halfWaves
      ? 'knight-win'
      : battle.knightWins < halfWaves
      ? 'book-win'
      : 'draw';

  const topThree = leaderboard.slice(0, 3);
  const myEntry = !isPresenterUnlocked
    ? leaderboard.find((e) => e.voterId === currentVoterId) ?? null
    : null;

  // Visual podium ordering: if 3 players -> [#2, #1 (center tall), #3]; otherwise [#1, #2] or [#1]
  const podiumOrder: LeaderboardEntry[] =
    topThree.length === 3
      ? [topThree[1], topThree[0], topThree[2]]
      : topThree;

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col gap-2 overflow-hidden animate-fadeIn">
      {/* Compact Battle Outcome Banner */}
      <div className="shrink-0 rounded-2xl bg-gradient-to-l from-[#12172a] via-[#101424] to-[#161228] border border-[#2c3557] px-3 py-2 sm:px-4 sm:py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {resolvedFinalOutcome === 'knight-win' ? (
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-[#F59E0B] shrink-0" />
          ) : resolvedFinalOutcome === 'draw' ? (
            <Scale className="w-5 h-5 sm:w-6 sm:h-6 text-[#38BDF8] shrink-0" />
          ) : (
            <Skull className="w-5 h-5 sm:w-6 sm:h-6 text-[#EF4444] shrink-0" />
          )}
          <div className="min-w-0">
            <h2 className="text-xs sm:text-base font-black text-[#FFFFFF] leading-tight truncate">
              {resolvedFinalOutcome === 'knight-win'
                ? 'انتصار CJ — بطل المعايير يقضي على Big Smoke!'
                : resolvedFinalOutcome === 'draw'
                ? `تعادل ملحمي! (${battle.knightWins} فوز لـ CJ مقابل ${battle.bookWins} لـ Big Smoke)`
                : 'فوز Big Smoke — زعيم الفوضى يحسم المعركة بالمضرب!'}
            </h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] sm:text-xs font-bold text-[#94A3B8] tabular-nums mt-0.5">
              <span>
                CJ: <strong className="text-[#10B981] font-mono">{battle.knightWins}/{TOTAL_WAVES}</strong> ({battle.knightHp} HP)
              </span>
              <span>
                Big Smoke: <strong className="text-[#F97316] font-mono">{battle.bookWins}/{TOTAL_WAVES}</strong> ({battle.bookHp} HP)
              </span>
              <span>
                الدقة: <strong className="text-[#38BDF8] font-mono">{avgAccuracy}%</strong>
              </span>
            </div>
          </div>
        </div>

        {isPresenterUnlocked && (
          <button
            type="button"
            disabled={isActionBusy}
            onClick={onRequestReset}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-l from-[#EF4444] to-[#A855F7] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 text-[#FFFFFF] text-[11px] sm:text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة تعيين اللعبة من الصفر (Reset)</span>
          </button>
        )}
      </div>

      {/* Top 3 Podium */}
      {podiumOrder.length > 0 && (
        <div
          className={`shrink-0 grid gap-1.5 sm:gap-2.5 items-end ${
            podiumOrder.length === 1
              ? 'grid-cols-1 max-w-xs mx-auto w-full'
              : podiumOrder.length === 2
              ? 'grid-cols-2 max-w-md mx-auto w-full'
              : 'grid-cols-3'
          }`}
        >
          {podiumOrder.map((entry) => {
            const isFirst = entry.rank === 1;
            const isSecond = entry.rank === 2;
            const isMe = entry.voterId === currentVoterId;

            const cardTheme = isFirst
              ? 'bg-gradient-to-b from-[#2b2109]/95 via-[#18140d] to-[#101320] border-[#F59E0B] shadow-[0_0_24px_rgba(245,158,11,0.28)] py-2.5 sm:py-3'
              : isSecond
              ? 'bg-gradient-to-b from-[#1d2433]/95 to-[#101320] border-[#CBD5E1]/75 py-2 sm:py-2.5'
              : 'bg-gradient-to-b from-[#291911]/95 to-[#101320] border-[#D97706]/75 py-2 sm:py-2.5';

            const badgeColor = isFirst
              ? 'bg-[#F59E0B] text-[#08090d]'
              : isSecond
              ? 'bg-[#CBD5E1] text-[#08090d]'
              : 'bg-[#D97706] text-[#08090d]';

            return (
              <div
                key={entry.voterId}
                className={`relative rounded-2xl border px-2 text-center flex flex-col items-center gap-1 min-w-0 ${cardTheme}`}
              >
                <div
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-black ${badgeColor}`}
                >
                  {isFirst ? (
                    <Crown className="w-3 h-3 shrink-0" />
                  ) : (
                    <Medal className="w-3 h-3 shrink-0" />
                  )}
                  <span>
                    {isFirst ? 'الأول' : isSecond ? 'الثاني' : 'الثالث'}
                  </span>
                </div>

                <BattleAvatarSvg
                  avatarId={entry.avatarId}
                  className={
                    isFirst
                      ? 'w-11 h-11 sm:w-14 sm:h-14'
                      : 'w-9 h-9 sm:w-11 sm:h-11'
                  }
                />

                <div className="w-full min-w-0 flex items-center justify-center gap-1">
                  <span className="text-[11px] sm:text-xs font-black text-[#FFFFFF] truncate">
                    {entry.name}
                  </span>
                  {isMe && (
                    <span className="text-[9px] font-black px-1 py-0.2 rounded bg-[#38BDF8] text-[#08090d] shrink-0">
                      أنت
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] font-mono font-black tabular-nums">
                  <span className="text-[#10B981]">{entry.correctCount} صح</span>
                  <span className="text-[#475569]">|</span>
                  <span className="text-[#EF4444]">{entry.wrongCount} خطأ</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Personal Rank Card for Student */}
      {myEntry && (
        <div className="shrink-0 rounded-xl bg-[#0e2033]/95 border border-[#38BDF8]/70 px-3 py-1.5 flex items-center justify-between gap-2 text-xs shadow-[0_0_14px_rgba(56,189,248,0.18)]">
          <div className="flex items-center gap-2 min-w-0">
            <BattleAvatarSvg avatarId={myEntry.avatarId} className="w-7 h-7" />
            <span className="font-black text-[#FFFFFF] truncate">
              ترتيبك: <strong className="text-[#38BDF8]">المركز {myEntry.rank}</strong> من{' '}
              <strong className="font-mono">{leaderboard.length}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-black tabular-nums shrink-0">
            <span className="text-[#10B981]">{myEntry.correctCount} صح</span>
            <span className="text-[#475569]">|</span>
            <span className="text-[#EF4444]">{myEntry.wrongCount} خطأ</span>
          </div>
        </div>
      )}

      {/* Full Scrollable Leaderboard Table (Supports 40+ Players Smoothly) */}
      <div className="flex-1 min-h-0 rounded-2xl bg-[#0e111b]/95 border border-[#252b44] flex flex-col overflow-hidden">
        <div className="shrink-0 flex items-center justify-between px-3 py-1.5 bg-[#141829] border-b border-[#252b44] text-[11px] font-black">
          <span className="flex items-center gap-1.5 text-[#E2E8F0]">
            <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>لوحة الترتيب الكاملة ({leaderboard.length} مشارك)</span>
          </span>
          <span className="text-[10px] font-bold text-[#94A3B8]">
            الترتيب: الأعلى صحة ← الأسرع استجابة
          </span>
        </div>

        {leaderboard.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-[#94A3B8] p-4 text-center">
            لم ينضم أي لاعبين مسجلين في هذه الجولة بعد.
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto">
            <table className="w-full table-fixed border-collapse text-right">
              <thead className="sticky top-0 z-10 bg-[#121626] border-b border-[#252b44] text-[10px] sm:text-[11px] font-black text-[#94A3B8]">
                <tr>
                  <th className="w-[14%] sm:w-[11%] py-1.5 px-2 text-center">#</th>
                  <th className="w-[50%] sm:w-[57%] py-1.5 px-2">اللاعب</th>
                  <th className="w-[18%] sm:w-[16%] py-1.5 px-1.5 text-center text-[#10B981]">
                    صحيحة
                  </th>
                  <th className="w-[18%] sm:w-[16%] py-1.5 px-1.5 text-center text-[#EF4444]">
                    خاطئة
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2338] text-[11px] sm:text-xs">
                {leaderboard.map((entry) => {
                  const isMe = entry.voterId === currentVoterId;
                  return (
                    <tr
                      key={entry.voterId}
                      className={
                        isMe
                          ? 'bg-[#38BDF8]/15 ring-1 ring-inset ring-[#38BDF8]/70 font-black'
                          : entry.rank <= 3
                          ? 'bg-[#151a2c]/70'
                          : 'hover:bg-[#141828]/60'
                      }
                    >
                      <td className="py-1.5 px-2 text-center font-mono font-black tabular-nums">
                        <span
                          className={
                            entry.rank === 1
                              ? 'text-[#F59E0B]'
                              : entry.rank === 2
                              ? 'text-[#CBD5E1]'
                              : entry.rank === 3
                              ? 'text-[#D97706]'
                              : 'text-[#94A3B8]'
                          }
                        >
                          #{entry.rank}
                        </span>
                      </td>
                      <td className="py-1.5 px-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <BattleAvatarSvg
                            avatarId={entry.avatarId}
                            className="w-6 h-6 sm:w-7 sm:h-7"
                          />
                          <span className="font-bold text-[#F8FAFC] truncate">
                            {entry.name}
                          </span>
                          {isMe && (
                            <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md bg-[#38BDF8] text-[#08090d] shrink-0">
                              (أنت)
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-1.5 px-1.5 text-center font-mono font-black text-[#10B981] tabular-nums">
                        {entry.correctCount}
                      </td>
                      <td className="py-1.5 px-1.5 text-center font-mono font-black text-[#EF4444] tabular-nums">
                        {entry.wrongCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
