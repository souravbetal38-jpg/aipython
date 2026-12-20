import { LangMode } from '../types';

export const LANG_LABELS: Record<LangMode, string> = {
  both: 'EN + हिं',
  en: 'English',
  hi: 'हिंदी',
};

export function cycleLangMode(current: LangMode): LangMode {
  if (current === 'both') return 'en';
  if (current === 'en') return 'hi';
  return 'both';
}

interface BiTextProps {
  mode: LangMode;
  en: string;
  hi: string;
  sep?: string;
  block?: boolean;
  hiClassName?: string;
}

export function BiText({
  mode,
  en,
  hi,
  sep = ' · ',
  block = false,
  hiClassName = '',
}: BiTextProps) {
  if (mode === 'en') return <>{en}</>;
  if (mode === 'hi') return <span className={`font-title ${hiClassName}`}>{hi}</span>;
  if (block) {
    return (
      <>
        <span>{en}</span>
        <span className={`block font-title ${hiClassName}`}>{hi}</span>
      </>
    );
  }
  return (
    <>
      <span>{en}</span>
      <span aria-hidden="true">{sep}</span>
      <span className={`font-title ${hiClassName}`}>{hi}</span>
    </>
  );
}
