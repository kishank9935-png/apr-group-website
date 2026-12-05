export type CalcOperator = '+' | '−' | '×' | '÷';

export function cleanCalcFloat(val: number): string {
  if (!Number.isFinite(val)) return 'Error';
  const rounded = Number(val.toPrecision(12));
  return String(rounded);
}

export function calculateBinaryOp(a: number, op: CalcOperator, b: number): number | 'Error' {
  switch (op) {
    case '+':
      return a + b;
    case '−':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      return b === 0 ? 'Error' : a / b;
  }
}

export function computePercentageValue(
  current: number,
  storedValue: number | null,
  operator: CalcOperator | null
): string {
  if (!Number.isFinite(current)) return 'Error';
  if (storedValue !== null && (operator === '+' || operator === '−')) {
    return cleanCalcFloat((storedValue * current) / 100);
  }
  return cleanCalcFloat(current / 100);
}
