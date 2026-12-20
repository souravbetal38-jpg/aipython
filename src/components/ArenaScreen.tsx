import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Mail,
  Trophy,
  Zap,
} from 'lucide-react';
import { BASE_LEADERBOARD, DEFAULT_CONTEST_CODE } from '../data/curriculum';
import {
  AppPreferences,
  ArenaTab,
  ClassLevel,
  LangMode,
  LeaderboardEntry,
  StudentProfile,
} from '../types';
import { runPythonLite } from '../utils/pythonLite';
import { BiText } from './Bilingual';

interface ArenaScreenProps {
  lang: LangMode;
  activeTab: ArenaTab;
  onChangeTab: (tab: ArenaTab) => void;
  student: StudentProfile;
  xp: number;
  streak: number;
  contestSubmitted: boolean;
  onAwardContestXp: () => void;
  preferences: AppPreferences;
}

const FB_TOPICS = ['New Example', 'Contest Idea', 'Bug Report', 'Other'] as const;

function formatTimer(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

export function ArenaScreen({
  lang,
  activeTab,
  onChangeTab,
  student,
  xp,
  streak,
  contestSubmitted,
  onAwardContestXp,
  preferences,
}: ArenaScreenProps) {
  const [contestCode, setContestCode] = useState(DEFAULT_CONTEST_CODE);
  const [contestError, setContestError] = useState<string | null>(null);
  const [contestOutput, setContestOutput] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(6 * 3600 + 42 * 60 + 18);

  const [boardFilter, setBoardFilter] = useState<'all' | ClassLevel>('all');
  const [fbTopic, setFbTopic] = useState<string>('New Example');
  const [fbMessage, setFbMessage] = useState('');
  const [fbSent, setFbSent] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const rankedEntries = useMemo<LeaderboardEntry[]>(() => {
    const firstName = student.name.trim().split(/\s+/)[0] || 'Aarav';
    const all: LeaderboardEntry[] = [
      ...BASE_LEADERBOARD,
      {
        id: 'user',
        name: `You (${firstName})`,
        shortName: firstName,
        cls: student.cls,
        streak,
        xp,
        isUser: true,
      },
    ];
    return all
      .filter((e) => boardFilter === 'all' || e.cls === boardFilter)
      .sort((a, b) => b.xp - a.xp);
  }, [student.name, student.cls, streak, xp, boardFilter]);

  const podium = useMemo(() => {
    const top = [...BASE_LEADERBOARD, { id: 'user', name: student.name, shortName: student.name.split(/\s+/)[0] || 'You', cls: student.cls, streak, xp, isUser: true }].sort(
      (a, b) => b.xp - a.xp
    );
    return {
      first: top[0],
      second: top[1],
      third: top[2],
    };
  }, [student.name, student.cls, streak, xp]);

  function handleSubmitContest() {
    const result = runPythonLite(contestCode, preferences.hindiErrorHints);
    setContestOutput(result.output);
    if (result.status === 'Hint') {
      setContestError(result.output);
      return;
    }
    if (result.output.includes('30')) {
      setContestError(null);
      if (!contestSubmitted) {
        onAwardContestXp();
      }
    } else {
      setContestError(
        `Your output was "${result.output}". Make sure it prints 30 (sum of 2 + 4 + 6 + 8 + 10).`
      );
    }
  }

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `CodeShala Feedback (${fbTopic}) - ${student.name || 'Student'} (Class ${student.cls})`
    );
    const body = encodeURIComponent(
      fbMessage.trim() || 'Hi Sourav, here is my feedback for CodeShala:'
    );
    return `mailto:souravbetalgod@gmail.com?subject=${subject}&body=${body}`;
  }, [fbTopic, fbMessage, student.name, student.cls]);

  return (
    <div className="flex flex-col gap-5">
      {/* 3-Way Tab Switcher: Contest | Leaderboard | Feedback */}
      <div
        role="tablist"
        aria-label="Arena Sections"
        className="grid grid-cols-3 gap-1 bg-surface-container p-1 rounded-xl max-w-xl"
      >
        {(
          [
            { id: 'contest', label: 'Contest' },
            { id: 'board', label: 'Leaderboard' },
            { id: 'feedback', label: 'Feedback' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onChangeTab(tab.id)}
              className={`min-h-[40px] px-3 rounded-lg font-label text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DAILY CHAMPIONSHIP CONTEST */}
      {activeTab === 'contest' && (
        <section
          aria-label="Daily Championship Contest"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          <div className="lg:col-span-5 flex flex-col gap-4">
            <article className="bg-primary text-on-primary rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-label text-xs font-bold text-primary-container">
                  <Zap className="w-4 h-4" />
                  Today's Championship
                </span>
                <span className="font-code text-xs font-semibold text-primary-container tabular-nums">
                  {formatTimer(secondsLeft)}
                </span>
              </div>

              <h1 className="font-headline text-2xl font-extrabold text-on-primary leading-tight">
                <BiText
                  mode={lang}
                  en="Daily Python Battle"
                  hi="दैनिक कोडिंग प्रतियोगिता"
                  block
                  hiClassName="text-base font-bold text-primary-container mt-1"
                />
              </h1>

              <p className="font-body text-sm text-primary-container leading-relaxed">
                Compete with 1,240+ students today! Solve the challenge to earn +50 XP and climb the Leaderboard.
              </p>
            </article>

            <div className="bg-ai-sky border border-ai-sky-border rounded-2xl p-5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-label font-bold text-primary">
                  Day 12 Challenge · +50 XP
                </span>
                <span className="font-label font-semibold text-emerald-action">
                  All Classes 5–8
                </span>
              </div>
              <p className="font-headline text-[15px] font-bold text-on-ai-sky leading-snug">
                Print the sum of even numbers from 2 to 10 (2 + 4 + 6 + 8 + 10 = 30)
              </p>
              <p className="font-title text-sm text-on-surface-variant">
                2 से 10 तक की सम संख्याओं का जोड़ (30) प्रिंट करें।
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="bg-code-surface text-on-code-surface rounded-2xl overflow-hidden border border-outline">
              <div className="px-4 py-2.5 border-b border-outline/40 flex items-center justify-between">
                <span className="font-code text-xs text-primary-container">
                  contest_entry.py
                </span>
                <span className="font-label text-xs font-semibold text-emerald">
                  Live Judging
                </span>
              </div>
              <div className="p-4">
                <textarea
                  rows={6}
                  value={contestCode}
                  onChange={(e) => setContestCode(e.target.value)}
                  spellCheck={false}
                  aria-label="Contest Python Code"
                  className="w-full bg-transparent border-0 p-0 font-code text-sm leading-relaxed text-on-code-surface focus:outline-none focus:ring-0 resize-y"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={contestSubmitted}
              onClick={handleSubmitContest}
              className={`w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-action text-on-emerald-action border-b-4 border-on-emerald font-label text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                contestSubmitted ? 'opacity-75 cursor-default' : 'active:translate-y-0.5'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>
                {contestSubmitted
                  ? 'Submitted · +50 XP Earned'
                  : 'Submit & Win +50 XP / सबमिट करें'}
              </span>
            </button>

            {contestError && (
              <div className="bg-saffron-container text-on-saffron-container border border-saffron rounded-2xl p-4 text-sm font-medium whitespace-pre-wrap">
                {contestError}
              </div>
            )}

            {contestSubmitted && (
              <div className="bg-emerald-container text-on-emerald-container border border-emerald rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <BadgeCheck className="w-6 h-6 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-headline text-sm font-bold">
                      Output: {contestOutput ?? 'Sum = 30'} · +50 XP!
                    </p>
                    <p className="text-xs opacity-90">
                      Your rank updated on today's Leaderboard.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeTab('board')}
                  className="px-3.5 py-2 rounded-lg bg-surface text-primary font-label text-xs font-bold shrink-0 cursor-pointer"
                >
                  View Rank
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 2: DAILY LEADERBOARD */}
      {activeTab === 'board' && (
        <section aria-label="Student Leaderboard" className="flex flex-col gap-5">
          <div className="flex items-baseline justify-between gap-3 flex-wrap">
            <div>
              <h2 className="font-headline text-xl font-bold text-on-background">
                <BiText mode={lang} en="Today's Leaderboard" hi="लीडरबोर्ड" />
              </h2>
              <p className="font-label text-xs text-on-surface-variant mt-0.5">
                Updated live every day · Top 3 win Gold Badges
              </p>
            </div>
            <span className="font-label text-xs font-bold text-on-saffron-container">
              Daily Rankings
            </span>
          </div>

          {/* Class Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(['all', 5, 6, 7, 8] as const).map((cls) => {
              const active = boardFilter === cls;
              return (
                <button
                  key={String(cls)}
                  type="button"
                  onClick={() => setBoardFilter(cls)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-lg font-label text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface text-on-surface border border-outline-variant hover:bg-surface-container'
                  }`}
                >
                  {cls === 'all' ? 'All' : `Class ${cls}`}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Top 3 Podium */}
            <div className="lg:col-span-5 grid grid-cols-3 gap-2.5">
              {podium.second && (
                <div className="bg-surface border border-outline-variant rounded-2xl p-3.5 flex flex-col items-center text-center gap-1 mt-3">
                  <span className="font-code text-xs font-bold text-on-surface-variant">#2</span>
                  <p className="font-headline text-sm font-bold text-on-surface truncate w-full">
                    {podium.second.shortName}
                  </p>
                  <p className="text-xs text-on-surface-variant">Class {podium.second.cls}</p>
                  <span className="font-code text-xs font-semibold text-primary tabular-nums mt-1">
                    {podium.second.xp} XP
                  </span>
                </div>
              )}

              {podium.first && (
                <div className="bg-saffron-container border-2 border-saffron rounded-2xl p-3.5 flex flex-col items-center text-center gap-1">
                  <span className="font-code text-xs font-extrabold text-on-saffron-container">
                    #1
                  </span>
                  <p className="font-headline text-sm font-bold text-on-saffron-container truncate w-full">
                    {podium.first.shortName}
                  </p>
                  <p className="text-xs text-on-saffron-container/80">Class {podium.first.cls}</p>
                  <span className="font-code text-xs font-bold text-on-saffron-container tabular-nums mt-1">
                    {podium.first.xp} XP
                  </span>
                </div>
              )}

              {podium.third && (
                <div className="bg-surface border border-outline-variant rounded-2xl p-3.5 flex flex-col items-center text-center gap-1 mt-3">
                  <span className="font-code text-xs font-bold text-on-surface-variant">#3</span>
                  <p className="font-headline text-sm font-bold text-on-surface truncate w-full">
                    {podium.third.shortName}
                  </p>
                  <p className="text-xs text-on-surface-variant">Class {podium.third.cls}</p>
                  <span className="font-code text-xs font-semibold text-primary tabular-nums mt-1">
                    {podium.third.xp} XP
                  </span>
                </div>
              )}
            </div>

            {/* Full Rankings Table */}
            <div className="lg:col-span-7 bg-surface border border-outline-variant rounded-2xl divide-y divide-outline-variant overflow-hidden">
              {rankedEntries.map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`p-4 flex items-center justify-between gap-3 ${
                    entry.isUser ? 'bg-primary-container/60' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 text-center font-code text-sm font-bold tabular-nums shrink-0 ${
                        entry.isUser ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`font-headline text-[15px] font-bold truncate ${
                          entry.isUser ? 'text-on-primary-container' : 'text-on-surface'
                        }`}
                      >
                        {entry.name}
                      </p>
                      <p
                        className={`text-xs truncate ${
                          entry.isUser
                            ? 'text-on-primary-container/80'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        Class {entry.cls} · {entry.streak}-day streak
                      </p>
                    </div>
                  </div>
                  <span className="font-code text-sm font-bold text-primary tabular-nums shrink-0">
                    {entry.xp} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: DIRECT FEEDBACK */}
      {activeTab === 'feedback' && (
        <section
          aria-label="Send Feedback"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          <div className="lg:col-span-5 bg-ai-sky border border-ai-sky-border rounded-2xl p-5 flex flex-col gap-2">
            <h2 className="font-headline text-xl font-bold text-on-ai-sky">
              <BiText mode={lang} en="Send Feedback" hi="सुझाव भेजें" />
            </h2>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              Your message goes directly to{' '}
              <strong className="text-primary font-semibold">souravbetalgod@gmail.com</strong>.
              Tell us what examples or games you want next!
            </p>
          </div>

          <div className="lg:col-span-7 bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-bold text-on-surface">
                Topic / विषय
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {FB_TOPICS.map((topic) => {
                  const active = fbTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setFbTopic(topic)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg font-label text-xs font-bold cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container text-on-surface-container border border-outline-variant hover:bg-primary-container/60'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex flex-col gap-2">
              <span className="font-label text-sm font-bold text-on-surface">
                Your Message / आपका संदेश
              </span>
              <textarea
                rows={4}
                value={fbMessage}
                onChange={(e) => setFbMessage(e.target.value)}
                placeholder="Write your suggestion or feedback here..."
                className="w-full px-4 py-3 rounded-xl bg-background text-on-background border border-outline-variant font-body text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <a
              href={mailtoHref}
              onClick={() => setFbSent(true)}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container font-label text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Email souravbetalgod@gmail.com</span>
            </a>

            {fbSent && (
              <div className="bg-emerald-container text-on-emerald-container border border-emerald rounded-xl p-3.5 flex items-center gap-2.5 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <p>Opening your mail app to send to souravbetalgod@gmail.com!</p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
