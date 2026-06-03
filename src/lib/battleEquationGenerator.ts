import { Operation } from '@/hooks/useGameState';

export interface EquationBlank {
  position: number;
  correctValue: number;
}

export interface BattleEquation {
  display: string; // e.g., "? + ? = 7" or "2 + ? - 3 = ?"
  blanks: EquationBlank[];
  result: number;
  fullExpression: string; // e.g., "3 + 4 = 7" for debugging/verification
  // For validation - store the equation structure
  terms: (number | null)[]; // null = blank
  operations: Operation[];
  resultIsBlank: boolean;
}

export interface EquationConfig {
  operations: Operation[];
  equationLength: 2 | 3 | 4; // Number of terms (not including result)
  numberRange: [number, number];
  maxBlanks?: number; // Default: 2
}

// Operation symbols for display
const OPERATION_SYMBOLS: Record<Operation, string> = {
  addition: '+',
  subtraction: '-',
  multiplication: '×',
  division: '÷',
  powerOfTwo: '^',
};

// Generate a random number in range (inclusive)
const randomInRange = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Generate a battle equation with blanks
export const generateBattleEquation = (config: EquationConfig): BattleEquation => {
  const { operations, equationLength, numberRange, maxBlanks = 2 } = config;

  // Filter out powerOfTwo for equation building (it doesn't fit the equation format)
  const validOperations = operations.filter(op => op !== 'powerOfTwo');
  if (validOperations.length === 0) {
    validOperations.push('addition'); // Fallback
  }

  // Generate terms and operations
  const terms: number[] = [];
  const ops: Operation[] = [];

  // First term
  terms.push(randomInRange(numberRange[0], numberRange[1]));

  // Generate remaining terms with operations
  for (let i = 1; i < equationLength; i++) {
    const op = validOperations[Math.floor(Math.random() * validOperations.length)];
    ops.push(op);

    let nextTerm: number;

    if (op === 'subtraction') {
      // Ensure we don't go negative - next term should be <= current running total
      const currentResult = calculatePartialResult(terms, ops.slice(0, -1));
      nextTerm = randomInRange(numberRange[0], Math.min(currentResult, numberRange[1]));
    } else if (op === 'division') {
      // Ensure clean division
      const currentResult = calculatePartialResult(terms, ops.slice(0, -1));
      const divisors = getDivisors(currentResult, numberRange[0], numberRange[1]);
      if (divisors.length > 0) {
        nextTerm = divisors[Math.floor(Math.random() * divisors.length)];
      } else {
        // Fallback to addition if no valid divisors
        ops[ops.length - 1] = 'addition';
        nextTerm = randomInRange(numberRange[0], numberRange[1]);
      }
    } else if (op === 'multiplication') {
      // Keep multiplication terms smaller to avoid huge numbers
      nextTerm = randomInRange(1, Math.min(10, numberRange[1]));
    } else {
      nextTerm = randomInRange(numberRange[0], numberRange[1]);
    }

    terms.push(nextTerm);
  }

  // Calculate the result
  const result = calculatePartialResult(terms, ops);

  // Create the full expression string with parentheses for correct order of operations
  let fullExpression: string;
  if (ops.length <= 1) {
    fullExpression = `${terms[0]}`;
    for (let i = 0; i < ops.length; i++) {
      fullExpression += ` ${OPERATION_SYMBOLS[ops[i]]} ${terms[i + 1]}`;
    }
  } else {
    // Wrap in progressive parentheses so display matches left-to-right evaluation
    // e.g. "5 + 3 × 10" becomes "(5 + 3) × 10"
    let expr = `${terms[0]}`;
    for (let i = 0; i < ops.length; i++) {
      if (i > 0) {
        expr = `(${expr})`;
      }
      expr += ` ${OPERATION_SYMBOLS[ops[i]]} ${terms[i + 1]}`;
    }
    fullExpression = expr;
  }
  fullExpression += ` = ${result}`;

  // Decide which positions will be blanks
  // Positions: 0, 1, 2, ... for terms, and 'result' for the result
  const allPositions = [...terms.map((_, i) => i), terms.length]; // Last position is result
  const numBlanks = Math.min(maxBlanks, allPositions.length);

  // Shuffle and pick blank positions
  const shuffledPositions = allPositions.sort(() => Math.random() - 0.5);
  const blankPositions = shuffledPositions.slice(0, numBlanks);

  // Create blanks array
  const blanks: EquationBlank[] = blankPositions.map(pos => ({
    position: pos,
    correctValue: pos === terms.length ? result : terms[pos],
  }));

  // Sort blanks by position for consistent ordering
  blanks.sort((a, b) => a.position - b.position);

  // Create display string with blanks (and parentheses for 3+ terms)
  let display = '';
  if (ops.length <= 1) {
    for (let i = 0; i < terms.length; i++) {
      if (i > 0) {
        display += ` ${OPERATION_SYMBOLS[ops[i - 1]]} `;
      }
      display += blankPositions.includes(i) ? '?' : `${terms[i]}`;
    }
  } else {
    let expr = blankPositions.includes(0) ? '?' : `${terms[0]}`;
    for (let i = 0; i < ops.length; i++) {
      if (i > 0) {
        expr = `(${expr})`;
      }
      const termDisplay = blankPositions.includes(i + 1) ? '?' : `${terms[i + 1]}`;
      expr += ` ${OPERATION_SYMBOLS[ops[i]]} ${termDisplay}`;
    }
    display = expr;
  }
  display += ' = ';
  display += blankPositions.includes(terms.length) ? '?' : `${result}`;

  // Create terms array with nulls for blanks
  const termsWithBlanks = terms.map((term, i) =>
    blankPositions.includes(i) ? null : term
  );

  return {
    display,
    blanks,
    result,
    fullExpression,
    terms: termsWithBlanks,
    operations: ops,
    resultIsBlank: blankPositions.includes(terms.length),
  };
};

// Calculate partial result of terms with operations
const calculatePartialResult = (terms: number[], ops: Operation[]): number => {
  if (terms.length === 0) return 0;
  if (terms.length === 1) return terms[0];

  let result = terms[0];

  for (let i = 0; i < ops.length; i++) {
    const nextTerm = terms[i + 1];
    switch (ops[i]) {
      case 'addition':
        result += nextTerm;
        break;
      case 'subtraction':
        result -= nextTerm;
        break;
      case 'multiplication':
        result *= nextTerm;
        break;
      case 'division':
        result = Math.floor(result / nextTerm);
        break;
      default:
        result += nextTerm;
    }
  }

  return result;
};

// Get divisors of a number within a range
const getDivisors = (num: number, min: number, max: number): number[] => {
  const divisors: number[] = [];
  for (let i = Math.max(1, min); i <= Math.min(num, max); i++) {
    if (num % i === 0) {
      divisors.push(i);
    }
  }
  return divisors;
};

// Generate available number cards for the battle
// These are the numbers the player can choose from to fill in blanks
export const generateNumberCards = (
  correctValues: number[],
  numberRange: [number, number],
  extraCards: number = 4
): number[] => {
  const cards = new Set<number>(correctValues);

  // Add some wrong answers
  while (cards.size < correctValues.length + extraCards) {
    const wrongValue = randomInRange(numberRange[0], numberRange[1]);
    cards.add(wrongValue);
  }

  // Shuffle and return
  return Array.from(cards).sort(() => Math.random() - 0.5);
};

// Validate if the selected values make the equation mathematically correct
export const validateEquationSolution = (
  equation: BattleEquation,
  selectedValues: Map<number, number> // blankIndex -> selected value
): boolean => {
  // Fill in the blanks with selected values
  const filledTerms = equation.terms.map((term, termIndex) => {
    if (term !== null) return term;
    // Find the blank for this term position
    const blankIndex = equation.blanks.findIndex(b => b.position === termIndex);
    if (blankIndex === -1) return 0;
    return selectedValues.get(blankIndex) ?? 0;
  });

  // Calculate the result of the filled equation
  let calculatedResult = filledTerms[0];
  for (let i = 0; i < equation.operations.length; i++) {
    const nextTerm = filledTerms[i + 1];
    switch (equation.operations[i]) {
      case 'addition':
        calculatedResult += nextTerm;
        break;
      case 'subtraction':
        calculatedResult -= nextTerm;
        break;
      case 'multiplication':
        calculatedResult *= nextTerm;
        break;
      case 'division':
        if (nextTerm === 0) return false; // Division by zero
        calculatedResult = Math.floor(calculatedResult / nextTerm);
        break;
      default:
        calculatedResult += nextTerm;
    }
  }

  // If result is a blank, check if the selected value matches the calculated result
  if (equation.resultIsBlank) {
    const resultBlankIndex = equation.blanks.findIndex(b => b.position === equation.terms.length);
    const selectedResult = selectedValues.get(resultBlankIndex);
    return calculatedResult === selectedResult;
  }

  // Otherwise check if calculation equals the fixed result
  return calculatedResult === equation.result;
};
