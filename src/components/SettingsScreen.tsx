import { Sun, Zap } from 'lucide-react';
import { AppPreferences, LangMode, StudentProfile, ThemeMode } from '../types';
import { BiText } from './Bilingual';

interface SettingsScreenProps {
  lang: LangMode;
  student: StudentProfile;
  theme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  preferences: AppPreferences;
  onTogglePreference: (key: keyof AppPreferences) => void;
  onSwitchStudent: () => void;
  onOpenProjects: () => void;
  onOpenFeedback: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AS';
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
}

export function SettingsScreen({
  lang,
  student,
  theme,
  onSelectTheme,
  preferences,
  onTogglePreference,
  onSwitchStudent,
  onOpenProjects,
  onOpenFeedback,
}: SettingsScreenProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Profile + Theme Switcher */}
      <div className="lg:col-span-6 flex flex-col gap-5">
        {/* Student Profile Block */}
        <section
          aria-label="Student Profile"
          className="bg-surface border border-outline-variant rounded-2xl p-5 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-lg font-extrabold shrink-0">
              {getInitials(student.name)}
            </div>
            <div className="min-w-0">
              <h1 className="font-headline text-base font-bold text-on-surface truncate">
                {student.name}
              </h1>
              <p className="font-label text-xs text-on-surface-variant truncate mt-0.5">
                Class {student.cls} · CodeShala Learner
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSwitchStudent}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-surface-container text-on-surface-container font-label text-xs font-bold shrink-0 hover:bg-primary-container cursor-pointer"
          >
            Switch
          </button>
        </section>

        {/* Theme Switcher (including Cyberpunk Neon!) */}
        <section aria-label="App Themes" className="flex flex-col gap-3">
          <h2 className="font-headline text-xl font-bold text-on-background">
            <BiText mode={lang} en="App Theme" hi="थीम चुनें" />
          </h2>

          <div className="grid grid-cols-1 gap-3">
            {/* Daylight Theme */}
            <button
              type="button"
              onClick={() => onSelectTheme('daylight')}
              className={`text-left rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer ${
                theme === 'daylight'
                  ? 'bg-surface border-2 border-primary'
                  : 'bg-surface border border-outline-variant hover:bg-surface-container'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                  <Sun className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-headline text-[15px] font-bold text-on-surface">
                    CodeShala Daylight
                  </p>
                  <p className="font-label text-xs text-on-surface-variant">
                    Warm Indigo &amp; Saffron (Default)
                  </p>
                </div>
              </div>
              <span
                className={`font-label text-xs font-bold shrink-0 ${
                  theme === 'daylight' ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                {theme === 'daylight' ? 'Active' : 'Switch'}
              </span>
            </button>

            {/* Cyberpunk Neon Theme */}
            <button
              type="button"
              onClick={() => onSelectTheme('cyberpunk')}
              className={`text-left bg-cyber-bg text-on-cyber-bg rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer ${
                theme === 'cyberpunk'
                  ? 'border-2 border-cyber-cyan'
                  : 'border border-cyber-cyan/60 hover:border-cyber-cyan'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-cyber-pink text-on-cyber-pink flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-headline text-[15px] font-bold text-cyber-cyan">
                    Cyberpunk Neon
                  </p>
                  <p className="font-label text-xs text-on-cyber-surface/80">
                    Dark Neon Cyan &amp; Magenta Grid
                  </p>
                </div>
              </div>
              <span className="font-label text-xs font-bold text-cyber-yellow shrink-0">
                {theme === 'cyberpunk' ? 'Active' : 'Preview'}
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Right Column: Preferences + Shortcuts */}
      <div className="lg:col-span-6 flex flex-col gap-4">
        <section
          aria-label="Learning Preferences"
          className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-4"
        >
          <h2 className="font-headline text-base font-bold text-on-surface">
            <BiText mode={lang} en="Learning Preferences" hi="पढ़ाई की सेटिंग" />
          </h2>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-body text-sm font-semibold text-on-surface">
                Easy Story Method
              </p>
              <p className="font-label text-xs text-on-surface-variant">
                Show kitchen &amp; cricket analogies on Home
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.easyStoryMethod}
              onChange={() => onTogglePreference('easyStoryMethod')}
              className="w-5 h-5 rounded accent-primary cursor-pointer"
            />
          </label>

          <div className="h-px bg-outline-variant" />

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-body text-sm font-semibold text-on-surface">
                Hindi Error Hints
              </p>
              <p className="font-label text-xs text-on-surface-variant">
                Explain syntax errors in simple Hindi
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.hindiErrorHints}
              onChange={() => onTogglePreference('hindiErrorHints')}
              className="w-5 h-5 rounded accent-primary cursor-pointer"
            />
          </label>
        </section>

        <section
          aria-label="Project Labs"
          className="bg-surface border border-outline-variant rounded-2xl p-5 flex items-center justify-between gap-3"
        >
          <div>
            <p className="font-headline text-[15px] font-bold text-on-surface">
              Project Labs
            </p>
            <p className="font-label text-xs text-on-surface-variant mt-0.5">
              All 6 games &amp; logic labs included free
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenProjects}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-on-primary font-label text-xs font-bold shrink-0 cursor-pointer"
          >
            Open
          </button>
        </section>

        <section
          aria-label="Feedback"
          className="bg-surface border border-outline-variant rounded-2xl p-5 flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="font-headline text-[15px] font-bold text-on-surface">
              Feedback / सुझाव
            </p>
            <p className="font-label text-xs text-on-surface-variant truncate mt-0.5">
              Direct to souravbetalgod@gmail.com
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenFeedback}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-primary-container text-on-primary-container font-label text-xs font-bold shrink-0 cursor-pointer"
          >
            Send
          </button>
        </section>
      </div>
    </div>
  );
}
