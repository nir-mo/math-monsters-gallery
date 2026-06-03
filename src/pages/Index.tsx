import { useState, useEffect } from 'react';
import { useGameState } from '@/hooks/useGameState';
import { useSounds } from '@/hooks/useSounds';
import { HomeScreen } from '@/components/HomeScreen';
import { MathGame } from '@/components/MathGame';
import { CardShop } from '@/components/CardShop';
import { CardCollection } from '@/components/CardCollection';
import { ParentSettings } from '@/components/ParentSettings';
import { TeamRocketOpponentSelect } from '@/components/TeamRocketOpponentSelect';
import { TeamRocketBattle } from '@/components/TeamRocketBattle';
import { WordProblemBattle } from '@/components/WordProblemBattle';
import { TeamRocketMember } from '@/data/teamRocket';

type Screen = 'home' | 'game' | 'shop' | 'collection' | 'settings' | 'battleSelect' | 'battle';

const Index = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedOpponent, setSelectedOpponent] = useState<TeamRocketMember | null>(null);
  const {
    points,
    teamRocketPoints,
    collectedCards,
    settings,
    defeatedRocketMembers,
    isLoading,
    addPoints,
    spendPoints,
    addTRPoints,
    spendTRPoints,
    collectCard,
    updateSettings,
    defeatRocketMember,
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

  // Stop ambient music (disabled)
  useEffect(() => {
    stopAmbient();
  }, [currentScreen, stopAmbient]);

  const handleBuyCard = (cardId: string, cost: number): boolean => {
    if (spendPoints(cost)) {
      collectCard(cardId);
      playSuccess();
      return true;
    }
    return false;
  };

  const handleSelectOpponent = (opponent: TeamRocketMember) => {
    setSelectedOpponent(opponent);
    setCurrentScreen('battle');
  };

  const handleBattleVictory = () => {
    if (selectedOpponent) {
      defeatRocketMember(selectedOpponent.id);
      addTRPoints(selectedOpponent.rewardPoints);
      playSuccess();
    }
    setSelectedOpponent(null);
    setCurrentScreen('battleSelect');
  };

  const handleBuyTRCard = (cardId: string, cost: number): boolean => {
    if (spendTRPoints(cost)) {
      collectCard(cardId);
      playSuccess();
      return true;
    }
    return false;
  };

  const handleBattleDefeat = () => {
    setSelectedOpponent(null);
    setCurrentScreen('battleSelect');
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
        />
      )}
      
      {currentScreen === 'shop' && (
        <CardShop
          points={points}
          teamRocketPoints={teamRocketPoints}
          collectedCards={collectedCards}
          defeatedRocketMembers={defeatedRocketMembers}
          onBuyCard={handleBuyCard}
          onBuyTRCard={handleBuyTRCard}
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

      {currentScreen === 'battleSelect' && (
        <TeamRocketOpponentSelect
          points={points}
          teamRocketPoints={teamRocketPoints}
          defeatedRocketMembers={defeatedRocketMembers}
          onSelectOpponent={handleSelectOpponent}
          onBack={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'battle' && selectedOpponent && selectedOpponent.battleType === 'wordProblem' && (
        <WordProblemBattle
          opponent={selectedOpponent}
          onVictory={handleBattleVictory}
          onDefeat={handleBattleDefeat}
          onBack={() => {
            setSelectedOpponent(null);
            setCurrentScreen('battleSelect');
          }}
          onPlaySuccess={playSuccess}
          onPlayMistake={playMistake}
        />
      )}

      {currentScreen === 'battle' && selectedOpponent && selectedOpponent.battleType !== 'wordProblem' && (
        <TeamRocketBattle
          opponent={selectedOpponent}
          collectedCards={collectedCards}
          onVictory={handleBattleVictory}
          onDefeat={handleBattleDefeat}
          onBack={() => {
            setSelectedOpponent(null);
            setCurrentScreen('battleSelect');
          }}
          onPlaySuccess={playSuccess}
          onPlayMistake={playMistake}
        />
      )}
    </div>
  );
};

export default Index;
