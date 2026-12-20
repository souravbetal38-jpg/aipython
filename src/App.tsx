import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { ArenaScreen } from './components/ArenaScreen';
import { cycleLangMode } from './components/Bilingual';
import { CodeSpaceScreen } from './components/CodeSpaceScreen';
import { HomeScreen } from './components/HomeScreen';
import { LoginScreen } from './components/LoginScreen';
import { ProjectLabScreen } from './components/ProjectLabScreen';
import { ProProjectsScreen } from './components/ProProjectsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { CODE_EXAMPLES, DEFAULT_SANDBOX_CODE } from './data/curriculum';
import {
  AppPreferences,
  ArenaTab,
  ClassLevel,
  LabId,
  LangMode,
  ScreenId,
  StudentProfile,
  ThemeMode,
} from './types';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [arenaTab, setArenaTab] = useState<ArenaTab>('contest');
  const [activeLab, setActiveLab] = useState<LabId>('ttt');

  const [student, setStudent] = useState<StudentProfile>(() => {
    const name = (() => {
      try {
        return window.localStorage.getItem('codeshala_student') || 'Aarav Sharma';
      } catch {
        return 'Aarav Sharma';
      }
    })();
    const phone = (() => {
      try {
        return window.localStorage.getItem('codeshala_phone') || '+91 98765 43210';
      } catch {
        return '+91 98765 43210';
      }
    })();
    const cls = (() => {
      try {
        const parsed = Number(window.localStorage.getItem('codeshala_class'));
        return ([5, 6, 7, 8].includes(parsed) ? parsed : 6) as ClassLevel;
      } catch {
        return 6 as ClassLevel;
      }
    })();
    return { name, phone, cls, verified: true };
  });

  const [lang, setLang] = useState<LangMode>(() => {
    try {
      const saved = window.localStorage.getItem('codeshala_lang');
      if (saved === 'both' || saved === 'en' || saved === 'hi') return saved;
    } catch {
      // ignore
    }
    return 'both';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return window.localStorage.getItem('codeshala_theme') === 'cyberpunk'
        ? 'cyberpunk'
        : 'daylight';
    } catch {
      return 'daylight';
    }
  });

  const [xp, setXp] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('codeshala_xp'));
      return Number.isFinite(saved) && saved > 0 ? saved : 340;
    } catch {
      return 340;
    }
  });

  const [stepsCompleted, setStepsCompleted] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('codeshala_steps'));
      return Number.isFinite(saved) && saved > 0 ? Math.min(200, saved) : 3;
    } catch {
      return 3;
    }
  });

  const [contestSubmitted, setContestSubmitted] = useState<boolean>(() =>
    readStorage<boolean>('codeshala_contest_done', false)
  );

  const [preferences, setPreferences] = useState<AppPreferences>(() =>
    readStorage<AppPreferences>('codeshala_prefs', {
      easyStoryMethod: true,
      hindiErrorHints: true,
    })
  );

  const [sandboxCode, setSandboxCode] = useState<string>(DEFAULT_SANDBOX_CODE);
  const [sandboxOutput, setSandboxOutput] = useState<string>(
    'Total = 40\nNamaste CodeShala!'
  );
  const [sandboxStatus, setSandboxStatus] = useState<
    'Ready' | 'Success' | 'Hint' | '+15 XP'
  >('Ready');

  // Sync Cyberpunk theme class to <html> so all CSS variables update cleanly
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'cyberpunk') {
      root.classList.add('theme-cyberpunk');
    } else {
      root.classList.remove('theme-cyberpunk');
    }
    try {
      window.localStorage.setItem('codeshala_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem('codeshala_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem('codeshala_student', student.name);
      window.localStorage.setItem('codeshala_phone', student.phone);
      window.localStorage.setItem('codeshala_class', String(student.cls));
      window.localStorage.setItem('codeshala_verified', String(student.verified));
    } catch {
      // ignore
    }
  }, [student]);

  useEffect(() => {
    try {
      window.localStorage.setItem('codeshala_xp', String(xp));
    } catch {
      // ignore
    }
  }, [xp]);

  useEffect(() => {
    try {
      window.localStorage.setItem('codeshala_steps', String(stepsCompleted));
    } catch {
      // ignore
    }
  }, [stepsCompleted]);

  useEffect(() => {
    try {
      window.localStorage.setItem('codeshala_contest_done', JSON.stringify(contestSubmitted));
    } catch {
      // ignore
    }
  }, [contestSubmitted]);

  useEffect(() => {
    try {
      window.localStorage.setItem('codeshala_prefs', JSON.stringify(preferences));
    } catch {
      // ignore
    }
  }, [preferences]);

  function handleCycleLang() {
    setLang((prev) => cycleLangMode(prev));
  }

  function handleSelectClass(cls: ClassLevel) {
    setStudent((prev) => ({ ...prev, cls }));
  }

  function handleOpenExample(exampleKey: string) {
    const ex = CODE_EXAMPLES.find((item) => item.key === exampleKey);
    if (ex) {
      setSandboxCode(ex.code);
      setSandboxOutput(ex.expectedOut);
      setSandboxStatus('Success');
    }
    setActiveScreen('code');
  }

  function handleCompleteStep(): number {
    const nextSteps = Math.min(200, stepsCompleted + 1);
    setStepsCompleted(nextSteps);
    setXp((prev) => prev + 15);
    setSandboxStatus('+15 XP');
    return nextSteps;
  }

  function handleAwardContestXp() {
    setContestSubmitted(true);
    setXp((prev) => prev + 50);
  }

  function handleOpenLab(labId?: LabId) {
    if (labId) setActiveLab(labId);
    setActiveScreen('lab');
  }

  function handleEditInSandbox(code: string) {
    setSandboxCode(code);
    setSandboxOutput('Loaded from Project Lab — tap Run Code or explore the logic.');
    setSandboxStatus('Ready');
    setActiveScreen('code');
  }

  function handleTogglePreference(key: keyof AppPreferences) {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleOpenFeedback() {
    setArenaTab('feedback');
    setActiveScreen('arena');
  }

  if (activeScreen === 'login') {
    return (
      <LoginScreen
        lang={lang}
        onCycleLang={handleCycleLang}
        student={student}
        onCompleteLogin={(profile) => {
          setStudent(profile);
          setActiveScreen('home');
        }}
        onCancel={() => setActiveScreen('settings')}
      />
    );
  }

  return (
    <AppShell
      activeScreen={activeScreen}
      onNavigate={(screen) => setActiveScreen(screen)}
      student={student}
      streak={7}
      xp={xp}
      lang={lang}
      onCycleLang={handleCycleLang}
    >
      {activeScreen === 'home' && (
        <HomeScreen
          lang={lang}
          selectedClass={student.cls}
          onSelectClass={handleSelectClass}
          stepsCompleted={stepsCompleted}
          preferences={preferences}
          onOpenExample={handleOpenExample}
          onOpenCodeSpace={() => setActiveScreen('code')}
        />
      )}

      {activeScreen === 'code' && (
        <CodeSpaceScreen
          lang={lang}
          code={sandboxCode}
          onChangeCode={setSandboxCode}
          output={sandboxOutput}
          runStatus={sandboxStatus}
          onRunResult={(out, status) => {
            setSandboxOutput(out);
            setSandboxStatus(status);
          }}
          onCompleteStep={handleCompleteStep}
          preferences={preferences}
        />
      )}

      {activeScreen === 'arena' && (
        <ArenaScreen
          lang={lang}
          activeTab={arenaTab}
          onChangeTab={setArenaTab}
          student={student}
          xp={xp}
          streak={7}
          contestSubmitted={contestSubmitted}
          onAwardContestXp={handleAwardContestXp}
          preferences={preferences}
        />
      )}

      {activeScreen === 'projects' && (
        <ProProjectsScreen
          lang={lang}
          onOpenLab={handleOpenLab}
          onOpenExample={handleOpenExample}
        />
      )}

      {activeScreen === 'lab' && (
        <ProjectLabScreen
          lang={lang}
          activeLab={activeLab}
          onSelectLab={setActiveLab}
          student={student}
          onEditInSandbox={handleEditInSandbox}
        />
      )}

      {activeScreen === 'settings' && (
        <SettingsScreen
          lang={lang}
          student={student}
          theme={theme}
          onSelectTheme={setTheme}
          preferences={preferences}
          onTogglePreference={handleTogglePreference}
          onSwitchStudent={() => setActiveScreen('login')}
          onOpenProjects={() => setActiveScreen('projects')}
          onOpenFeedback={handleOpenFeedback}
        />
      )}
    </AppShell>
  );
}
