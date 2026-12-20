import { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  RotateCcw,
  ScanFace,
  Send,
} from 'lucide-react';
import { LAB_ORDER, LAB_PROJECTS } from '../data/curriculum';
import { LabId, LangMode, StudentProfile } from '../types';
import { BiText } from './Bilingual';

interface ProjectLabScreenProps {
  lang: LangMode;
  activeLab: LabId;
  onSelectLab: (id: LabId) => void;
  student: StudentProfile;
  onEditInSandbox: (code: string) => void;
}

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: (string | null)[]): { winner: string | null; line: number[] } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: null, line: [] };
}

type RpsMove = 'Rock' | 'Paper' | 'Scissor';

const HAPPY_WORDS = ['won', 'happy', 'great', 'fun', 'khush', 'smile', 'love', 'good', 'best'];
const SAD_WORDS = ['lost', 'sad', 'cry', 'upset', 'udas', 'tired', 'bad', 'fail'];

function analyzeEmotion(sentence: string) {
  const words = sentence.toLowerCase().split(/\s+/).filter(Boolean);
  const happyHits: string[] = [];
  const sadHits: string[] = [];

  for (const raw of words) {
    const w = raw.replace(/[!.,?]/g, '');
    if (HAPPY_WORDS.includes(w)) happyHits.push(w);
    else if (SAD_WORDS.includes(w)) sadHits.push(w);
  }

  if (happyHits.length > sadHits.length) {
    return { label: 'Happy / खुश', confidence: 94, matched: happyHits };
  }
  if (sadHits.length > happyHits.length) {
    return { label: 'Sad / उदास', confidence: 89, matched: sadHits };
  }
  return { label: 'Neutral / सामान्य', confidence: 75, matched: [] };
}

function getBotReply(question: string): string {
  const q = question.toLowerCase().trim();
  if (q.includes('bye')) return 'अलविदा! Keep practicing in CodeShala!';
  if (q.includes('loop')) return 'A loop repeats tasks! Example: for i in range(5): print(i)';
  if (q.includes('var')) return 'A variable is a labeled box storing a value: milk = 5';
  if (q.includes('if')) return 'if-else helps Python decide: if marks >= 33: print("Pass")';
  if (q.includes('hello') || q.includes('hi') || q.includes('namaste')) {
    return 'नमस्ते! Ask me about "loop", "variable", or "if".';
  }
  return 'Great question! Try asking about loop, variable, if, or hello.';
}

export function ProjectLabScreen({
  lang,
  activeLab,
  onSelectLab,
  student,
  onEditInSandbox,
}: ProjectLabScreenProps) {
  const meta = LAB_PROJECTS[activeLab];
  const firstName = student.name.trim().split(/\s+/)[0] || 'Aarav';

  // 1. Tic Tac Toe State
  const [board, setBoard] = useState<(string | null)[]>([
    'X',
    'O',
    null,
    null,
    'X',
    null,
    null,
    null,
    null,
  ]);
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const { winner, line: winLine } = checkWinner(board);
  const isDraw = !winner && board.every(Boolean);

  // 2. Rock Paper Scissor State
  const [rpsScore, setRpsScore] = useState({ you: 0, cpu: 0 });
  const [rpsResult, setRpsResult] = useState('Tap a move to play vs Python CPU!');

  // 3. AI Chatbot State
  const [botInput, setBotInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ from: 'bot' | 'user'; text: string }[]>([
    { from: 'bot', text: 'Guru Bot: नमस्ते! Ask me "loop", "variable", "if", or "hello".' },
  ]);

  // 4. Face Recogniser State
  const [detectedIdx, setDetectedIdx] = useState(0);
  const faceSamples = [
    { name: firstName, box: '[121, 80, 201, 199]', diff: 2, confidence: '98.4%' },
    { name: 'Priya', box: '[116, 79, 196, 194]', diff: 4, confidence: '96.0%' },
  ];
  const activeFace = faceSamples[detectedIdx];

  // 5. Emotion Checker State
  const [emoText, setEmoText] = useState('I won the cricket match!');
  const [emoResult, setEmoResult] = useState(() => analyzeEmotion('I won the cricket match!'));

  // Code copy feedback
  const [copied, setCopied] = useState(false);

  function handleTTTClick(idx: number) {
    if (board[idx] || winner) return;
    const next = [...board];
    next[idx] = turn;
    setBoard(next);
    setTurn(turn === 'X' ? 'O' : 'X');
  }

  function resetTTT() {
    setBoard(Array(9).fill(null));
    setTurn('X');
  }

  function playRPS(move: RpsMove) {
    const opts: RpsMove[] = ['Rock', 'Paper', 'Scissor'];
    const cpu = opts[Math.floor(Math.random() * 3)];
    if (move === cpu) {
      setRpsResult(`You: ${move} | CPU: ${cpu} -> Draw!`);
      return;
    }
    const wins: Record<RpsMove, RpsMove> = {
      Rock: 'Scissor',
      Paper: 'Rock',
      Scissor: 'Paper',
    };
    if (wins[move] === cpu) {
      setRpsScore((prev) => ({ ...prev, you: prev.you + 1 }));
      setRpsResult(`You: ${move} | CPU: ${cpu} -> You Win!`);
    } else {
      setRpsScore((prev) => ({ ...prev, cpu: prev.cpu + 1 }));
      setRpsResult(`You: ${move} | CPU: ${cpu} -> CPU Wins!`);
    }
  }

  function handleAskBot() {
    const msg = botInput.trim();
    if (!msg) return;
    const reply = getBotReply(msg);
    setChatHistory((prev) => [
      ...prev.slice(-4),
      { from: 'user', text: msg },
      { from: 'bot', text: `Guru Bot: ${reply}` },
    ]);
    setBotInput('');
  }

  function runEmotion(text: string) {
    setEmoText(text);
    setEmoResult(analyzeEmotion(text));
  }

  function handleCopyCode() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(meta.code).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Project Switcher Tabs */}
      <section
        aria-label="Choose Pro Project"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
      >
        {LAB_ORDER.map((id) => {
          const active = id === activeLab;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectLab(id)}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg font-label text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface text-on-surface border border-outline-variant hover:bg-surface-container'
              }`}
            >
              {LAB_PROJECTS[id].chipLabel}
            </button>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live Interactive Stage */}
        <section
          aria-label="Interactive Preview"
          className="lg:col-span-5 bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-4"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="font-headline text-xl font-bold text-on-surface">{meta.title}</h1>
            <span className="font-label text-xs font-bold shrink-0 text-emerald-action">
              Free Interactive Lab
            </span>
          </div>

          {/* 1. Tic Tac Toe */}
          {activeLab === 'ttt' && (
            <div className="flex flex-col items-center gap-4">
              <div className="grid grid-cols-3 gap-2 w-56">
                {board.map((cell, idx) => {
                  const isWinCell = winLine.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleTTTClick(idx)}
                      className={`h-16 rounded-xl font-headline text-2xl font-extrabold border cursor-pointer ${
                        isWinCell
                          ? 'bg-emerald-container text-on-emerald-container border-emerald'
                          : 'bg-surface-container text-primary border-outline-variant hover:bg-primary-container/60'
                      }`}
                    >
                      {cell}
                    </button>
                  );
                })}
              </div>

              <div className="w-full flex items-center justify-between text-xs font-semibold">
                <span className="text-on-surface-variant">
                  {winner
                    ? `Winner: ${winner}!`
                    : isDraw
                    ? 'Match Draw!'
                    : `Turn: ${turn} · Tap any box`}
                </span>
                <button
                  type="button"
                  onClick={resetTTT}
                  className="inline-flex items-center gap-1 text-primary hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* 2. Rock Paper Scissor */}
          {activeLab === 'rps' && (
            <div className="flex flex-col gap-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant tabular-nums">
                <span>You: {rpsScore.you}</span>
                <span>CPU: {rpsScore.cpu}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['Rock', 'Paper', 'Scissor'] as RpsMove[]).map((move) => (
                  <button
                    key={move}
                    type="button"
                    onClick={() => playRPS(move)}
                    className="min-h-[48px] rounded-xl bg-surface-container text-on-surface-container font-label text-sm font-bold border border-outline-variant hover:bg-primary hover:text-on-primary cursor-pointer"
                  >
                    {move}
                  </button>
                ))}
              </div>
              <p className="font-body text-sm text-on-ai-sky bg-ai-sky border border-ai-sky-border rounded-xl p-3.5">
                {rpsResult}
              </p>
            </div>
          )}

          {/* 3. AI Chatbot */}
          {activeLab === 'bot' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
                {chatHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      item.from === 'bot'
                        ? 'bg-ai-sky border border-ai-sky-border text-on-ai-sky self-start'
                        : 'bg-primary text-on-primary self-end'
                    }`}
                  >
                    {item.text}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={botInput}
                  onChange={(e) => setBotInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAskBot();
                  }}
                  placeholder="Type: loop, variable, if..."
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-background text-on-background border border-outline-variant font-body text-sm focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleAskBot}
                  aria-label="Send message"
                  className="min-h-[44px] px-4 rounded-xl bg-primary text-on-primary font-label text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </div>
            </div>
          )}

          {/* 4. Face Recogniser */}
          {activeLab === 'face' && (
            <div className="flex flex-col items-center gap-3.5 bg-code-surface text-on-code-surface rounded-xl p-5">
              <div className="w-32 h-32 rounded-2xl border-2 border-cyber-cyan flex items-center justify-center">
                <ScanFace className="w-14 h-14 text-cyber-cyan" strokeWidth={1.6} />
              </div>
              <div className="text-center">
                <p className="font-code text-sm font-medium text-cyber-cyan tabular-nums">
                  Face Detected: {activeFace.name} ({activeFace.confidence})
                </p>
                <p className="font-code text-xs text-on-code-surface/70 mt-1 tabular-nums">
                  Box: {activeFace.box} · distance = {activeFace.diff}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetectedIdx((prev) => (prev + 1) % faceSamples.length)}
                className="min-h-[38px] px-4 py-1.5 rounded-lg bg-cyber-cyan text-on-cyber-cyan font-label text-xs font-bold cursor-pointer"
              >
                Scan Next Student
              </button>
            </div>
          )}

          {/* 5. Emotion Checker */}
          {activeLab === 'emo' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => runEmotion('I won the cricket match!')}
                  className="min-h-[36px] px-3.5 rounded-lg bg-emerald-container text-on-emerald-container font-label text-xs font-bold cursor-pointer"
                >
                  Cricket Win
                </button>
                <button
                  type="button"
                  onClick={() => runEmotion('I lost my notebook')}
                  className="min-h-[36px] px-3.5 rounded-lg bg-saffron-container text-on-saffron-container font-label text-xs font-bold cursor-pointer"
                >
                  Lost Book
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={emoText}
                  onChange={(e) => setEmoText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') runEmotion(emoText);
                  }}
                  placeholder="Type a sentence..."
                  className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-background text-on-background border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => runEmotion(emoText)}
                  className="min-h-[42px] px-4 rounded-xl bg-primary text-on-primary font-label text-xs font-bold cursor-pointer"
                >
                  Check
                </button>
              </div>

              <div className="bg-ai-sky border border-ai-sky-border rounded-xl p-3.5 flex flex-col gap-1">
                <p className="font-headline text-sm font-bold text-on-ai-sky">
                  Emotion: {emoResult.label} ({emoResult.confidence}%)
                </p>
                <p className="font-code text-xs text-on-surface-variant">
                  {emoResult.matched.length > 0
                    ? `Matched words: ${emoResult.matched.join(', ')}`
                    : 'No happy/sad keywords found'}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Guided Python Code */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <section
            aria-label="Guided Python Code"
            className="bg-code-surface text-on-code-surface rounded-2xl overflow-hidden border border-outline"
          >
            <div className="px-4 py-2.5 border-b border-outline/40 flex items-center justify-between gap-2">
              <span className="font-code text-xs text-primary-container">
                {meta.fileName}
              </span>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 text-primary-container hover:underline cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <span className="text-emerald font-label">Guided Code</span>
              </div>
            </div>
            <pre className="p-4 font-code text-xs sm:text-sm leading-relaxed text-on-code-surface whitespace-pre-wrap overflow-x-auto max-h-[420px]">
              {meta.code}
            </pre>
          </section>

          <button
            type="button"
            onClick={() => onEditInSandbox(meta.code)}
            className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-action text-on-emerald-action border-b-4 border-on-emerald font-label text-sm font-bold inline-flex items-center justify-center gap-2 active:translate-y-0.5 cursor-pointer"
          >
            <Code2 className="w-4 h-4" />
            <span>
              <BiText
                mode={lang}
                en="Edit in Free Code Space"
                hi="अभ्यास करें"
                sep=" / "
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
