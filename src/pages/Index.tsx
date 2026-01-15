import { useState, useEffect } from 'react';
import { useGameState } from '@/hooks/useGameState';
import { useSounds } from '@/hooks/useSounds';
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
    isLoading,
    addPoints,
    spendPoints,
    collectCard,
    updateSettings,
    resetProgress,
  } = useGameState();

  const {
    playAmbient,
    stopAmbient,
    playSuccess,
    playMistake,
    soundSettings,
    updateSoundSettings,
  } = useSounds();

  // Start/stop ambient music based on screen
  useEffect(() => {
    if (currentScreen === 'game') {
      playAmbient();
    } else {
      stopAmbient();
    }
  }, [currentScreen, playAmbient, stopAmbient]);

  const handleBuyCard = (cardId: string, cost: number): boolean => {
    if (spendPoints(cost)) {
      collectCard(cardId);
      playSuccess();
      return true;
    }
    return false;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-bounce text-4xl">🎮</div>
      </div>
    );
  }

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
          onPlaySuccess={playSuccess}
          onPlayMistake={playMistake}
          onStartAmbient={playAmbient}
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
          soundSettings={soundSettings}
          onUpdateSettings={updateSettings}
          onUpdateSoundSettings={updateSoundSettings}
          onResetProgress={resetProgress}
          onBack={() => setCurrentScreen('home')}
        />
      )}
    </div>
  );
};

export default Index;
