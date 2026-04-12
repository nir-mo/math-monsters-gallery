import { Creature } from '@/data/creatures';
import { cn } from '@/lib/utils';

interface BattleNumberCardProps {
  creature: Creature;
  number: number;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export const BattleNumberCard = ({
  creature,
  number,
  selected = false,
  disabled = false,
  onClick,
}: BattleNumberCardProps) => {
  return (
    <div
      onClick={!disabled ? onClick : undefined}
      className={cn(
        "relative bg-card rounded-xl border-3 overflow-hidden transition-all duration-200 cursor-pointer",
        "w-20 h-28 sm:w-24 sm:h-32",
        selected && "ring-4 ring-primary scale-105 -translate-y-1",
        disabled && "opacity-50 cursor-not-allowed grayscale",
        !disabled && !selected && "hover:scale-105 hover:-translate-y-1 hover:shadow-lg",
        creature.rarity === 'legendary' && "border-rarity-legendary",
        creature.rarity === 'epic' && "border-rarity-epic",
        creature.rarity === 'rare' && "border-rarity-rare",
        creature.rarity === 'uncommon' && "border-rarity-uncommon",
        creature.rarity === 'common' && "border-rarity-common",
      )}
    >
      {/* Pokemon Image */}
      <div className="w-full h-16 sm:h-20 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center overflow-hidden">
        <img
          src={creature.thumbnail || creature.image}
          alt={creature.name}
          className="w-full h-full object-contain"
        />
      </div>

      {/* Number Badge */}
      <div className="absolute top-1 left-1 bg-primary text-primary-foreground rounded-full w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center font-black text-sm sm:text-base shadow-lg">
        {number}
      </div>

      {/* Pokemon Name */}
      <div className="p-1 text-center">
        <span className="text-xs font-bold truncate block">{creature.name}</span>
      </div>

      {/* Selected Indicator */}
      {selected && (
        <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
          <div className="bg-primary text-primary-foreground rounded-full p-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
