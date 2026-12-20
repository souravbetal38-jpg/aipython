export interface PythonRunResult {
  output: string;
  status: 'Success' | 'Hint';
}

type PyValue = string | number | boolean;

function splitArgs(raw: string): string[] {
  const args: string[] = [];
  let current = '';
  let quote: string | null = null;
  let depth = 0;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      current += ch;
      if (ch === quote && raw[i - 1] !== '\\') {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      if (current.trim()) args.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) args.push(current.trim());
  return args;
}

function evalExpr(raw: string, vars: Record<string, PyValue>): PyValue {
  const expr = raw.trim();
  if (!expr) return '';

  // Direct quoted string
  if (
    (expr.startsWith('"') && expr.endsWith('"') && expr.indexOf('"', 1) === expr.length - 1) ||
    (expr.startsWith("'") && expr.endsWith("'") && expr.indexOf("'", 1) === expr.length - 1)
  ) {
    return expr.slice(1, -1);
  }

  // Boolean / numeric literal
  if (expr === 'True') return true;
  if (expr === 'False') return false;
  if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);

  // Variable lookup
  if (/^[a-zA-Z_]\w*$/.test(expr) && expr in vars) {
    return vars[expr];
  }

  // round(val, digits)
  const roundMatch = expr.match(/^round\((.+)\)$/);
  if (roundMatch) {
    const parts = splitArgs(roundMatch[1]);
    const v = Number(evalExpr(parts[0], vars));
    const digits = parts[1] !== undefined ? Number(evalExpr(parts[1], vars)) : 0;
    if (!Number.isNaN(v)) {
      return Number(v.toFixed(Math.max(0, digits))).toFixed(Math.max(0, digits));
    }
  }

  // Simple JS-safe arithmetic & comparison evaluation using substituted vars
  let replaced = expr
    .replace(/\band\b/g, '&&')
    .replace(/\bor\b/g, '||')
    .replace(/\bnot\b/g, '!');

  // Replace identifiers outside quotes
  const tokens = replaced.match(/"[^"]*"|'[^']*'|[^\s"'()+\-*/%<>=!&|,]+|[\s()+\-*/%<>=!&|,]/g);
  if (!tokens) return expr;

  replaced = tokens
    .map((tok) => {
      if ((tok.startsWith('"') && tok.endsWith('"')) || (tok.startsWith("'") && tok.endsWith("'"))) {
        return tok;
      }
      if (/^[a-zA-Z_]\w*$/.test(tok) && tok in vars) {
        const val = vars[tok];
        return typeof val === 'string' ? JSON.stringify(val) : String(val);
      }
      return tok;
    })
    .join('');

  try {
    // Only allow safe expression characters (strings, numbers, math, comparisons)
    const strippedStrings = replaced.replace(/"[^"]*"|'[^']*'/g, '""');
    if (/^[0-9\s+\-*/%().<>=!&|"',]+$/.test(strippedStrings)) {
      // eslint-disable-next-line no-new-func
      const fn = new Function(`"use strict"; return (${replaced});`);
      const res = fn();
      if (typeof res === 'number' || typeof res === 'string' || typeof res === 'boolean') {
        return res;
      }
    }
  } catch {
    // fall through
  }

  return expr.replace(/^["']|["']$/g, '');
}

function formatPyValue(val: PyValue): string {
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  return String(val);
}

function getIndent(line: string): number {
  const match = line.match(/^(\s*)/);
  return match ? match[1].replace(/\t/g, '  ').length : 0;
}

function hasUnbalancedQuotes(line: string): boolean {
  let doubleCount = 0;
  let singleCount = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '#' && doubleCount % 2 === 0 && singleCount % 2 === 0) break;
    if (line[i] === '"' && singleCount % 2 === 0 && line[i - 1] !== '\\') doubleCount++;
    if (line[i] === "'" && doubleCount % 2 === 0 && line[i - 1] !== '\\') singleCount++;
  }
  return doubleCount % 2 !== 0 || singleCount % 2 !== 0;
}

export function runPythonLite(code: string, hindiHints = true): PythonRunResult {
  const lines = code.split('\n');

  // Step 1: Beginner-friendly syntax lint checks
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t || t.startsWith('#')) continue;

    if (/^prnt\s*\(/i.test(t) || /^pint\s*\(/i.test(t)) {
      const en = `Line ${i + 1}: Did you mean print(...)?`;
      const hi = `\nहिंदी संकेत: शायद आप print(...) लिखना चाहते थे!`;
      return { output: hindiHints ? en + hi : en, status: 'Hint' };
    }

    if (hasUnbalancedQuotes(t)) {
      const en = `Line ${i + 1}: Missing closing quote (").`;
      const hi = `\nहिंदी संकेत: आप (") बंद करना भूल गए हैं!`;
      return { output: hindiHints ? en + hi : en, status: 'Hint' };
    }

    const openParens = (t.match(/\(/g) || []).length;
    const closeParens = (t.match(/\)/g) || []).length;
    if (openParens > closeParens) {
      const en = `Line ${i + 1}: Missing closing bracket ).`;
      const hi = `\nहिंदी संकेत: ब्रैकेट ) बंद करना भूल गए हैं!`;
      return { output: hindiHints ? en + hi : en, status: 'Hint' };
    }
  }

  // Step 2: Execute simple Python subset
  const vars: Record<string, PyValue> = {};
  const outputs: string[] = [];
  const maxSteps = 500;
  let steps = 0;

  function execBlock(start: number, end: number, baseIndent: number) {
    let i = start;
    while (i < end && steps < maxSteps) {
      steps++;
      const rawLine = lines[i];
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        i++;
        continue;
      }

      const indent = getIndent(rawLine);
      if (indent < baseIndent) break;

      // for var in range(...)
      const forMatch = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\((.+)\)\s*:$/);
      if (forMatch) {
        const varName = forMatch[1];
        const rArgs = splitArgs(forMatch[2]).map((a) => Number(evalExpr(a, vars)));
        let rStart = 0;
        let rEnd = 0;
        let rStep = 1;
        if (rArgs.length === 1) {
          rEnd = rArgs[0];
        } else if (rArgs.length >= 2) {
          rStart = rArgs[0];
          rEnd = rArgs[1];
          if (rArgs.length >= 3) rStep = rArgs[2];
        }

        let bodyEnd = i + 1;
        while (bodyEnd < end) {
          const bt = lines[bodyEnd].trim();
          if (!bt || bt.startsWith('#')) {
            bodyEnd++;
            continue;
          }
          if (getIndent(lines[bodyEnd]) > indent) {
            bodyEnd++;
          } else {
            break;
          }
        }

        if (rStep > 0) {
          for (let v = rStart; v < rEnd && steps < maxSteps; v += rStep) {
            vars[varName] = v;
            execBlock(i + 1, bodyEnd, indent + 1);
          }
        } else if (rStep < 0) {
          for (let v = rStart; v > rEnd && steps < maxSteps; v += rStep) {
            vars[varName] = v;
            execBlock(i + 1, bodyEnd, indent + 1);
          }
        }

        i = bodyEnd;
        continue;
      }

      // if / elif / else chain
      const ifMatch = trimmed.match(/^if\s+(.+):$/);
      if (ifMatch) {
        const branches: { cond: string | null; start: number; end: number }[] = [];
        let cursor = i;

        while (cursor < end) {
          const ct = lines[cursor].trim();
          if (!ct || ct.startsWith('#')) {
            cursor++;
            continue;
          }
          const ci = getIndent(lines[cursor]);
          if (ci !== indent) break;

          const mIf = cursor === i ? ct.match(/^if\s+(.+):$/) : null;
          const mElif = cursor > i ? ct.match(/^elif\s+(.+):$/) : null;
          const mElse = cursor > i ? ct.match(/^else\s*:$/) : null;

          if (!mIf && !mElif && !mElse) break;

          let bEnd = cursor + 1;
          while (bEnd < end) {
            const bt = lines[bEnd].trim();
            if (!bt || bt.startsWith('#')) {
              bEnd++;
              continue;
            }
            if (getIndent(lines[bEnd]) > indent) {
              bEnd++;
            } else {
              break;
            }
          }

          branches.push({
            cond: mElse ? null : (mIf ? mIf[1] : mElif![1]),
            start: cursor + 1,
            end: bEnd,
          });
          cursor = bEnd;
          if (mElse) break;
        }

        for (const branch of branches) {
          if (branch.cond === null || Boolean(evalExpr(branch.cond, vars))) {
            execBlock(branch.start, branch.end, indent + 1);
            break;
          }
        }
        i = cursor;
        continue;
      }

      // Augmented assignment (+=, -=)
      const augMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*(\+=|-=)\s*(.+)$/);
      if (augMatch) {
        const name = augMatch[1];
        const op = augMatch[2];
        const delta = Number(evalExpr(augMatch[3], vars));
        const prev = Number(vars[name] ?? 0);
        vars[name] = op === '+=' ? prev + delta : prev - delta;
        i++;
        continue;
      }

      // Assignment (x = expr)
      const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=(?!=)\s*(.+)$/);
      if (assignMatch) {
        const name = assignMatch[1];
        vars[name] = evalExpr(assignMatch[2], vars);
        i++;
        continue;
      }

      // print(...)
      const printMatch = trimmed.match(/^print\((.*)\)$/);
      if (printMatch) {
        const args = splitArgs(printMatch[1]);
        const lineOut = args.map((a) => formatPyValue(evalExpr(a, vars))).join(' ');
        outputs.push(lineOut);
        i++;
        continue;
      }

      i++;
    }
  }

  execBlock(0, lines.length, 0);

  return {
    output: outputs.length ? outputs.join('\n') : 'Code executed cleanly (0 errors).',
    status: 'Success',
  };
}
