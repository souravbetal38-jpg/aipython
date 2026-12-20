import React from 'react';
import {
  ArrowLeft,
  Code2,
  Flame,
  Gamepad2,
  GraduationCap,
  Settings,
  Star,
  Terminal,
  Trophy,
} from 'lucide-react';
import { LangMode, ScreenId, StudentProfile } from '../types';
import { LANG_LABELS } from './Bilingual';

interface AppShellProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  student: StudentProfile;
  streak: number;
  xp: number;
  lang: LangMode;
  onCycleLang: () => void;
  children: React.ReactNode;
}

interface NavItem {
  id: ScreenId;
  labelEn: string;
  labelHi: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', labelEn: 'Learn', labelHi: 'सीखें', icon: GraduationCap },
  { id: 'code', labelEn: 'Code', labelHi: 'अभ्यास', icon: Code2 },
  { id: 'arena', labelEn: 'Contest', labelHi: 'रैंक', icon: Trophy },
  { id: 'projects', labelEn: 'Projects', labelHi: 'पैक', icon: Gamepad2 },
  { id: 'settings', labelEn: 'Settings', labelHi: 'सेटिंग', icon: Settings },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AS';
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
}

export function AppShell({
  activeScreen,
  onNavigate,
  student,
  streak,
  xp,
  lang,
  onCycleLang,
  children,
}: AppShellProps) {
  const firstName = student.name.trim().split(/\s+/)[0] || 'Aarav';
  const currentTab: ScreenId = activeScreen === 'lab' ? 'projects' : activeScreen;

  const headerMeta: Record<
    Exclude<ScreenId, 'login'>,
    { title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }
  > = {
    home: {
      title: `नमस्ते, ${firstName}!`,
      subtitle: 'CodeShala · कोडशाला',
      icon: Terminal,
    },
    code: {
      title: 'Free Code Space',
      subtitle: 'मुफ़्त अभ्यास · Sandbox',
      icon: Terminal,
    },
    arena: {
      title: 'Daily Arena',
      subtitle: 'प्रतियोगिता · Ranks',
      icon: Trophy,
    },
    projects: {
      title: 'Projects',
      subtitle: 'मुफ़्त अभ्यास · Practice',
      icon: Terminal,
    },
    lab: {
      title: 'Project Lab',
      subtitle: 'Interactive Lab · लैब',
      icon: Gamepad2,
    },
    settings: {
      title: 'Settings',
      subtitle: 'सेटिंग्स · Themes',
      icon: Terminal,
    },
  };

  const meta = activeScreen === 'login' ? headerMeta.home : headerMeta[activeScreen];
  const HeaderIcon = meta.icon;
  const isLab = activeScreen === 'lab';

  return (
    <div className="cs-shell min-h-screen bg-background text-on-background flex flex-col lg:flex-row">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-surface border-r border-outline-variant lg:sticky lg:top-0 lg:h-screen">
        <div className="px-5 py-5 border-b border-outline-variant flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
            <Terminal className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-headline text-base font-bold text-on-surface leading-tight truncate">
              CodeShala
            </p>
            <p className="font-title text-xs text-on-surface-variant truncate">
              कोडशाला · Class 5–8
            </p>
          </div>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 p-3 flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-left font-label text-sm cursor-pointer ${
                  active
                    ? 'bg-primary-container text-on-primary-container font-bold'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-semibold'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={active ? 2.4 : 2} />
                <span className="truncate whitespace-nowrap">
                  {lang === 'hi' ? item.labelHi : item.labelEn}
                </span>
                {lang === 'both' && (
                  <span className="ml-auto font-title text-xs opacity-75 shrink-0">
                    {item.labelHi}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-outline-variant flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-on-saffron-container">
              <Flame className="w-4 h-4 text-saffron-deep" />
              {streak} day streak
            </span>
            <span className="inline-flex items-center gap-1.5 text-primary">
              <Star className="w-4 h-4" />
              {xp} XP
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="w-full p-2.5 rounded-xl bg-surface-container hover:bg-primary-container/70 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-primary text-on-primary font-headline text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(student.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-on-surface truncate leading-tight">
                {student.name}
              </p>
              <p className="text-xs text-on-surface-variant truncate">
                Class {student.cls} · Switch
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-8">
        {/* Sticky Top Header (Mobile shows full Stitch header; Desktop shows concise contextual bar) */}
        <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur-sm border-b border-outline-variant px-4 lg:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {isLab ? (
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                aria-label="Back to Projects"
                className="w-10 h-10 rounded-xl bg-surface-container text-on-surface-container flex items-center justify-center shrink-0 hover:bg-primary-container cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="lg:hidden w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                <HeaderIcon className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <p className="font-headline text-[15px] lg:text-base font-bold text-on-surface leading-tight truncate">
                {meta.title}
              </p>
              <p className="font-title text-[11px] lg:text-xs text-on-surface-variant truncate">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isLab && (
              <div className="lg:hidden flex items-center gap-2 text-xs font-semibold tabular-nums">
                <span className="inline-flex items-center gap-1 text-on-saffron-container">
                  <Flame className="w-3.5 h-3.5 text-saffron-deep" />
                  {streak}
                </span>
                <span className="text-outline-variant" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-primary">
                  <Star className="w-3.5 h-3.5" />
                  {xp}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onCycleLang}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-surface-container text-primary border border-outline-variant font-label text-xs font-bold whitespace-nowrap shrink-0 hover:bg-primary-container cursor-pointer"
            >
              {LANG_LABELS[lang]}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 lg:px-8 pt-5 lg:pt-7">
          {children}
        </main>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-sm border-t border-outline-variant px-1.5 py-1.5 grid grid-cols-5 gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer ${
                active
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
              <span className="font-label text-[10px] font-bold leading-tight text-center whitespace-nowrap">
                {lang === 'hi' ? item.labelHi : item.labelEn}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
