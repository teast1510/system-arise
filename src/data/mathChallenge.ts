export interface MathChallenge {
  prompt: string;
  answer: number;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateMathChallenge(): MathChallenge {
  const isMultiply = Math.random() < 0.5;
  if (isMultiply) {
    const a = randInt(6, 19);
    const b = randInt(3, 9);
    return { prompt: `${a} × ${b} = ?`, answer: a * b };
  }
  const divisor = randInt(3, 12);
  const quotient = randInt(4, 15);
  const dividend = divisor * quotient;
  return { prompt: `${dividend} ÷ ${divisor} = ?`, answer: quotient };
}

export function checkMathAnswer(challenge: MathChallenge, rawInput: string): boolean {
  const trimmed = rawInput.trim();
  if (!/^-?\d+$/.test(trimmed)) return false;
  return Number(trimmed) === challenge.answer;
}
