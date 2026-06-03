import { Button } from '@/components/ui/button';
import { PointsDisplay } from '@/components/PointsDisplay';
import { teamRocketMembers, TeamRocketMember } from '@/data/teamRocket';
import { DefeatedRocketMembers } from '@/hooks/useGameState';
import { ArrowLeft, Trophy, Swords, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Easy',
  2: 'Medium',
  3: 'Hard',
  4: 'Very Hard',
  5: 'Boss',
};

interface TeamRocketOpponentSelectProps {
  points: number;
  teamRocketPoints: number;
  defeatedRocketMembers: DefeatedRocketMembers;
  onSelectOpponent: (opponent: TeamRocketMember) => void;
  onBack: () => void;
}

export const TeamRocketOpponentSelect = ({
  points,
  teamRocketPoints,
  defeatedRocketMembers,
  onSelectOpponent,
  onBack,
}: TeamRocketOpponentSelectProps) => {
  return (
    <div className="min-h-screen p-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-2" /> Back
        </Button>
        <div className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-full font-bold">
          🚀 {teamRocketPoints} TR Points
        </div>
      </div>

      {/* Title */}
      <div className="text-center mb-8">
        <div className="text-5xl mb-3">🚀</div>
        <h1 className="text-3xl font-black text-gradient-sunny mb-2">
          Team Rocket Battles
        </h1>
        <p className="text-muted-foreground">
          Defeat Team Rocket members to unlock exclusive Pokemon!
        </p>
      </div>

      {/* Progress */}
      <div className="flex justify-center gap-2 mb-8">
        {teamRocketMembers.map(member => (
          <div
            key={member.id}
            className={cn(
              "w-4 h-4 rounded-full transition-all",
              defeatedRocketMembers[member.id]
                ? "bg-success"
                : "bg-muted"
            )}
          />
        ))}
      </div>

      {/* Opponents Grid */}
      <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
        {teamRocketMembers.map(member => {
          const isDefeated = defeatedRocketMembers[member.id];

          return (
            <div
              key={member.id}
              className={cn(
                "relative bg-card rounded-2xl p-4 shadow-card transition-all",
                "hover:scale-102 hover:shadow-card-hover cursor-pointer",
                isDefeated && "ring-2 ring-success/50"
              )}
              onClick={() => onSelectOpponent(member)}
            >
              {/* Defeated Badge */}
              {isDefeated && (
                <div className="absolute -top-2 -right-2 bg-success text-success-foreground rounded-full p-2 shadow-lg">
                  <Trophy className="w-5 h-5" />
                </div>
              )}

              <div className="flex gap-4">
                {/* Portrait */}
                <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-purple-900/20 to-purple-600/20 flex items-center justify-center overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>

                {/* Info */}
                <div className="flex-1">
                  <h3 className="font-black text-lg">{member.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{member.title}</p>

                  {/* Difficulty */}
                  <div className="flex items-center gap-1 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className={cn(
                          "w-3 h-3 rounded-full",
                          i < member.difficulty
                            ? "bg-destructive"
                            : "bg-muted"
                        )}
                      />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">
                      {DIFFICULTY_LABELS[member.difficulty]}
                    </span>
                  </div>

                  {/* Reward */}
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="w-4 h-4 text-primary" />
                    <span className="font-bold">{member.rewardPoints} stars</span>
                    <span className="text-muted-foreground">+</span>
                    <span className="text-xs text-muted-foreground">
                      {member.exclusivePokemonIds.length} exclusive Pokemon
                    </span>
                  </div>
                </div>
              </div>

              {/* Word Problem Badge */}
              {member.battleType === 'wordProblem' && (
                <div className="mt-3 text-center">
                  <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-bold">
                    📖 Word Problems in Hebrew
                  </span>
                </div>
              )}

              {/* Catchphrase */}
              <p className={cn(
                "mt-3 text-sm italic text-muted-foreground text-center",
                member.battleType === 'wordProblem' && "mt-2"
              )} dir={member.battleType === 'wordProblem' ? 'rtl' : undefined} lang={member.battleType === 'wordProblem' ? 'he' : undefined}>
                "{member.catchphrase}"
              </p>

              {/* Battle Button */}
              <Button
                variant={isDefeated ? "default" : "accent"}
                className="w-full mt-3"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectOpponent(member);
                }}
              >
                <Swords className="w-4 h-4 mr-2" />
                Battle! (+{member.rewardPoints} 🚀)
              </Button>

              {isDefeated && (
                <div className="mt-2 text-center text-success font-bold text-xs">
                  Pokemon unlocked in shop!
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
