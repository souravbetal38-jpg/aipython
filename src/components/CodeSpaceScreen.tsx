import React, { useMemo, useRef, useState } from 'react';
import {
  Bot,
  Bus,
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCheck,
  CloudLightning,
  Copy,
  Droplets,
  Gamepad2,
  Grid3x3,
  HelpCircle,
  PiggyBank,
  Play,
  ReceiptText,
  Search,
  Sigma,
  Trash2,
  Zap,
} from 'lucide-react';
import { CODE_EXAMPLES } from '../data/curriculum';
import { AppPreferences, ClassLevel, CodeExample, LangMode } from '../types';
import { runPythonLite } from '../utils/pythonLite';
import { BiText } from './Bilingual';

interface CodeSpaceScreenProps {
  lang: LangMode;
  code: string;
  onChangeCode: (next: string) => void;
  output: string;
  runStatus: 'Ready' | 'Success' | 'Hint' | '+15 XP';
  onRunResult: (output: string, status: 'Ready' | 'Success' | 'Hint') => void;
  onCompleteStep: () => number;
  preferences: AppPreferences;
}

const EXAMPLE_ICONS: Record<
  CodeExample['icon'],
  React.ComponentType<{ className?: string }>
> = {
  calculate: Calculator,
  functions: Sigma,
  receipt: ReceiptText,
  bot: Bot,
  gamepad: Gamepad2,
  savings: PiggyBank,
  grading: ClipboardCheck,
  grid: Grid3x3,
  bolt: Zap,
  quiz: HelpCircle,
  bus: Bus,
  weather: CloudLightning,
  water: Droplets,
};

const QUICK_SNIPPETS = [
  { label: 'print()', insert: 'print(" ")' },
  { label: '=', insert: ' = ' },
  { label: '+', insert: ' + ' },
  { label: 'if:', insert: 'if x > 5:\n  ' },
  { label: 'for', insert: 'for i in range(5):\n  ' },
  { label: '" "', insert: '" "' },
];

export function CodeSpaceScreen({
  lang,
  code,
  onChangeCode,
  output,
  runStatus,
  onRunResult,
  onCompleteStep,
  preferences,
}: CodeSpaceScreenProps) {
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState<'all' | ClassLevel>('all');
  const [copied, setCopied] = useState(false);
  const [stepBanner, setStepBanner] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const filteredExamples = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CODE_EXAMPLES.filter((ex) => {
      const clsMatch = classFilter === 'all' || ex.cls === classFilter;
      const textMatch =
        !q ||
        ex.title.toLowerCase().includes(q) ||
        ex.subtitle.toLowerCase().includes(q) ||
        ex.kicker.toLowerCase().includes(q);
      return clsMatch && textMatch;
    });
  }, [search, classFilter]);

  function handleRun() {
    const matched = CODE_EXAMPLES.find((ex) => ex.code.trim() === code.trim());
    if (matched) {
      onRunResult(matched.expectedOut, 'Success');
      return;
    }
    const result = runPythonLite(code, preferences.hindiErrorHints);
    onRunResult(result.output, result.status);
  }

  function handleLoadExample(ex: CodeExample) {
    onChangeCode(ex.code);
    onRunResult(ex.expectedOut, 'Success');
    if (textareaRef.current) {
      textareaRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function handleInsertSnippet(snippet: string) {
    const area = textareaRef.current;
    if (!area) {
      onChangeCode(code + (code.endsWith('\n') ? '' : '\n') + snippet);
      return;
    }
    const start = area.selectionStart ?? code.length;
    const end = area.selectionEnd ?? code.length;
    const next = code.slice(0, start) + snippet + code.slice(end);
    onChangeCode(next);
    requestAnimationFrame(() => {
      area.focus();
      const pos = start + snippet.length;
      area.setSelectionRange(pos, pos);
    });
  }

  function handleCopy() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleClear() {
    onChangeCode('print("Hello Python!")');
    onRunResult('Ready to run...', 'Ready');
  }

  function handleCompleteStep() {
    const updatedSteps = onCompleteStep();
    setStepBanner(`Step ${updatedSteps}/200 Saved · +15 XP`);
    setTimeout(() => setStepBanner(null), 2400);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Editor + Run + Output Console */}
      <div className="lg:col-span-6 flex flex-col gap-4 lg:sticky lg:top-20">
        <section
          aria-label="Free Python Code Sandbox"
          className="bg-code-surface text-on-code-surface rounded-2xl overflow-hidden border border-outline"
        >
          <div className="px-4 py-2.5 border-b border-outline/40 flex items-center justify-between gap-3">
            <span className="font-code text-xs font-medium text-primary-container">
              sandbox.py
            </span>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-primary-container hover:underline cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 text-saffron hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
              <span className="text-emerald font-label hidden sm:inline">Python 3</span>
            </div>
          </div>

          <div className="p-4">
            <textarea
              ref={textareaRef}
              rows={10}
              value={code}
              onChange={(e) => onChangeCode(e.target.value)}
              spellCheck={false}
              aria-label="Write any Python code"
              className="w-full bg-transparent border-0 p-0 font-code text-sm leading-relaxed text-on-code-surface focus:outline-none focus:ring-0 resize-y"
            />
          </div>

          <div className="bg-code-toolbar px-3 py-2.5 border-t border-outline/40 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_SNIPPETS.map((sn, idx) => (
              <button
                key={sn.label}
                type="button"
                onClick={() => handleInsertSnippet(sn.insert)}
                className={`min-h-[36px] px-3 rounded-lg font-code text-xs font-medium shrink-0 cursor-pointer ${
                  idx === 0
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface text-on-surface hover:bg-surface-container'
                }`}
              >
                {sn.label}
              </button>
            ))}
          </div>
        </section>

        {/* Primary Run CTA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleRun}
            className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-action text-on-emerald-action border-b-4 border-on-emerald font-label text-sm font-bold inline-flex items-center justify-center gap-2 active:translate-y-0.5 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              <BiText mode={lang} en="Run Code" hi="चलाएं" sep=" / " />
            </span>
          </button>

          <button
            type="button"
            onClick={handleCompleteStep}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-primary-container text-on-primary-container border border-outline-variant font-label text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
            <span className="truncate">
              {stepBanner ?? 'Mark Step Complete (+15 XP)'}
            </span>
          </button>
        </div>

        {/* Output Console */}
        <section
          aria-label="Output Console"
          className="bg-surface border border-outline-variant rounded-2xl p-4 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-on-surface-variant">
              Output Console · परिणाम
            </span>
            <span
              className={`font-label text-xs font-bold ${
                runStatus === 'Hint'
                  ? 'text-saffron-deep'
                  : 'text-emerald-action'
              }`}
            >
              {runStatus}
            </span>
          </div>
          <pre className="font-code text-sm text-on-surface whitespace-pre-wrap leading-relaxed min-h-[52px]">
            {output}
          </pre>
        </section>
      </div>

      {/* Right Column: Example Codes Library */}
      <section aria-label="Example Codes Library" className="lg:col-span-6 flex flex-col gap-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="font-headline text-xl font-bold text-on-background">
            <BiText mode={lang} en="Example Codes" hi="उदाहरण कोड" />
          </h1>
          <span className="font-label text-xs font-semibold text-primary shrink-0 whitespace-nowrap">
            {filteredExamples.length} examples · Tap to Load
          </span>
        </div>

        {/* Search Input */}
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search examples (e.g. bill, quiz, 10-line)..."
            aria-label="Search examples"
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-surface text-on-surface border border-outline-variant font-body text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Class Filter Segmented Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(['all', 5, 6, 7, 8] as const).map((cls) => {
            const active = classFilter === cls;
            return (
              <button
                key={String(cls)}
                type="button"
                onClick={() => setClassFilter(cls)}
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

        {/* Examples List */}
        {filteredExamples.length === 0 ? (
          <div className="bg-surface border border-outline-variant rounded-2xl p-8 text-center">
            <p className="font-headline text-sm font-bold text-on-surface">
              No matching examples found
            </p>
            <p className="text-xs text-on-surface-variant mt-1">
              Try clearing your search or selecting All classes.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5">
            {filteredExamples.map((ex) => {
              const Icon = EXAMPLE_ICONS[ex.icon];
              const isLoaded = code.trim() === ex.code.trim();
              const kickerColor =
                ex.kickerTone === 'emerald'
                  ? 'text-emerald-action'
                  : ex.kickerTone === 'saffron'
                  ? 'text-on-saffron-container'
                  : 'text-primary';

              return (
                <button
                  key={ex.key}
                  type="button"
                  onClick={() => handleLoadExample(ex)}
                  className={`w-full text-left rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer ${
                    isLoaded
                      ? 'bg-primary-container/60 border border-primary'
                      : 'bg-surface border border-outline-variant hover:bg-surface-container'
                  }`}
                >
                  <div className="min-w-0">
                    <span className={`font-label text-xs font-semibold ${kickerColor}`}>
                      {ex.kicker}
                    </span>
                    <p className="font-headline text-[15px] font-bold text-on-surface mt-0.5 leading-snug">
                      {ex.title}
                    </p>
                    <p className="font-body text-xs text-on-surface-variant mt-0.5">
                      {ex.subtitle}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-surface-container text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
