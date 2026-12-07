import { Button } from '@/components/ui/button';
import { PointsDisplay } from '@/components/PointsDisplay';
import { creatures } from '@/data/creatures';
import { Calculator, ShoppingBag, BookOpen, Settings, Star, Trophy, Swords } from 'lucide-react';

interface HomeScreenProps {
  points: number;
  collectedCards: string[];
  onNavigate: (screen: 'game' | 'shop' | 'collection' | 'settings' | 'battleSelect') => void;
}

export const HomeScreen = ({ points, collectedCards, onNavigate }: HomeScreenProps) => {
  const totalCards = creatures.length;
  const ownedCards = collectedCards.length;

  return (
    <div className="min-h-screen p-4 flex flex-col">
      {/* Header with points */}
      <div className="flex justify-end mb-4">
        <PointsDisplay points={points} />
      </div>

      {/* Logo & Title */}
      <div className="text-center mb-8 mt-4">
        <img
          src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png"
          alt="Pikachu"
          className="w-32 h-32 mx-auto mb-4 animate-float"
        />
        <h1 className="text-4xl font-black text-gradient-sunny mb-2">
          Math Monsters
        </h1>
        <p className="text-lg text-muted-foreground">
          Solve math problems, collect cards!
        </p>
      </div>

      {/* Stats */}
      <div className="flex justify-center gap-6 mb-8">
        <div className="bg-card rounded-2xl p-4 shadow-card text-center min-w-[100px]">
          <Star className="w-8 h-8 mx-auto mb-1 text-primary" />
          <div className="text-2xl font-black">{points}</div>
          <div className="text-xs text-muted-foreground">Stars</div>
        </div>
        <div className="bg-card rounded-2xl p-4 shadow-card text-center min-w-[100px]">
          <Trophy className="w-8 h-8 mx-auto mb-1 text-accent" />
          <div className="text-2xl font-black">{ownedCards}/{totalCards}</div>
          <div className="text-xs text-muted-foreground">Cards</div>
        </div>
      </div>

      {/* Main Actions */}
      <div className="flex-1 flex flex-col gap-4 max-w-md mx-auto w-full">
        <Button
          variant="game"
          size="xl"
          className="w-full"
          onClick={() => onNavigate('game')}
        >
          <Calculator className="w-7 h-7" />
          Play Math Game
        </Button>

        <Button
          variant="default"
          size="lg"
          className="w-full bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white"
          onClick={() => onNavigate('battleSelect')}
        >
          <Swords className="w-6 h-6" />
          Team Rocket Battles
        </Button>

        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          onClick={() => onNavigate('shop')}
        >
          <ShoppingBag className="w-6 h-6" />
          Card Shop
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="w-full"
          onClick={() => onNavigate('collection')}
        >
          <BookOpen className="w-6 h-6" />
          My Collection ({ownedCards})
        </Button>
      </div>

      {/* Settings button */}
      <div className="mt-8 text-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('settings')}
          className="text-muted-foreground"
        >
          <Settings className="w-5 h-5 mr-2" />
          Parent Settings
        </Button>
      </div>
    </div>
  );
};
