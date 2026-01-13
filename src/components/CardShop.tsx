import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CreatureCard } from '@/components/CreatureCard';
import { PointsDisplay } from '@/components/PointsDisplay';
import { creatures, Creature, Rarity } from '@/data/creatures';
import { ArrowLeft, ShoppingBag, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CardShopProps {
  points: number;
  collectedCards: string[];
  onBuyCard: (cardId: string, cost: number) => boolean;
  onBack: () => void;
}

const rarityFilters: { label: string; value: Rarity | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Common', value: 'common' },
  { label: 'Uncommon', value: 'uncommon' },
  { label: 'Rare', value: 'rare' },
  { label: 'Epic', value: 'epic' },
  { label: 'Legendary', value: 'legendary' },
];

export const CardShop = ({ points, collectedCards, onBuyCard, onBack }: CardShopProps) => {
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'all'>('all');
  const [purchasedCard, setPurchasedCard] = useState<Creature | null>(null);
  
  const filteredCreatures = creatures.filter(
    c => selectedRarity === 'all' || c.rarity === selectedRarity
  );
  
  const handleBuy = (creature: Creature) => {
    if (collectedCards.includes(creature.id)) return;
    
    const success = onBuyCard(creature.id, creature.cost);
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
        <PointsDisplay points={points} />
      </div>
      
      {/* Title */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black flex items-center justify-center gap-2">
          <ShoppingBag className="w-8 h-8 text-accent" />
          Card Shop
        </h1>
        <p className="text-muted-foreground mt-1">Spend your stars on new creature cards!</p>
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
          const canAfford = points >= creature.cost;
          
          return (
            <div key={creature.id} className="relative">
              <CreatureCard
                creature={creature}
                owned={owned}
                locked={!owned && !canAfford}
                showPrice={true}
                onClick={() => !owned && canAfford && handleBuy(creature)}
              />
              {!owned && canAfford && (
                <div className="absolute inset-0 bg-transparent flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Button variant="accent" size="sm" onClick={() => handleBuy(creature)}>
                    Buy ⭐{creature.cost}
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
