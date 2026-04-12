import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { BattleNumberCard } from '@/components/BattleNumberCard';
import { TeamRocketMember } from '@/data/teamRocket';
import { creatures, Creature } from '@/data/creatures';
import {
  generateBattleEquation,
  generateNumberCards,
  validateEquationSolution,
  BattleEquation,
} from '@/lib/battleEquationGenerator';
import { cn } from '@/lib/utils';
import { ArrowLeft, Heart, Trophy, X, Zap } from 'lucide-react';

interface TeamRocketBattleProps {
  opponent: TeamRocketMember;
  collectedCards: string[];
  onVictory: () => void;
  onDefeat: () => void;
  onBack: () => void;
  onPlaySuccess: () => void;
  onPlayMistake: () => void;
}

const ROUNDS_TO_WIN = 5;
const MAX_MISTAKES = 3;

interface NumberCard {
  creature: Creature;
  number: number;
}

export const TeamRocketBattle = ({
  opponent,
  collectedCards,
  onVictory,
  onDefeat,
  onBack,
  onPlaySuccess,
  onPlayMistake,
}: TeamRocketBattleProps) => {
  const [currentRound, setCurrentRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [equation, setEquation] = useState<BattleEquation | null>(null);
  const [numberCards, setNumberCards] = useState<NumberCard[]>([]);
  const [selectedCards, setSelectedCards] = useState<Map<number, number>>(new Map()); // blankIndex -> cardNumber
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [battleState, setBattleState] = useState<'intro' | 'battle' | 'victory' | 'defeat'>('intro');

  // Get player's collected Pokemon for displaying as number cards
  const getPlayerPokemon = useCallback((): Creature[] => {
    const collected = creatures.filter(c => collectedCards.includes(c.id));
    // If player has no cards, use some default creatures
    if (collected.length < 6) {
      return creatures.slice(0, 10);
    }
    return collected;
  }, [collectedCards]);

  // Generate a new equation and number cards
  const generateNewRound = useCallback(() => {
    const newEquation = generateBattleEquation({
      operations: opponent.operations,
      equationLength: opponent.equationLength,
      numberRange: opponent.numberRange,
      maxBlanks: 2,
    });

    // Get correct values for generating number cards
    const correctValues = newEquation.blanks.map(b => b.correctValue);
    const cardNumbers = generateNumberCards(correctValues, opponent.numberRange, 4);

    // Assign numbers to random Pokemon from player's collection
    const playerPokemon = getPlayerPokemon();
    const shuffledPokemon = [...playerPokemon].sort(() => Math.random() - 0.5);
    const cards: NumberCard[] = cardNumbers.map((num, i) => ({
      creature: shuffledPokemon[i % shuffledPokemon.length],
      number: num,
    }));

    setEquation(newEquation);
    setNumberCards(cards);
    setSelectedCards(new Map());
    setFeedback(null);
  }, [opponent, getPlayerPokemon]);

  // Start battle
  useEffect(() => {
    if (battleState === 'battle' && !equation) {
      generateNewRound();
    }
  }, [battleState, equation, generateNewRound]);

  // Handle card selection
  const handleCardSelect = (cardNumber: number) => {
    if (!equation || feedback !== null) return;

    // Find the next unfilled blank
    const nextBlankIndex = equation.blanks.findIndex(
      (_, index) => !selectedCards.has(index)
    );

    if (nextBlankIndex === -1) return; // All blanks filled

    const newSelected = new Map(selectedCards);
    newSelected.set(nextBlankIndex, cardNumber);
    setSelectedCards(newSelected);

    // Check if all blanks are filled
    if (newSelected.size === equation.blanks.length) {
      // Validate solution - check if the math is correct
      const isCorrect = validateEquationSolution(equation, newSelected);

      if (isCorrect) {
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
            setSelectedCards(new Map());
            setFeedback(null);
          }
        }, 1500);
      }
    }
  };

  // Clear last selection
  const handleClearLast = () => {
    if (selectedCards.size === 0 || feedback !== null) return;
    const newSelected = new Map(selectedCards);
    const lastKey = Array.from(newSelected.keys()).pop();
    if (lastKey !== undefined) {
      newSelected.delete(lastKey);
      setSelectedCards(newSelected);
    }
  };

  // Render equation with blanks
  const renderEquation = () => {
    if (!equation) return null;

    const parts = equation.display.split('?');
    const elements: JSX.Element[] = [];

    parts.forEach((part, index) => {
      // Add the text part
      if (part) {
        elements.push(
          <span key={`part-${index}`} className="text-4xl sm:text-5xl font-black">
            {part}
          </span>
        );
      }

      // Add blank if not the last part
      if (index < parts.length - 1) {
        const blankValue = selectedCards.get(index);
        elements.push(
          <span
            key={`blank-${index}`}
            className={cn(
              "inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl mx-1 text-3xl sm:text-4xl font-black transition-all",
              blankValue !== undefined
                ? "bg-primary text-primary-foreground"
                : "bg-muted border-2 border-dashed border-muted-foreground/50"
            )}
          >
            {blankValue !== undefined ? blankValue : '?'}
          </span>
        );
      }
    });

    return elements;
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

          <p className="text-2xl font-bold italic mb-8">"{opponent.catchphrase}"</p>

          <div className="bg-card rounded-2xl p-4 shadow-card mb-6">
            <p className="text-sm text-muted-foreground mb-2">Win {ROUNDS_TO_WIN} rounds to defeat {opponent.name}!</p>
            <p className="text-sm text-muted-foreground">You can make {MAX_MISTAKES} mistakes.</p>
          </div>

          <div className="flex gap-4">
            <Button variant="outline" onClick={onBack} className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Run Away
            </Button>
            <Button
              variant="accent"
              onClick={() => setBattleState('battle')}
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

          <p className="text-xl italic text-muted-foreground mb-6">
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
                setEquation(null);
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

        {/* Opponent Mini Portrait */}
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
        {/* Rounds */}
        <div className="flex items-center gap-1">
          <Trophy className="w-5 h-5 text-primary" />
          <span className="font-bold">{currentRound}/{ROUNDS_TO_WIN}</span>
        </div>

        {/* Hearts (mistakes remaining) */}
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

      {/* Equation Card */}
      <div className={cn(
        "bg-card rounded-3xl shadow-card p-6 mb-6 mx-auto w-full max-w-lg transition-all duration-300",
        feedback === 'correct' && "animate-pulse-success ring-4 ring-success",
        feedback === 'wrong' && "animate-shake ring-4 ring-destructive"
      )}>
        <div className="flex flex-wrap items-center justify-center gap-1">
          {renderEquation()}
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div className={cn(
          "text-center mb-4 animate-bounce-in",
          feedback === 'correct' ? "text-success" : "text-destructive"
        )}>
          <div className="flex items-center justify-center gap-2 text-xl font-bold">
            {feedback === 'correct' ? (
              <>✓ Correct!</>
            ) : (
              <>✗ Try again!</>
            )}
          </div>
        </div>
      )}

      {/* Clear Button */}
      {selectedCards.size > 0 && feedback === null && (
        <div className="text-center mb-4">
          <Button variant="outline" size="sm" onClick={handleClearLast}>
            <X className="w-4 h-4 mr-1" />
            Clear Last
          </Button>
        </div>
      )}

      {/* Instruction */}
      <p className="text-center text-muted-foreground mb-4">
        Tap a Pokemon card to fill in the blank!
      </p>

      {/* Number Cards */}
      <div className="flex flex-wrap justify-center gap-3 max-w-lg mx-auto">
        {numberCards.map((card, index) => (
          <BattleNumberCard
            key={`${card.creature.id}-${index}`}
            creature={card.creature}
            number={card.number}
            selected={Array.from(selectedCards.values()).includes(card.number)}
            disabled={feedback !== null}
            onClick={() => handleCardSelect(card.number)}
          />
        ))}
      </div>
    </div>
  );
};
