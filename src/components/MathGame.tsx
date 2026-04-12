import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { PointsDisplay } from '@/components/PointsDisplay';
import { GameSettings, Operation } from '@/hooks/useGameState';
import { cn } from '@/lib/utils';
import { Check, X, ArrowLeft, Trophy, Clock } from 'lucide-react';

interface MathGameProps {
  settings: GameSettings;
  points: number;
  onAddPoints: (amount: number) => void;
  onBack: () => void;
  onPlaySuccess: () => void;
  onPlayMistake: () => void;
}

interface Problem {
  num1: number;
  num2: number;
  operation: Operation;
  answer: number;
  display: string;
}

const generateProblem = (settings: GameSettings): Problem => {
  const { operations, addSubRange, multiplyRange, divideRange, powerOfTwoMaxExponent } = settings;

  // Use operations directly (powerOfTwo is now part of the operations array)
  const operation = operations[Math.floor(Math.random() * operations.length)];

  let num1: number, num2: number, answer: number, display: string;

  if (operation === 'powerOfTwo') {
    // Generate a squared problem: n² = ?
    const maxBase = powerOfTwoMaxExponent || 10;
    num1 = Math.floor(Math.random() * maxBase) + 1; // base from 1 to maxBase
    num2 = 2; // always squaring
    answer = num1 * num1;
    display = `${num1}²`; // Will be rendered with superscript in UI
  } else if (operation === 'multiplication') {
    num1 = Math.floor(Math.random() * (multiplyRange[1] - multiplyRange[0] + 1)) + multiplyRange[0];
    num2 = Math.floor(Math.random() * (multiplyRange[1] - multiplyRange[0] + 1)) + multiplyRange[0];
    answer = num1 * num2;
    display = `${num1} × ${num2}`;
  } else if (operation === 'division') {
    num2 = Math.floor(Math.random() * (divideRange[1] - divideRange[0] + 1)) + divideRange[0];
    if (num2 === 0) num2 = 1;
    answer = Math.floor(Math.random() * 10) + 1;
    num1 = num2 * answer;
    display = `${num1} ÷ ${num2}`;
  } else if (operation === 'addition') {
    num1 = Math.floor(Math.random() * (addSubRange[1] - addSubRange[0] + 1)) + addSubRange[0];
    num2 = Math.floor(Math.random() * (addSubRange[1] - addSubRange[0] + 1)) + addSubRange[0];
    answer = num1 + num2;
    display = `${num1} + ${num2}`;
  } else {
    num1 = Math.floor(Math.random() * (addSubRange[1] - addSubRange[0] + 1)) + addSubRange[0];
    num2 = Math.floor(Math.random() * (num1 + 1));
    answer = num1 - num2;
    display = `${num1} − ${num2}`;
  }

  return { num1, num2, operation, answer, display };
};

const generateOptions = (correctAnswer: number, operation?: Operation): number[] => {
  const options = new Set<number>([correctAnswer]);

  if (operation === 'powerOfTwo') {
    // For squared numbers, use nearby squares as wrong answers
    const squares = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144];
    const shuffledSquares = squares
      .filter(s => s !== correctAnswer)
      .sort(() => Math.random() - 0.5);

    for (const square of shuffledSquares) {
      if (options.size >= 4) break;
      options.add(square);
    }

    // If still need more options, add some close numbers
    while (options.size < 4) {
      const offset = Math.floor(Math.random() * 10) - 5;
      const wrongAnswer = Math.max(1, correctAnswer + offset);
      if (wrongAnswer !== correctAnswer) {
        options.add(wrongAnswer);
      }
    }
  } else {
    while (options.size < 4) {
      const offset = Math.floor(Math.random() * 10) - 5;
      const wrongAnswer = Math.max(0, correctAnswer + offset);
      if (wrongAnswer !== correctAnswer) {
        options.add(wrongAnswer);
      }
    }
  }

  return Array.from(options).sort(() => Math.random() - 0.5);
};

// Calculate points based on time remaining
const calculatePoints = (
  timeRemaining: number | null, 
  totalTime: number | null,
  streak: number
): number => {
  const streakBonus = Math.floor(streak / 3);
  
  if (totalTime === null || timeRemaining === null) {
    // No timer mode - flat 1 point + streak bonus
    return 1 + streakBonus;
  }
  
  if (timeRemaining <= 0) {
    // Time expired - only 1 point
    return 1;
  }
  
  const percentRemaining = timeRemaining / totalTime;
  
  if (percentRemaining > 0.66) {
    // Quick answer (>66% time left) - 3 points
    return 3 + streakBonus;
  } else if (percentRemaining > 0.33) {
    // Medium answer (33-66% time left) - 2 points
    return 2 + streakBonus;
  } else {
    // Slow answer (<33% time left) - 1 point
    return 1 + streakBonus;
  }
};



export const MathGame = ({ 
  settings, 
  points, 
  onAddPoints, 
  onBack,
  onPlaySuccess,
  onPlayMistake,
}: MathGameProps) => {
  const [problem, setProblem] = useState<Problem>(() => generateProblem(settings));
  const [options, setOptions] = useState<number[]>(() => generateOptions(problem.answer, problem.operation));
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [streak, setStreak] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(settings.timerSeconds);
  const [lastPoints, setLastPoints] = useState(0);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  
  // Timer logic
  useEffect(() => {
    if (settings.timerSeconds === null) return;
    
    // Reset timer for new problem
    setTimeRemaining(settings.timerSeconds);
    startTimeRef.current = Date.now();
    
    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev === null || prev <= 0) return 0;
        return prev - 1;
      });
    }, 1000);
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [problem, settings.timerSeconds]);
  
  const nextProblem = useCallback(() => {
    const newProblem = generateProblem(settings);
    setProblem(newProblem);
    setOptions(generateOptions(newProblem.answer, newProblem.operation));
    setFeedback(null);
    setSelectedAnswer(null);
    setTimeRemaining(settings.timerSeconds);
    startTimeRef.current = Date.now();
  }, [settings]);
  
  const handleAnswer = (answer: number) => {
    if (feedback !== null) return;
    
    setSelectedAnswer(answer);
    
    // Stop timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    if (answer === problem.answer) {
      setFeedback('correct');
      onPlaySuccess();
      
      const pointsEarned = calculatePoints(timeRemaining, settings.timerSeconds, streak);
      setLastPoints(pointsEarned);
      onAddPoints(pointsEarned);
      setStreak(prev => prev + 1);
      setTotalCorrect(prev => prev + 1);
      
      setTimeout(nextProblem, 1200);
    } else {
      setFeedback('wrong');
      onPlayMistake();
      setStreak(0);
      
      setTimeout(nextProblem, 1500);
    }
  };
  
  // Timer bar color - always show destructive when low or zero
  const getTimerColor = () => {
    if (timeRemaining === null || settings.timerSeconds === null) return 'bg-success';
    if (timeRemaining <= 0) return 'bg-destructive';
    const percent = timeRemaining / settings.timerSeconds;
    if (percent > 0.66) return 'bg-success';
    if (percent > 0.33) return 'bg-warning';
    return 'bg-destructive';
  };
  
  // Timer percentage for bar width - minimum 3% so it's always visible
  const timerPercent = 
    timeRemaining !== null && settings.timerSeconds 
      ? Math.max(3, (timeRemaining / settings.timerSeconds) * 100)
      : 100;
  
  
  return (
    <div className="min-h-screen p-4 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-2" /> Back
        </Button>
        <PointsDisplay points={points} animate={feedback === 'correct'} />
      </div>
      
      {/* Timer Bar */}
      {settings.timerSeconds !== null && (
        <div className="mb-4 max-w-md mx-auto w-full">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-muted-foreground" />
            <span className="font-bold text-lg">{timeRemaining}s</span>
            {timeRemaining !== null && timeRemaining > settings.timerSeconds * 0.66 && (
              <span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded-full">+3 ⭐</span>
            )}
            {timeRemaining !== null && timeRemaining <= settings.timerSeconds * 0.66 && timeRemaining > settings.timerSeconds * 0.33 && (
              <span className="text-xs bg-warning/20 text-warning px-2 py-0.5 rounded-full">+2 ⭐</span>
            )}
            {timeRemaining !== null && timeRemaining <= settings.timerSeconds * 0.33 && timeRemaining > 0 && (
              <span className="text-xs bg-destructive/20 text-destructive px-2 py-0.5 rounded-full">+1 ⭐</span>
            )}
            {timeRemaining === 0 && (
              <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">+1 ⭐</span>
            )}
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div 
              className={cn("h-full transition-all duration-1000 ease-linear", getTimerColor())}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>
      )}
      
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
          {problem.operation === 'powerOfTwo' ? (
            <div className="text-6xl font-black mb-4">
              {problem.num1}<sup className="text-4xl">2</sup>
            </div>
          ) : (
            <div className="text-6xl font-black mb-4">{problem.display}</div>
          )}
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
                <Check className="w-8 h-8" /> Great job! +{lastPoints} ⭐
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