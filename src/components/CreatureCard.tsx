import { Creature, getRarityLabel } from '@/data/creatures';
import { cn } from '@/lib/utils';
import { Sparkles, Lock, Check } from 'lucide-react';

interface CreatureCardProps {
  creature: Creature;
  owned?: boolean;
  locked?: boolean;
  onClick?: () => void;
  showPrice?: boolean;
}

export const CreatureCard = ({ 
  creature, 
  owned = false, 
  locked = false,
  onClick,
  showPrice = false,
}: CreatureCardProps) => {
  const rarityClass = `card-rarity-${creature.rarity}`;
  
  return (
    <div 
      onClick={onClick}
      className={cn(
        "relative bg-card rounded-2xl border-4 overflow-hidden transition-all duration-300 cursor-pointer group",
        rarityClass,
        owned && "ring-4 ring-success/50",
        locked && "opacity-60 grayscale",
        onClick && "hover:scale-105 hover:-translate-y-1"
      )}
    >
      {/* Image area */}
      <div className="aspect-square bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center relative overflow-hidden">
        {creature.image ? (
          <img 
            src={creature.image} 
            alt={creature.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-6xl">
            {creature.type === 'Fire' && '🔥'}
            {creature.type === 'Water' && '💧'}
            {creature.type === 'Nature' && '🌿'}
            {creature.type === 'Electric' && '⚡'}
            {creature.type === 'Ice' && '❄️'}
            {creature.type === 'Light' && '✨'}
            {creature.type === 'Dark' && '🌙'}
            {creature.type === 'Earth' && '🪨'}
            {creature.type === 'Air' && '💨'}
            {creature.type === 'Cosmic' && '🌟'}
            {creature.type === 'Normal' && '🐾'}
          </div>
        )}
        
        {/* Rarity sparkle effect for legendary */}
        {creature.rarity === 'legendary' && (
          <div className="absolute inset-0 bg-gradient-to-t from-yellow-400/20 to-transparent animate-pulse" />
        )}
        
        {/* Owned badge */}
        {owned && (
          <div className="absolute top-2 right-2 bg-success text-success-foreground rounded-full p-1.5">
            <Check className="w-4 h-4" />
          </div>
        )}
        
        {/* Locked overlay */}
        {locked && (
          <div className="absolute inset-0 bg-foreground/30 flex items-center justify-center">
            <Lock className="w-12 h-12 text-muted" />
          </div>
        )}
      </div>
      
      {/* Info area */}
      <div className="p-3">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-bold text-sm truncate">{creature.name}</h3>
          {creature.rarity === 'legendary' && <Sparkles className="w-4 h-4 text-rarity-legendary" />}
        </div>
        
        <div className="flex items-center justify-between">
          <span className={cn(
            "text-xs font-semibold px-2 py-0.5 rounded-full",
            creature.rarity === 'common' && "bg-rarity-common/20 text-rarity-common",
            creature.rarity === 'uncommon' && "bg-rarity-uncommon/20 text-rarity-uncommon",
            creature.rarity === 'rare' && "bg-rarity-rare/20 text-rarity-rare",
            creature.rarity === 'epic' && "bg-rarity-epic/20 text-rarity-epic",
            creature.rarity === 'legendary' && "bg-rarity-legendary/20 text-rarity-legendary",
          )}>
            {getRarityLabel(creature.rarity)}
          </span>
          
          {showPrice && !owned && (
            <span className="text-sm font-bold text-primary flex items-center gap-1">
              ⭐ {creature.cost}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
