import {
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Lightbulb,
  Play,
  Target,
  TrafficCone,
} from 'lucide-react';
import { CLASS_STORIES, ROADMAP_STEPS } from '../data/curriculum';
import { AppPreferences, ClassLevel, LangMode } from '../types';
import { BiText } from './Bilingual';

interface HomeScreenProps {
  lang: LangMode;
  selectedClass: ClassLevel;
  onSelectClass: (cls: ClassLevel) => void;
  stepsCompleted: number;
  preferences: AppPreferences;
  onOpenExample: (exampleKey: string) => void;
  onOpenCodeSpace: () => void;
}

const CLASSES: ClassLevel[] = [5, 6, 7, 8];

export function HomeScreen({
  lang,
  selectedClass,
  onSelectClass,
  stepsCompleted,
  preferences,
  onOpenExample,
  onOpenCodeSpace,
}: HomeScreenProps) {
  const story = CLASS_STORIES[selectedClass];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column on Desktop: Class Track + Story Method */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        {/* Class 5, 6, 7, 8 Level Switcher */}
        <section aria-label="Class Level Selector" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="font-headline text-xl font-bold text-on-background">
              <BiText mode={lang} en="Class Track" hi="कक्षा चुनें" />
            </h1>
            <span className="font-label text-xs font-semibold text-primary truncate">
              {story.levelTag}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Class 5 to 8"
            className="grid grid-cols-4 gap-1 bg-surface-container p-1 rounded-xl"
          >
            {CLASSES.map((cls) => {
              const active = selectedClass === cls;
              return (
                <button
                  key={cls}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onSelectClass(cls)}
                  className={`min-h-[40px] rounded-lg font-label text-sm font-bold whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface hover:text-on-surface'
                  }`}
                >
                  Class {cls}
                </button>
              );
            })}
          </div>
        </section>

        {/* Easy Concept Teaching Story Card */}
        {preferences.easyStoryMethod ? (
          <section aria-label="Easy Concept Method">
            <article className="bg-ai-sky border border-ai-sky-border rounded-2xl p-5 flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-label font-bold text-primary inline-flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <BiText mode={lang} en="Easy Story Method" hi="आसान तरीका" />
                </span>
                <span className="font-label font-semibold text-on-surface-variant">
                  {story.badge} · {story.storyHint}
                </span>
              </div>

              <h2 className="font-headline text-lg font-bold text-on-ai-sky text-balance leading-snug">
                {story.title}
              </h2>

              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                {story.body}
              </p>

              <div className="bg-code-surface text-on-code-surface rounded-xl px-3.5 py-2.5 font-code text-xs">
                {story.codeSnippet}
              </div>

              <button
                type="button"
                onClick={onOpenCodeSpace}
                className="self-start min-h-[42px] px-4 py-2 rounded-xl bg-primary text-on-primary font-label text-sm font-bold inline-flex items-center gap-2 hover:opacity-95 cursor-pointer"
              >
                <Code2 className="w-4 h-4" />
                <span>
                  <BiText mode={lang} en="Try in Free Space" hi="कोड लिखें" sep=" / " />
                </span>
              </button>
            </article>
          </section>
        ) : (
          <section className="bg-surface border border-outline-variant rounded-2xl p-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-headline text-sm font-bold text-on-surface">
                Easy Story Method is hidden
              </p>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Turn it back on anytime in Settings.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCodeSpace}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-on-primary font-label text-xs font-bold shrink-0 cursor-pointer"
            >
              Open Sandbox
            </button>
          </section>
        )}

        {/* Quick Progress Strip on Desktop */}
        <section className="hidden lg:grid grid-cols-2 gap-3">
          <div className="bg-surface border border-outline-variant rounded-2xl p-4">
            <p className="text-xs font-semibold text-on-surface-variant">Completed Steps</p>
            <p className="font-headline text-2xl font-extrabold text-on-surface mt-1 tabular-nums">
              {stepsCompleted}
              <span className="text-sm font-semibold text-on-surface-variant"> / 200</span>
            </p>
            <div className="mt-2.5 h-2 rounded-full bg-surface-container overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-action transition-all duration-300"
                style={{ width: `${Math.min(100, (stepsCompleted / 200) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded-2xl p-4">
            <p className="text-xs font-semibold text-on-surface-variant">Interactive Labs</p>
            <p className="font-headline text-2xl font-extrabold text-on-surface mt-1 tabular-nums">
              6
              <span className="text-sm font-semibold text-on-surface-variant"> / 6</span>
            </p>
            <p className="text-xs text-emerald-action font-semibold mt-2.5">
              All 200 steps &amp; labs free
            </p>
          </div>
        </section>
      </div>

      {/* Right Column on Desktop: 200-Step Real-World Games Roadmap */}
      <section aria-label="200-Step Real-World Games" className="lg:col-span-7 flex flex-col gap-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-headline text-xl font-bold text-on-background">
              <BiText mode={lang} en="200-Step Coding Games" hi="200-स्टेप गेम्स" />
            </h2>
            <p className="font-label text-xs font-medium text-on-surface-variant mt-0.5">
              Real-world challenges · All 200 steps free
            </p>
          </div>
          <span className="font-code text-sm font-semibold text-emerald-action tabular-nums shrink-0">
            {stepsCompleted} / 200
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {ROADMAP_STEPS.map((step) => {
            const isCurrent = step.status === 'current';
            const isCompleted = step.status === 'completed';

            const iconNode =
              step.icon === 'check' ? (
                <Check className="w-5 h-5" strokeWidth={2.8} />
              ) : step.icon === 'cricket' ? (
                <Target className="w-5 h-5" />
              ) : step.icon === 'play' ? (
                <Play className="w-5 h-5 fill-current" />
              ) : (
                <TrafficCone className="w-5 h-5" />
              );

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onOpenExample(step.exampleKey)}
                className={`w-full text-left rounded-2xl p-4 flex items-center gap-4 cursor-pointer ${
                  isCurrent
                    ? 'bg-saffron-container border-2 border-saffron'
                    : 'bg-surface border border-outline-variant hover:bg-surface-container'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-action text-on-emerald-action border-b-4 border-on-emerald'
                      : isCurrent
                      ? 'bg-saffron text-on-saffron border-b-4 border-saffron-deep'
                      : 'bg-surface-container text-primary border border-outline-variant'
                  }`}
                >
                  {iconNode}
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className={`font-label text-xs font-bold ${
                      isCompleted
                        ? 'text-emerald-action'
                        : isCurrent
                        ? 'text-on-saffron-container'
                        : 'text-primary'
                    }`}
                  >
                    {step.stepLabel}
                  </p>
                  <p
                    className={`font-headline text-[15px] font-bold mt-0.5 text-balance ${
                      isCurrent ? 'text-on-saffron-container' : 'text-on-surface'
                    }`}
                  >
                    {step.title}
                  </p>
                </div>

                <ChevronRight
                  className={`w-5 h-5 shrink-0 ${
                    isCurrent ? 'text-on-saffron-container' : 'text-on-surface-variant'
                  }`}
                />
              </button>
            );
          })}

          {/* Steps 6–200 Open Access Card */}
          <article className="rounded-2xl p-5 flex flex-col gap-4 mt-1 bg-emerald-container text-on-emerald-container border border-emerald">
            <div className="flex flex-col gap-1.5">
              <p className="font-label text-xs font-bold inline-flex items-center gap-1.5 text-emerald-action">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Steps 6–200 · Free Access</span>
              </p>

              <h3 className="font-headline text-xl font-bold leading-tight">
                195 Real-World Games Included
              </h3>

              <p className="font-body text-sm leading-relaxed text-on-emerald-container/90">
                Jump into Bus Ticket Counter, Weather Alert, Farm Water Timer &amp; all 200 steps.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenExample('bus_ticket')}
              className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-action text-on-emerald-action font-label text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Steps 6–200 Now</span>
            </button>
          </article>
        </div>
      </section>
    </div>
  );
}
