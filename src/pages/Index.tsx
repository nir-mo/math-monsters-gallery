import { useState } from 'react';
import { useGameState } from '@/hooks/useGameState';
import { HomeScreen } from '@/components/HomeScreen';
import { MathGame } from '@/components/MathGame';
import { CardShop } from '@/components/CardShop';
import { CardCollection } from '@/components/CardCollection';
import { ParentSettings } from '@/components/ParentSettings';

type Screen = 'home' | 'game' | 'shop' | 'collection' | 'settings';

const Index = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const {
    points,
    collectedCards,
    settings,
    addPoints,
    spendPoints,
    collectCard,
    updateSettings,
    resetProgress,
  } = useGameState();

  const handleBuyCard = (cardId: string, cost: number): boolean => {
    if (spendPoints(cost)) {
      collectCard(cardId);
      return true;
    }
    return false;
  };

  return (
    <div className="min-h-screen">
      {currentScreen === 'home' && (
        <HomeScreen
          points={points}
          collectedCards={collectedCards}
          onNavigate={setCurrentScreen}
        />
      )}
      
      {currentScreen === 'game' && (
        <MathGame
          settings={settings}
          points={points}
          onAddPoints={addPoints}
          onBack={() => setCurrentScreen('home')}
        />
      )}
      
      {currentScreen === 'shop' && (
        <CardShop
          points={points}
          collectedCards={collectedCards}
          onBuyCard={handleBuyCard}
          onBack={() => setCurrentScreen('home')}
        />
      )}
      
      {currentScreen === 'collection' && (
        <CardCollection
          collectedCards={collectedCards}
          onBack={() => setCurrentScreen('home')}
        />
      )}
      
      {currentScreen === 'settings' && (
        <ParentSettings
          settings={settings}
          onUpdateSettings={updateSettings}
          onResetProgress={resetProgress}
          onBack={() => setCurrentScreen('home')}
        />
      )}
    </div>
  );
};

export default Index;
