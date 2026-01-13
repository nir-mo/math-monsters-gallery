import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { PointsDisplay } from '@/components/PointsDisplay';
import { GameSettings, Operation } from '@/hooks/useGameState';
import { cn } from '@/lib/utils';
import { Check, X, ArrowLeft, Trophy } from 'lucide-react';

interface MathGameProps {
  settings: GameSettings;
  points: number;
  onAddPoints: (amount: number) => void;
  onBack: () => void;
}

interface Problem {
  num1: number;
  num2: number;
  operation: Operation;
  answer: number;
  display: string;
}

const generateProblem = (settings: GameSettings): Problem => {
  const { operations, addSubRange, multiplyRange, divideRange } = settings;
  const operation = operations[Math.floor(Math.random() * operations.length)];
  
  let num1: number, num2: number, answer: number, display: string;
  
  if (operation === 'multiplication') {
    num1 = Math.floor(Math.random() * (multiplyRange[1] - multiplyRange[0] + 1)) + multiplyRange[0];
    num2 = Math.floor(Math.random() * (multiplyRange[1] - multiplyRange[0] + 1)) + multiplyRange[0];
    answer = num1 * num2;
    display = `${num1} × ${num2}`;
  } else if (operation === 'division') {
    // Generate division with clean integer answers
    num2 = Math.floor(Math.random() * (divideRange[1] - divideRange[0] + 1)) + divideRange[0];
    if (num2 === 0) num2 = 1; // Avoid division by zero
    answer = Math.floor(Math.random() * 10) + 1; // Answer between 1-10
    num1 = num2 * answer; // This ensures clean division
    display = `${num1} ÷ ${num2}`;
  } else if (operation === 'addition') {
    num1 = Math.floor(Math.random() * (addSubRange[1] - addSubRange[0] + 1)) + addSubRange[0];
    num2 = Math.floor(Math.random() * (addSubRange[1] - addSubRange[0] + 1)) + addSubRange[0];
    answer = num1 + num2;
    display = `${num1} + ${num2}`;
  } else {
    // Subtraction - make sure result is positive
    num1 = Math.floor(Math.random() * (addSubRange[1] - addSubRange[0] + 1)) + addSubRange[0];
    num2 = Math.floor(Math.random() * (num1 + 1)); // num2 <= num1
    answer = num1 - num2;
    display = `${num1} − ${num2}`;
  }
  
  return { num1, num2, operation, answer, display };
};

const generateOptions = (correctAnswer: number): number[] => {
  const options = new Set<number>([correctAnswer]);
  
  while (options.size < 4) {
    const offset = Math.floor(Math.random() * 10) - 5;
    const wrongAnswer = Math.max(0, correctAnswer + offset);
    if (wrongAnswer !== correctAnswer) {
      options.add(wrongAnswer);
    }
  }
  
  return Array.from(options).sort(() => Math.random() - 0.5);
};

export const MathGame = ({ settings, points, onAddPoints, onBack }: MathGameProps) => {
  const [problem, setProblem] = useState<Problem>(() => generateProblem(settings));
  const [options, setOptions] = useState<number[]>(() => generateOptions(problem.answer));
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [streak, setStreak] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [totalCorrect, setTotalCorrect] = useState(0);
  
  const nextProblem = useCallback(() => {
    const newProblem = generateProblem(settings);
    setProblem(newProblem);
    setOptions(generateOptions(newProblem.answer));
    setFeedback(null);
    setSelectedAnswer(null);
  }, [settings]);
  
  const handleAnswer = (answer: number) => {
    if (feedback !== null) return;
    
    setSelectedAnswer(answer);
    
    if (answer === problem.answer) {
      setFeedback('correct');
      const pointsEarned = 1 + Math.floor(streak / 3); // Bonus points for streaks
      onAddPoints(pointsEarned);
      setStreak(prev => prev + 1);
      setTotalCorrect(prev => prev + 1);
      
      setTimeout(nextProblem, 1200);
    } else {
      setFeedback('wrong');
      setStreak(0);
      
      setTimeout(nextProblem, 1500);
    }
  };
  
  return (
    <div className="min-h-screen p-4 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-2" /> Back
        </Button>
        <PointsDisplay points={points} animate={feedback === 'correct'} />
      </div>
      
      {/* Stats */}
      <div className="flex justify-center gap-6 mb-8">
        <div className="text-center">
          <div className="text-3xl font-bold text-secondary">{totalCorrect}</div>
          <div className="text-sm text-muted-foreground">Correct</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-3xl font-bold text-accent">
            {streak} {streak >= 3 && <Trophy className="w-6 h-6" />}
          </div>
          <div className="text-sm text-muted-foreground">Streak</div>
        </div>
      </div>
      
      {/* Problem Card */}
      <div className={cn(
        "bg-card rounded-3xl shadow-card p-8 mb-8 mx-auto w-full max-w-md transition-all duration-300",
        feedback === 'correct' && "animate-pulse-success ring-4 ring-success",
        feedback === 'wrong' && "animate-shake ring-4 ring-destructive"
      )}>
        <div className="text-center">
          <div className="text-6xl font-black mb-4">{problem.display}</div>
          <div className="text-4xl font-bold text-muted-foreground">= ?</div>
        </div>
      </div>
      
      {/* Feedback */}
      {feedback && (
        <div className={cn(
          "text-center mb-6 animate-bounce-in",
          feedback === 'correct' ? "text-success" : "text-destructive"
        )}>
          <div className="flex items-center justify-center gap-2 text-2xl font-bold">
            {feedback === 'correct' ? (
              <>
                <Check className="w-8 h-8" /> Great job! +{1 + Math.floor((streak - 1) / 3)} ⭐
              </>
            ) : (
              <>
                <X className="w-8 h-8" /> The answer was {problem.answer}
              </>
            )}
          </div>
        </div>
      )}
      
      {/* Answer Options */}
      <div className="grid grid-cols-2 gap-4 max-w-md mx-auto w-full">
        {options.map((option) => (
          <Button
            key={option}
            variant={
              selectedAnswer === option
                ? option === problem.answer
                  ? "success"
                  : "destructive"
                : "outline"
            }
            size="xl"
            onClick={() => handleAnswer(option)}
            disabled={feedback !== null}
            className={cn(
              "text-3xl font-black h-20",
              feedback === null && "hover:scale-105",
              selectedAnswer === option && option === problem.answer && "bg-gradient-success",
            )}
          >
            {option}
          </Button>
        ))}
      </div>
      
      {/* Streak bonus info */}
      {streak >= 3 && (
        <div className="text-center mt-6 text-accent font-bold animate-bounce-in">
          🔥 {streak} streak! Earning bonus points!
        </div>
      )}
    </div>
  );
};
