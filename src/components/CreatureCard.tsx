import { Creature, getRarityLabel, TeamRocketMemberId } from '@/data/creatures';
import { cn } from '@/lib/utils';
import { Sparkles, Lock, Check } from 'lucide-react';

interface CreatureCardProps {
  creature: Creature;
  owned?: boolean;
  locked?: boolean;
  teamRocketLocked?: boolean; // Locked because Team Rocket member not defeated
  unlockedByName?: string; // Name of Team Rocket member that unlocks this
  onClick?: () => void;
  showPrice?: boolean;
}

export const CreatureCard = ({
  creature,
  owned = false,
  locked = false,
  teamRocketLocked = false,
  unlockedByName,
  onClick,
  showPrice = false,
}: CreatureCardProps) => {
  const isTeamRocket = creature.isTeamRocket || creature.unlockedBy;
  const rarityClass = isTeamRocket ? '' : `card-rarity-${creature.rarity}`;
  
  const isLocked = locked || teamRocketLocked;

  return (
    <div
      onClick={!teamRocketLocked ? onClick : undefined}
      className={cn(
        "relative bg-card rounded-2xl border-4 overflow-hidden transition-all duration-300 cursor-pointer group",
        rarityClass,
        isTeamRocket && "card-team-rocket",
        owned && "ring-4 ring-success/50",
        !owned && "opacity-70 grayscale hover:opacity-100 hover:grayscale-0",
        onClick && !teamRocketLocked && "hover:scale-105 hover:-translate-y-1",
        teamRocketLocked && "cursor-not-allowed opacity-60"
      )}
    >
      {/* Team Rocket Badge */}
      {isTeamRocket && (
        <div className="absolute top-2 left-2 z-10 badge-team-rocket rounded-full w-6 h-6 flex items-center justify-center text-xs">
          R
        </div>
      )}

      {/* Image area */}
      <div className={cn(
        "aspect-square flex items-center justify-center relative overflow-hidden",
        isTeamRocket
          ? "bg-gradient-to-br from-purple-900/30 to-purple-600/20"
          : "bg-gradient-to-br from-muted to-muted/50"
      )}>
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
        {creature.rarity === 'legendary' && !isTeamRocket && (
          <div className="absolute inset-0 bg-gradient-to-t from-yellow-400/20 to-transparent animate-pulse" />
        )}

        {/* Team Rocket legendary effect */}
        {creature.rarity === 'legendary' && isTeamRocket && (
          <div className="absolute inset-0 bg-gradient-to-t from-purple-500/30 to-transparent animate-pulse" />
        )}

        {/* Owned badge */}
        {owned && (
          <div className="absolute top-2 right-2 bg-success text-success-foreground rounded-full p-1.5">
            <Check className="w-4 h-4" />
          </div>
        )}

        {/* Team Rocket Locked overlay */}
        {teamRocketLocked && (
          <div className="absolute inset-0 bg-foreground/40 flex flex-col items-center justify-center p-2">
            <Lock className="w-10 h-10 text-muted mb-1" />
            {unlockedByName && (
              <span className="text-xs text-center text-muted font-bold">
                Defeat {unlockedByName}
              </span>
            )}
          </div>
        )}

        {/* Regular locked overlay (can't afford) */}
        {locked && !teamRocketLocked && (
          <div className="absolute inset-0 bg-foreground/30 flex items-center justify-center">
            <Lock className="w-12 h-12 text-muted" />
          </div>
        )}
      </div>
      
      {/* Info area */}
      <div className={cn("p-3", isTeamRocket && "bg-purple-900/20")}>
        <div className="flex items-center justify-between mb-1">
          <h3 className={cn(
            "font-bold text-sm truncate",
            isTeamRocket && "text-purple-200"
          )}>{creature.name}</h3>
          {creature.rarity === 'legendary' && (
            <Sparkles className={cn(
              "w-4 h-4",
              isTeamRocket ? "text-purple-400" : "text-rarity-legendary"
            )} />
          )}
        </div>

        <div className="flex items-center justify-between">
          {isTeamRocket ? (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-600/30 text-purple-300">
              TR {getRarityLabel(creature.rarity)}
            </span>
          ) : (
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
          )}

          {showPrice && !owned && !teamRocketLocked && (
            <span className={cn(
              "text-sm font-bold flex items-center gap-1",
              isTeamRocket ? "text-purple-300" : "text-primary"
            )}>
              {isTeamRocket ? '🚀' : '⭐'} {creature.cost}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
