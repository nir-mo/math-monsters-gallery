import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CreatureCard } from '@/components/CreatureCard';
import { PointsDisplay } from '@/components/PointsDisplay';
import { creatures, Creature, Rarity, TeamRocketMemberId } from '@/data/creatures';
import { getTeamRocketMember } from '@/data/teamRocket';
import { DefeatedRocketMembers } from '@/hooks/useGameState';
import { ArrowLeft, ShoppingBag, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CardShopProps {
  points: number;
  teamRocketPoints: number;
  collectedCards: string[];
  defeatedRocketMembers: DefeatedRocketMembers;
  onBuyCard: (cardId: string, cost: number) => boolean;
  onBuyTRCard: (cardId: string, cost: number) => boolean;
  onBack: () => void;
}

type ShopFilter = 'all' | 'regular' | 'teamRocket';

const rarityFilters: { label: string; value: Rarity | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Common', value: 'common' },
  { label: 'Uncommon', value: 'uncommon' },
  { label: 'Rare', value: 'rare' },
  { label: 'Epic', value: 'epic' },
  { label: 'Legendary', value: 'legendary' },
];

const shopFilters: { label: string; value: ShopFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Regular', value: 'regular' },
  { label: 'Team Rocket', value: 'teamRocket' },
];

// Get Team Rocket member name for display
const getMemberName = (memberId: TeamRocketMemberId): string => {
  const member = getTeamRocketMember(memberId);
  return member?.name || memberId;
};

export const CardShop = ({ points, teamRocketPoints, collectedCards, defeatedRocketMembers, onBuyCard, onBuyTRCard, onBack }: CardShopProps) => {
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'all'>('all');
  const [selectedShopFilter, setSelectedShopFilter] = useState<ShopFilter>('all');
  const [purchasedCard, setPurchasedCard] = useState<Creature | null>(null);

  // Check if a creature is locked due to Team Rocket requirement
  const isTeamRocketLocked = (creature: Creature): boolean => {
    if (!creature.unlockedBy) return false;
    if (!defeatedRocketMembers) return true; // Safety check
    return !defeatedRocketMembers[creature.unlockedBy];
  };

  const filteredCreatures = creatures.filter(c => {
    // Rarity filter
    if (selectedRarity !== 'all' && c.rarity !== selectedRarity) return false;

    // Shop type filter
    const isTeamRocket = c.isTeamRocket || c.unlockedBy;
    if (selectedShopFilter === 'regular' && isTeamRocket) return false;
    if (selectedShopFilter === 'teamRocket' && !isTeamRocket) return false;

    return true;
  });

  const isTeamRocketCreature = (creature: Creature): boolean => {
    return !!(creature.isTeamRocket || creature.unlockedBy);
  };

  const handleBuy = (creature: Creature) => {
    if (collectedCards.includes(creature.id)) return;
    if (isTeamRocketLocked(creature)) return;

    // Use TR points for TR Pokemon, regular points for others
    const buyFn = isTeamRocketCreature(creature) ? onBuyTRCard : onBuyCard;
    const success = buyFn(creature.id, creature.cost);
    if (success) {
      setPurchasedCard(creature);
    }
  };
  
  const closePurchaseModal = () => {
    setPurchasedCard(null);
  };
  
  return (
    <div className="min-h-screen p-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-2" /> Back
        </Button>
        <div className="flex items-center gap-3">
          <PointsDisplay points={points} />
          <div className="flex items-center gap-1 bg-purple-600 text-white px-3 py-1.5 rounded-full font-bold text-sm">
            🚀 {teamRocketPoints}
          </div>
        </div>
      </div>
      
      {/* Title */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black flex items-center justify-center gap-2">
          <ShoppingBag className="w-8 h-8 text-accent" />
          Card Shop
        </h1>
        <p className="text-muted-foreground mt-1">Spend your stars on new creature cards!</p>
      </div>
      
      {/* Shop Type Filter */}
      <div className="flex gap-2 mb-4">
        {shopFilters.map(filter => (
          <Button
            key={filter.value}
            variant={selectedShopFilter === filter.value ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedShopFilter(filter.value)}
            className={cn(
              "whitespace-nowrap",
              filter.value === 'teamRocket' && selectedShopFilter === filter.value && "bg-purple-600 hover:bg-purple-700"
            )}
          >
            {filter.value === 'teamRocket' && '🚀 '}
            {filter.label}
          </Button>
        ))}
      </div>

      {/* Rarity Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {rarityFilters.map(filter => (
          <Button
            key={filter.value}
            variant={selectedRarity === filter.value ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedRarity(filter.value)}
            className="whitespace-nowrap"
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {filteredCreatures.map(creature => {
          const owned = collectedCards.includes(creature.id);
          const isTR = isTeamRocketCreature(creature);
          const availablePoints = isTR ? teamRocketPoints : points;
          const canAfford = availablePoints >= creature.cost;
          const trLocked = isTeamRocketLocked(creature);
          const canBuy = !owned && canAfford && !trLocked;

          return (
            <div key={creature.id} className="relative">
              <CreatureCard
                creature={creature}
                owned={owned}
                locked={!owned && !canAfford && !trLocked}
                teamRocketLocked={trLocked}
                unlockedByName={creature.unlockedBy ? getMemberName(creature.unlockedBy) : undefined}
                showPrice={true}
                onClick={() => canBuy && handleBuy(creature)}
              />
              {canBuy && (
                <div className="absolute inset-0 bg-transparent flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Button variant="accent" size="sm" onClick={() => handleBuy(creature)}>
                    Buy {isTR ? '🚀' : '⭐'}{creature.cost}
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Purchase Success Modal */}
      {purchasedCard && (
        <div className="fixed inset-0 bg-foreground/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-3xl p-6 max-w-sm w-full animate-bounce-in text-center">
            <div className="text-4xl mb-4">🎉</div>
            <h2 className="text-2xl font-black mb-2">New Card!</h2>
            <p className="text-muted-foreground mb-4">You got {purchasedCard.name}!</p>
            
            <div className="flex justify-center mb-6">
              <div className="w-40">
                <CreatureCard creature={purchasedCard} owned />
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4 italic">
              "{purchasedCard.description}"
            </p>
            
            <Button variant="default" onClick={closePurchaseModal}>
              <Sparkles className="mr-2" /> Awesome!
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
