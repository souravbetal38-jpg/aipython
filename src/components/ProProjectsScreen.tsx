import React from 'react';
import {
  Bot,
  Crown,
  Grid3x3,
  Hand,
  PlayCircle,
  ScanFace,
  Smile,
} from 'lucide-react';
import { PRO_PACKS } from '../data/curriculum';
import { LabId, LangMode, ProPack } from '../types';
import { BiText } from './Bilingual';

interface ProProjectsScreenProps {
  lang: LangMode;
  onOpenLab: (labId?: LabId) => void;
  onOpenExample: (exampleKey: string) => void;
}

const PACK_ICONS: Record<ProPack['icon'], React.ComponentType<{ className?: string }>> = {
  grid: Grid3x3,
  hand: Hand,
  bot: Bot,
  face: ScanFace,
  smile: Smile,
  crown: Crown,
};

export function ProProjectsScreen({
  lang,
  onOpenLab,
  onOpenExample,
}: ProProjectsScreenProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Intro Banner */}
      <section className="bg-ai-sky border border-ai-sky-border rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h1 className="font-headline text-xl font-bold text-on-ai-sky">
            <BiText
              mode={lang}
              en="Practice Real-World Projects"
              hi="असली प्रोजेक्ट्स का अभ्यास (बिल्कुल मुफ़्त)"
              block
              hiClassName="text-base font-bold text-primary mt-0.5"
            />
          </h1>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed">
            Explore every interactive Game &amp; Logic Lab and all 200 steps of Coding Games completely free.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenLab('ttt')}
          className="self-start lg:self-center min-h-[42px] px-4 py-2 rounded-xl bg-primary text-on-primary font-label text-sm font-bold inline-flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer"
        >
          <PlayCircle className="w-4 h-4" />
          <span>
            <BiText mode={lang} en="Open Interactive Lab" hi="लैब खोलें" sep=" / " />
          </span>
        </button>
      </section>

      {/* Free Projects Grid */}
      <section
        aria-label="Practice Projects"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {PRO_PACKS.map((pack) => {
          const Icon = PACK_ICONS[pack.icon];
          const isFeatured = pack.tone === 'featured';

          if (isFeatured) {
            return (
              <article
                key={pack.id}
                className="bg-primary text-on-primary rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-label text-xs font-semibold text-primary-container">
                      {pack.subtitle}
                    </span>
                    <span className="font-label text-xs font-bold text-primary-container">
                      Free
                    </span>
                  </div>
                  <h2 className="font-headline text-lg font-bold leading-snug">
                    {pack.title}
                  </h2>
                  <p className="font-body text-sm text-primary-container leading-relaxed">
                    {pack.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenExample(pack.exampleKey ?? 'bus_ticket')}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-emerald-action text-on-emerald-action font-label text-sm font-bold hover:opacity-95 cursor-pointer"
                >
                  Open Step 6 in Sandbox
                </button>
              </article>
            );
          }

          const iconWrapClass =
            pack.tone === 'saffron'
              ? 'bg-saffron-container text-on-saffron-container'
              : pack.tone === 'emerald'
              ? 'bg-emerald-container text-on-emerald-container'
              : 'bg-primary-container text-on-primary-container';

          return (
            <article
              key={pack.id}
              className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconWrapClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-headline text-[15px] font-bold text-on-surface leading-snug">
                      {pack.title}
                    </h2>
                    <p className="font-label text-xs text-on-surface-variant mt-0.5">
                      {pack.subtitle}
                    </p>
                  </div>
                </div>
                <span className="font-label text-xs font-bold text-emerald-action shrink-0">
                  Free
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="font-body text-xs text-on-surface-variant">
                  {pack.description}
                </span>

                <button
                  type="button"
                  onClick={() => onOpenLab(pack.labId)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-primary text-on-primary font-label text-xs font-bold shrink-0 whitespace-nowrap hover:opacity-95 cursor-pointer"
                >
                  Open Lab
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
