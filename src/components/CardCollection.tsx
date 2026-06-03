import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CreatureCard } from '@/components/CreatureCard';
import { creatures, Creature, Rarity } from '@/data/creatures';
import { ArrowLeft, BookOpen, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CardCollectionProps {
  collectedCards: string[];
  onBack: () => void;
}

type CollectionFilter = 'all' | 'regular' | 'teamRocket';

const RARITY_LABELS: Record<string, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

export const CardCollection = ({ collectedCards, onBack }: CardCollectionProps) => {
  const [selectedCard, setSelectedCard] = useState<Creature | null>(null);
  const [filter, setFilter] = useState<CollectionFilter>('all');

  const ownedCreatures = creatures.filter(c => collectedCards.includes(c.id));

  const filteredOwned = ownedCreatures.filter(c => {
    const isTeamRocket = c.isTeamRocket || c.unlockedBy;
    if (filter === 'regular' && isTeamRocket) return false;
    if (filter === 'teamRocket' && !isTeamRocket) return false;
    return true;
  });

  const teamRocketOwned = ownedCreatures.filter(c => c.isTeamRocket || c.unlockedBy);
  const totalTeamRocket = creatures.filter(c => c.isTeamRocket || c.unlockedBy);

  const totalCreatures = creatures.length;
  const progressPercent = (ownedCreatures.length / totalCreatures) * 100;

  const byRarity = (rarity: Rarity) => filteredOwned.filter(c => c.rarity === rarity);

  return (
    <div className="min-h-screen p-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-2" /> Back
        </Button>
      </div>

      {/* Title & Progress */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black flex items-center justify-center gap-2">
          <BookOpen className="w-8 h-8 text-secondary" />
          My Collection
        </h1>
        <p className="text-muted-foreground mt-1">
          {ownedCreatures.length} / {totalCreatures} cards collected
        </p>

        {/* Progress Bar */}
        <div className="mt-4 max-w-md mx-auto">
          <div className="h-4 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-sunny transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="text-sm font-bold mt-1 text-primary">
            {Math.round(progressPercent)}% Complete
          </div>
        </div>

        {/* Team Rocket Progress */}
        {totalTeamRocket.length > 0 && (
          <div className="mt-3 text-sm text-purple-400">
            🚀 Team Rocket: {teamRocketOwned.length}/{totalTeamRocket.length}
          </div>
        )}
      </div>

      {/* Filter Buttons */}
      <div className="flex justify-center gap-2 mb-6">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All
        </Button>
        <Button
          variant={filter === 'regular' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('regular')}
        >
          Regular
        </Button>
        <Button
          variant={filter === 'teamRocket' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('teamRocket')}
          className={filter === 'teamRocket' ? 'bg-purple-600 hover:bg-purple-700' : ''}
        >
          🚀 Team Rocket
        </Button>
      </div>

      {filteredOwned.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-xl font-bold mb-2">No cards yet!</h2>
          <p className="text-muted-foreground">
            Solve math problems to earn stars and buy cards!
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {(['legendary', 'epic', 'rare', 'uncommon', 'common'] as Rarity[]).map(rarity => {
            const cards = byRarity(rarity);
            if (cards.length === 0) return null;

            return (
              <div key={rarity}>
                <h2 className={cn(
                  "text-lg font-bold mb-3",
                  rarity === 'common' && "text-rarity-common",
                  rarity === 'uncommon' && "text-rarity-uncommon",
                  rarity === 'rare' && "text-rarity-rare",
                  rarity === 'epic' && "text-rarity-epic",
                  rarity === 'legendary' && "text-rarity-legendary",
                )}>
                  {RARITY_LABELS[rarity]} ({cards.length})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {cards.map(creature => (
                    <CreatureCard
                      key={creature.id}
                      creature={creature}
                      owned
                      onClick={() => setSelectedCard(creature)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Card Detail Modal */}
      {selectedCard && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center p-4"
          style={{ zIndex: 9999 }}
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="bg-card rounded-3xl p-6 max-w-sm w-full animate-bounce-in shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <Button variant="ghost" size="icon" onClick={() => setSelectedCard(null)}>
                <X />
              </Button>
            </div>

            <div className="flex justify-center mb-4">
              <div className="w-48">
                <CreatureCard creature={selectedCard} owned />
              </div>
            </div>

            <div className="text-center">
              <h2 className="text-2xl font-black">{selectedCard.name}</h2>
              <p className="text-sm text-muted-foreground mb-2">Type: {selectedCard.type}</p>
              <p className="text-muted-foreground italic">"{selectedCard.description}"</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
