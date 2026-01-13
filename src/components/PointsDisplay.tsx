import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PointsDisplayProps {
  points: number;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

export const PointsDisplay = ({ points, size = 'md', animate = false }: PointsDisplayProps) => {
  return (
    <div className={cn(
      "inline-flex items-center gap-2 bg-gradient-sunny text-primary-foreground font-bold rounded-full shadow-button",
      size === 'sm' && "px-3 py-1 text-sm",
      size === 'md' && "px-4 py-2 text-lg",
      size === 'lg' && "px-6 py-3 text-2xl",
      animate && "animate-pulse-success"
    )}>
      <Star className={cn(
        "fill-current",
        size === 'sm' && "w-4 h-4",
        size === 'md' && "w-5 h-5",
        size === 'lg' && "w-7 h-7"
      )} />
      <span>{points}</span>
    </div>
  );
};
