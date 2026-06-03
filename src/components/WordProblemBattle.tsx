import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { TeamRocketMember } from '@/data/teamRocket';
import { generateWordProblem, WordProblem } from '@/lib/wordProblemGenerator';
import { cn } from '@/lib/utils';
import { ArrowLeft, Heart, Trophy, Zap } from 'lucide-react';

interface WordProblemBattleProps {
  opponent: TeamRocketMember;
  onVictory: () => void;
  onDefeat: () => void;
  onBack: () => void;
  onPlaySuccess: () => void;
  onPlayMistake: () => void;
}

const ROUNDS_TO_WIN = 5;
const MAX_MISTAKES = 3;

export const WordProblemBattle = ({
  opponent,
  onVictory,
  onDefeat,
  onBack,
  onPlaySuccess,
  onPlayMistake,
}: WordProblemBattleProps) => {
  const [currentRound, setCurrentRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [problem, setProblem] = useState<WordProblem | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [battleState, setBattleState] = useState<'intro' | 'battle' | 'victory' | 'defeat'>('intro');

  const difficulty = opponent.difficulty <= 2 ? 'easy' : 'hard';

  const generateNewRound = useCallback(() => {
    setProblem(generateWordProblem(difficulty));
    setSelected(null);
    setFeedback(null);
  }, [difficulty]);

  const startBattle = () => {
    setBattleState('battle');
    generateNewRound();
  };

  const handleSelect = (option: number) => {
    if (!problem || feedback !== null) return;
    setSelected(option);

    if (option === problem.answer) {
      setFeedback('correct');
      onPlaySuccess();

      setTimeout(() => {
        if (currentRound >= ROUNDS_TO_WIN) {
          setBattleState('victory');
        } else {
          setCurrentRound(prev => prev + 1);
          generateNewRound();
        }
      }, 1200);
    } else {
      setFeedback('wrong');
      onPlayMistake();
      const newMistakes = mistakes + 1;
      setMistakes(newMistakes);

      setTimeout(() => {
        if (newMistakes >= MAX_MISTAKES) {
          setBattleState('defeat');
        } else {
          generateNewRound();
        }
      }, 1500);
    }
  };

  // Intro screen
  if (battleState === 'intro') {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center">
        <div className="max-w-md w-full text-center">
          <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-900/30 to-purple-600/30 flex items-center justify-center overflow-hidden">
            <img
              src={opponent.image}
              alt={opponent.name}
              className="w-full h-full object-contain"
            />
          </div>

          <h1 className="text-4xl font-black mb-2">{opponent.name}</h1>
          <p className="text-lg text-muted-foreground mb-4">{opponent.title}</p>

          <p dir="rtl" lang="he" className="text-2xl font-bold italic mb-8">"{opponent.catchphrase}"</p>

          <div className="bg-card rounded-2xl p-4 shadow-card mb-6">
            <p className="text-sm text-muted-foreground mb-2">
              Win {ROUNDS_TO_WIN} rounds to defeat {opponent.name}!
            </p>
            <p className="text-sm text-muted-foreground mb-2">
              You can make {MAX_MISTAKES} mistakes.
            </p>
            <p className="text-sm text-primary font-bold">
              📖 Word problems in Hebrew - read carefully!
            </p>
          </div>

          <div className="flex gap-4">
            <Button variant="outline" onClick={onBack} className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Run Away
            </Button>
            <Button
              variant="accent"
              onClick={startBattle}
              className="flex-1"
            >
              <Zap className="w-4 h-4 mr-2" />
              Battle!
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Victory screen
  if (battleState === 'victory') {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center">
        <div className="max-w-md w-full text-center animate-bounce-in">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-4xl font-black text-success mb-4">Victory!</h1>

          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center overflow-hidden opacity-50 grayscale">
            <img
              src={opponent.image}
              alt={opponent.name}
              className="w-full h-full object-contain"
            />
          </div>

          <p dir="rtl" lang="he" className="text-xl italic text-muted-foreground mb-6">
            "{opponent.defeatMessage}"
          </p>

          <div className="bg-card rounded-2xl p-4 shadow-card mb-6">
            <p className="font-bold text-lg mb-2">Rewards:</p>
            <div className="flex items-center justify-center gap-2 text-primary text-xl font-black">
              <span>+{opponent.rewardPoints}</span>
              <span>⭐</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {opponent.exclusivePokemonIds.length} exclusive Pokemon unlocked in shop!
            </p>
          </div>

          <Button variant="default" onClick={onVictory} className="w-full">
            <Trophy className="w-5 h-5 mr-2" />
            Claim Rewards!
          </Button>
        </div>
      </div>
    );
  }

  // Defeat screen
  if (battleState === 'defeat') {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center">
        <div className="max-w-md w-full text-center animate-shake">
          <div className="text-6xl mb-4">💔</div>
          <h1 className="text-4xl font-black text-destructive mb-4">Defeated!</h1>

          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-900/30 to-purple-600/30 flex items-center justify-center overflow-hidden">
            <img
              src={opponent.image}
              alt={opponent.name}
              className="w-full h-full object-contain"
            />
          </div>

          <p className="text-xl mb-6">
            {opponent.name} won this time...
          </p>

          <p className="text-muted-foreground mb-6">
            Don't give up! Practice more and try again!
          </p>

          <div className="flex gap-4">
            <Button variant="outline" onClick={onDefeat} className="flex-1">
              Go Back
            </Button>
            <Button
              variant="accent"
              onClick={() => {
                setCurrentRound(1);
                setMistakes(0);
                setProblem(null);
                setBattleState('intro');
              }}
              className="flex-1"
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Battle screen
  return (
    <div className="min-h-screen p-4 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-2" /> Flee
        </Button>

        <div className="flex items-center gap-2">
          <span className="font-bold text-sm">{opponent.name}</span>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-900/20 to-purple-600/20 overflow-hidden">
            <img
              src={opponent.image}
              alt={opponent.name}
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between mb-4 max-w-md mx-auto w-full">
        <div className="flex items-center gap-1">
          <Trophy className="w-5 h-5 text-primary" />
          <span className="font-bold">{currentRound}/{ROUNDS_TO_WIN}</span>
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full ml-2">📖</span>
        </div>

        <div className="flex gap-1">
          {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
            <Heart
              key={i}
              className={cn(
                "w-6 h-6 transition-all",
                i < MAX_MISTAKES - mistakes
                  ? "text-destructive fill-destructive"
                  : "text-muted"
              )}
            />
          ))}
        </div>
      </div>

      {/* Word Problem Card */}
      {problem && (
        <div className="max-w-lg mx-auto w-full">
          <div
            dir="rtl"
            lang="he"
            className={cn(
              "bg-card rounded-3xl shadow-card p-6 mb-6 w-full transition-all duration-300",
              feedback === 'correct' && "animate-pulse-success ring-4 ring-success",
              feedback === 'wrong' && "animate-shake ring-4 ring-destructive"
            )}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">📖</span>
              <span className="text-sm font-bold text-primary">שְׁאֵלָה מִילוֹלִית</span>
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full mr-auto">
                +{problem.bonusPoints} ⭐
              </span>
            </div>
            <p className="text-xl sm:text-2xl font-bold leading-relaxed text-right">
              {problem.text}
            </p>
          </div>

          {/* Feedback */}
          {feedback && (
            <div className={cn(
              "text-center mb-4 animate-bounce-in",
              feedback === 'correct' ? "text-success" : "text-destructive"
            )}>
              <div className="flex items-center justify-center gap-2 text-xl font-bold">
                {feedback === 'correct' ? (
                  <>✓ Correct! +{problem.bonusPoints} ⭐</>
                ) : (
                  <>✗ The answer was {problem.answer}</>
                )}
              </div>
            </div>
          )}

          {/* Answer Options */}
          <div className="grid grid-cols-2 gap-3 w-full">
            {problem.options.map((option) => (
              <Button
                key={option}
                variant={
                  selected === option
                    ? option === problem.answer
                      ? "success"
                      : "destructive"
                    : "outline"
                }
                size="xl"
                onClick={() => handleSelect(option)}
                disabled={feedback !== null}
                className={cn(
                  "text-2xl font-black h-16",
                  feedback === null && "hover:scale-105",
                  selected === option && option === problem.answer && "bg-gradient-success",
                )}
              >
                {option}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
