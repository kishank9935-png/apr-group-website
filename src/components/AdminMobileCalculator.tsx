'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Delete } from 'lucide-react';
import {
  type CalcOperator,
  calculateBinaryOp,
  cleanCalcFloat,
  computePercentageValue,
} from '@/lib/calculator';

type Operator = CalcOperator;

function formatNumberDisplay(raw: string): string {
  if (raw === 'Error') return 'Error';
  if (raw.endsWith('.')) {
    const intPart = raw.slice(0, -1);
    const num = Number(intPart);
    return Number.isFinite(num) ? `${num.toLocaleString('en-IN')}.` : raw;
  }
  const [, decPart] = raw.split('.');
  const num = Number(raw);
  if (!Number.isFinite(num)) return 'Error';
  if (raw.includes('.')) {
    const [intStr] = raw.split('.');
    const intFormatted = Number(intStr).toLocaleString('en-IN');
    return `${intStr.startsWith('-') && intFormatted === '0' ? '-0' : intFormatted}.${decPart}`;
  }
  return num.toLocaleString('en-IN', { maximumFractionDigits: 10 });
}

const calculateBinary = calculateBinaryOp;
const cleanFloat = cleanCalcFloat;

/**
 * General-purpose smartphone-style calculator for Admin Dashboard use.
 * Completely independent from Property Bazaar pricing and commission tools.
 */
export default function AdminMobileCalculator() {
  const [display, setDisplay] = useState('0');
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [expression, setExpression] = useState('');
  const [lastRepeat, setLastRepeat] = useState<{ op: Operator; operand: number } | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const clearAll = useCallback(() => {
    setDisplay('0');
    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(false);
    setExpression('');
    setLastRepeat(null);
  }, []);

  const inputDigit = useCallback(
    (digit: string) => {
      if (display === 'Error') {
        setDisplay(digit);
        setStoredValue(null);
        setOperator(null);
        setWaitingForOperand(false);
        setExpression('');
        setLastRepeat(null);
        return;
      }

      if (waitingForOperand) {
        setDisplay(digit);
        setWaitingForOperand(false);
      } else {
        setDisplay((prev) => {
          if (prev === '0') return digit;
          if (prev === '-0') return `-${digit}`;
          if (prev.replace(/[-.]/g, '').length >= 14) return prev;
          return prev + digit;
        });
      }
      setLastRepeat(null);
    },
    [display, waitingForOperand]
  );

  const inputDecimal = useCallback(() => {
    if (display === 'Error') {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }
    setDisplay((prev) => (prev.includes('.') ? prev : `${prev}.`));
  }, [display, waitingForOperand]);

  const backspace = useCallback(() => {
    if (display === 'Error' || waitingForOperand) {
      setDisplay('0');
      setWaitingForOperand(false);
      return;
    }
    setDisplay((prev) => {
      if (prev.length <= 1 || (prev.length === 2 && prev.startsWith('-'))) return '0';
      return prev.slice(0, -1);
    });
  }, [display, waitingForOperand]);

  const toggleSign = useCallback(() => {
    if (display === 'Error' || display === '0') return;
    setDisplay((prev) => (prev.startsWith('-') ? prev.slice(1) : `-${prev}`));
  }, [display]);

  const applyPercent = useCallback(() => {
    if (display === 'Error') return;
    const current = Number(display);
    if (!Number.isFinite(current)) return;

    setDisplay(computePercentageValue(current, storedValue, operator));
    setWaitingForOperand(false);
  }, [display, operator, storedValue]);

  const chooseOperator = useCallback(
    (nextOp: Operator) => {
      if (display === 'Error') return;
      const current = Number(display);
      if (!Number.isFinite(current)) return;

      if (storedValue === null) {
        setStoredValue(current);
        setExpression(`${cleanFloat(current)} ${nextOp}`);
      } else if (operator && !waitingForOperand) {
        const res = calculateBinary(storedValue, operator, current);
        if (res === 'Error') {
          setDisplay('Error');
          setStoredValue(null);
          setOperator(null);
          setExpression('');
          setWaitingForOperand(true);
          return;
        }
        const cleaned = cleanFloat(res);
        setStoredValue(Number(cleaned));
        setDisplay(cleaned);
        setExpression(`${cleaned} ${nextOp}`);
      } else {
        setExpression(`${cleanFloat(storedValue)} ${nextOp}`);
      }

      setOperator(nextOp);
      setWaitingForOperand(true);
      setLastRepeat(null);
    },
    [display, operator, storedValue, waitingForOperand]
  );

  const evaluateEquals = useCallback(() => {
    if (display === 'Error') return;
    const current = Number(display);
    if (!Number.isFinite(current)) return;

    if (storedValue !== null && operator) {
      const res = calculateBinary(storedValue, operator, current);
      if (res === 'Error') {
        setDisplay('Error');
        setStoredValue(null);
        setOperator(null);
        setExpression('');
        setWaitingForOperand(true);
        return;
      }
      const cleaned = cleanFloat(res);
      const expr = `${cleanFloat(storedValue)} ${operator} ${cleanFloat(current)} =`;
      setHistory((prev) => [`${expr} ${cleaned}`, ...prev].slice(0, 5));
      setExpression(expr);
      setDisplay(cleaned);
      setLastRepeat({ op: operator, operand: current });
      setStoredValue(null);
      setOperator(null);
      setWaitingForOperand(true);
    } else if (lastRepeat) {
      const res = calculateBinary(current, lastRepeat.op, lastRepeat.operand);
      if (res === 'Error') {
        setDisplay('Error');
        setExpression('');
        return;
      }
      const cleaned = cleanFloat(res);
      const expr = `${cleanFloat(current)} ${lastRepeat.op} ${cleanFloat(lastRepeat.operand)} =`;
      setHistory((prev) => [`${expr} ${cleaned}`, ...prev].slice(0, 5));
      setExpression(expr);
      setDisplay(cleaned);
      setWaitingForOperand(true);
    }
  }, [display, lastRepeat, operator, storedValue]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        inputDigit(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        inputDecimal();
      } else if (e.key === '+') {
        e.preventDefault();
        chooseOperator('+');
      } else if (e.key === '-') {
        e.preventDefault();
        chooseOperator('−');
      } else if (e.key === '*') {
        e.preventDefault();
        chooseOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        chooseOperator('÷');
      } else if (e.key === '%') {
        e.preventDefault();
        applyPercent();
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        evaluateEquals();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (e.key === 'Escape' || e.key === 'Delete') {
        e.preventDefault();
        clearAll();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    applyPercent,
    backspace,
    chooseOperator,
    clearAll,
    evaluateEquals,
    inputDecimal,
    inputDigit,
  ]);

  const formattedDisplay = formatNumberDisplay(display);
  const displaySizeClass =
    formattedDisplay.length > 13
      ? 'text-2xl sm:text-3xl'
      : formattedDisplay.length > 9
      ? 'text-3xl sm:text-4xl'
      : 'text-4xl sm:text-5xl';

  return (
    <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      {/* Smartphone Calculator Body */}
      <div className="md:col-span-7 flex justify-center">
        <div
          className="w-full max-w-[340px] rounded-[2.25rem] bg-slate-950 p-5 shadow-2xl border-4 border-slate-800 select-none"
          role="region"
          aria-label="Calculator"
        >
          {/* Speaker Notch / Header */}
          <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold uppercase tracking-widest mb-3 px-1">
            <span>Calculator</span>
            <span className="w-10 h-1 rounded-full bg-slate-800 inline-block" />
            <span>Keyboard Ready</span>
          </div>

          {/* Display Screen */}
          <div className="rounded-2xl bg-slate-900/90 px-4 py-5 mb-4 min-h-[116px] flex flex-col justify-end text-right overflow-hidden border border-slate-800">
            <div className="text-xs text-slate-400 font-mono min-h-[18px] truncate mb-1" data-testid="calc-expression">
              {expression || '\u00A0'}
            </div>
            <div
              className={`${displaySizeClass} font-light text-white tracking-tight tabular-nums truncate`}
              data-testid="calc-display"
            >
              {formattedDisplay}
            </div>
          </div>

          {/* Keypad Grid */}
          <div className="grid grid-cols-4 gap-3">
            <button
              type="button"
              onClick={clearAll}
              className="h-14 rounded-2xl bg-slate-300 hover:bg-slate-200 active:scale-95 text-slate-900 font-bold text-lg transition"
            >
              AC
            </button>
            <button
              type="button"
              onClick={backspace}
              aria-label="Delete"
              className="h-14 rounded-2xl bg-slate-300 hover:bg-slate-200 active:scale-95 text-slate-900 font-bold text-lg flex items-center justify-center transition"
            >
              <Delete className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={applyPercent}
              className="h-14 rounded-2xl bg-slate-300 hover:bg-slate-200 active:scale-95 text-slate-900 font-bold text-lg transition"
            >
              %
            </button>
            <button
              type="button"
              onClick={() => chooseOperator('÷')}
              className={`h-14 rounded-2xl font-bold text-2xl transition active:scale-95 ${
                operator === '÷' && waitingForOperand
                  ? 'bg-white text-amber-600'
                  : 'bg-amber-500 hover:bg-amber-400 text-white'
              }`}
            >
              ÷
            </button>

            {['7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => inputDigit(d)}
                className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold text-xl transition"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => chooseOperator('×')}
              className={`h-14 rounded-2xl font-bold text-2xl transition active:scale-95 ${
                operator === '×' && waitingForOperand
                  ? 'bg-white text-amber-600'
                  : 'bg-amber-500 hover:bg-amber-400 text-white'
              }`}
            >
              ×
            </button>

            {['4', '5', '6'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => inputDigit(d)}
                className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold text-xl transition"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => chooseOperator('−')}
              className={`h-14 rounded-2xl font-bold text-2xl transition active:scale-95 ${
                operator === '−' && waitingForOperand
                  ? 'bg-white text-amber-600'
                  : 'bg-amber-500 hover:bg-amber-400 text-white'
              }`}
            >
              −
            </button>

            {['1', '2', '3'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => inputDigit(d)}
                className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold text-xl transition"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => chooseOperator('+')}
              className={`h-14 rounded-2xl font-bold text-2xl transition active:scale-95 ${
                operator === '+' && waitingForOperand
                  ? 'bg-white text-amber-600'
                  : 'bg-amber-500 hover:bg-amber-400 text-white'
              }`}
            >
              +
            </button>

            <button
              type="button"
              onClick={toggleSign}
              className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-semibold text-lg transition"
            >
              +/−
            </button>
            <button
              type="button"
              onClick={() => inputDigit('0')}
              className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold text-xl transition"
            >
              0
            </button>
            <button
              type="button"
              onClick={inputDecimal}
              className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold text-2xl transition"
            >
              .
            </button>
            <button
              type="button"
              onClick={evaluateEquals}
              className="h-14 rounded-2xl bg-[#168C91] hover:bg-[#1aa6ac] active:scale-95 text-white font-bold text-2xl transition"
            >
              =
            </button>
          </div>
        </div>
      </div>

      {/* Recent Calculations & Shortcuts Side Card */}
      <div className="md:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-extrabold text-[#123B68]">Admin Utility Calculator</h2>
          <p className="text-xs text-slate-500 mt-1">
            General-purpose smartphone calculator for quick everyday math. (Separate from the Deals &amp; Commission Calculator.)
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase text-slate-500">Recent Calculations</h3>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-[11px] font-bold text-[#2785A8] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-slate-400 bg-slate-50 rounded-xl p-3 border border-slate-100">
              No calculations yet. Click buttons or type on your keyboard.
            </p>
          ) : (
            <div className="space-y-1.5">
              {history.map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="text-xs font-mono bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-[#123B68]"
                >
                  {item}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
          <div className="font-bold text-[#123B68]">Keyboard Shortcuts</div>
          <div><code className="font-mono">0–9</code>, <code className="font-mono">.</code> — Digits &amp; Decimal</div>
          <div><code className="font-mono">+ - * / %</code> — Operators &amp; Percentage</div>
          <div><code className="font-mono">Enter / =</code> — Calculate · <code className="font-mono">Backspace</code> — Delete · <code className="font-mono">Esc</code> — AC</div>
        </div>
      </div>
    </div>
  );
}
