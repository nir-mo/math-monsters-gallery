import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { GameSettings, Operation } from '@/hooks/useGameState';
import { ArrowLeft, Settings, AlertTriangle, Clock, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SoundSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
}

interface ParentSettingsProps {
  settings: GameSettings;
  soundSettings: SoundSettings;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
  onUpdateSoundSettings: (settings: Partial<SoundSettings>) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

const TIMER_OPTIONS = [
  { value: null, label: 'No Timer' },
  { value: 30, label: '30 seconds' },
  { value: 45, label: '45 seconds' },
  { value: 60, label: '60 seconds' },
  { value: 90, label: '90 seconds' },
  { value: 120, label: '2 minutes' },
];

export const ParentSettings = ({ 
  settings, 
  soundSettings,
  onUpdateSettings,
  onUpdateSoundSettings,
  onResetProgress,
  onBack 
}: ParentSettingsProps) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  
  const toggleOperation = (op: Operation) => {
    const current = settings.operations;
    if (current.includes(op)) {
      if (current.length > 1) {
        onUpdateSettings({ operations: current.filter(o => o !== op) });
      }
    } else {
      onUpdateSettings({ operations: [...current, op] });
    }
  };
  
  const updateAddSubRange = (index: 0 | 1, value: number) => {
    const newRange: [number, number] = [...settings.addSubRange] as [number, number];
    newRange[index] = value;
    if (newRange[0] <= newRange[1]) {
      onUpdateSettings({ addSubRange: newRange });
    }
  };
  
  const updateMultiplyRange = (index: 0 | 1, value: number) => {
    const newRange: [number, number] = [...settings.multiplyRange] as [number, number];
    newRange[index] = value;
    if (newRange[0] <= newRange[1]) {
      onUpdateSettings({ multiplyRange: newRange });
    }
  };
  
  const updateDivideRange = (index: 0 | 1, value: number) => {
    const newRange: [number, number] = [...(settings.divideRange || [1, 5])] as [number, number];
    newRange[index] = Math.max(1, value);
    if (newRange[0] <= newRange[1]) {
      onUpdateSettings({ divideRange: newRange });
    }
  };
  
  return (
    <div className="min-h-screen p-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-2" /> Back
        </Button>
      </div>
      
      {/* Title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black flex items-center justify-center gap-2">
          <Settings className="w-8 h-8 text-muted-foreground" />
          Parent Settings
        </h1>
        <p className="text-muted-foreground mt-1">Adjust difficulty for your child</p>
      </div>
      
      <div className="max-w-md mx-auto space-y-8">
        {/* Operations */}
        <section className="bg-card rounded-2xl p-6 shadow-card">
          <h2 className="text-xl font-bold mb-4">Math Operations</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Choose which operations to include in the game.
          </p>

          <div className="flex flex-wrap gap-3">
            {(['addition', 'subtraction', 'multiplication', 'division', 'powerOfTwo'] as Operation[]).map(op => (
              <Button
                key={op}
                variant={settings.operations.includes(op) ? "default" : "outline"}
                onClick={() => toggleOperation(op)}
                className="capitalize"
              >
                {op === 'addition' && '+ Addition'}
                {op === 'subtraction' && '− Subtraction'}
                {op === 'multiplication' && '× Multiplication'}
                {op === 'division' && '÷ Division'}
                {op === 'powerOfTwo' && 'n² Squared'}
              </Button>
            ))}
          </div>

        </section>

        {/* Squared Range */}
        {settings.operations.includes('powerOfTwo') && (
          <section className="bg-card rounded-2xl p-6 shadow-card">
            <h2 className="text-xl font-bold mb-4">Squared (n²) Range</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Numbers will be between 1 and {settings.powerOfTwoMaxExponent}.
            </p>

            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Max</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={settings.powerOfTwoMaxExponent}
                  onChange={(e) => onUpdateSettings({ powerOfTwoMaxExponent: Math.max(1, Math.min(12, parseInt(e.target.value) || 1)) })}
                  className="w-full h-12 rounded-xl border-2 border-input bg-background px-4 text-lg font-bold text-center"
                />
              </div>
              <div className="text-center mt-6">
                <span className="text-muted-foreground">
                  {settings.powerOfTwoMaxExponent}² = {settings.powerOfTwoMaxExponent * settings.powerOfTwoMaxExponent}
                </span>
              </div>
            </div>
          </section>
        )}
        
        {/* Timer Settings */}
        <section className="bg-card rounded-2xl p-6 shadow-card">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Timer Settings
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Set a time limit per question. Faster answers earn more points!
          </p>
          
          <div className="space-y-3">
            {TIMER_OPTIONS.map(option => (
              <button
                key={option.label}
                onClick={() => onUpdateSettings({ timerSeconds: option.value })}
                className={cn(
                  "w-full p-3 rounded-xl text-left transition-all",
                  settings.timerSeconds === option.value
                    ? "bg-primary text-primary-foreground ring-2 ring-primary"
                    : "bg-muted hover:bg-muted/80"
                )}
              >
                <span className="font-medium">{option.label}</span>
                {option.value && (
                  <span className="text-sm opacity-75 ml-2">
                    (Quick: +3⭐, Medium: +2⭐, Slow: +1⭐)
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
        
        {/* Sound Settings */}
        <section className="bg-card rounded-2xl p-6 shadow-card">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            {soundSettings.musicEnabled || soundSettings.sfxEnabled ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
            Sound Settings
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Background Music</span>
              <Button
                variant={soundSettings.musicEnabled ? "default" : "outline"}
                size="sm"
                onClick={() => onUpdateSoundSettings({ musicEnabled: !soundSettings.musicEnabled })}
              >
                {soundSettings.musicEnabled ? 'On' : 'Off'}
              </Button>
            </div>
            
            {soundSettings.musicEnabled && (
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">
                  Music Volume: {Math.round(soundSettings.musicVolume * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={soundSettings.musicVolume}
                  onChange={(e) => onUpdateSoundSettings({ musicVolume: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <span className="font-medium">Sound Effects</span>
              <Button
                variant={soundSettings.sfxEnabled ? "default" : "outline"}
                size="sm"
                onClick={() => onUpdateSoundSettings({ sfxEnabled: !soundSettings.sfxEnabled })}
              >
                {soundSettings.sfxEnabled ? 'On' : 'Off'}
              </Button>
            </div>
            
            {soundSettings.sfxEnabled && (
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">
                  Effects Volume: {Math.round(soundSettings.sfxVolume * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={soundSettings.sfxVolume}
                  onChange={(e) => onUpdateSoundSettings({ sfxVolume: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>
            )}
          </div>
        </section>
        
        {/* Add/Sub Range */}
        <section className="bg-card rounded-2xl p-6 shadow-card">
          <h2 className="text-xl font-bold mb-4">Addition & Subtraction Range</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Numbers will be between {settings.addSubRange[0]} and {settings.addSubRange[1]}.
          </p>
          
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-1 block">Min</label>
              <input
                type="number"
                min={0}
                max={100}
                value={settings.addSubRange[0]}
                onChange={(e) => updateAddSubRange(0, parseInt(e.target.value) || 0)}
                className="w-full h-12 rounded-xl border-2 border-input bg-background px-4 text-lg font-bold text-center"
              />
            </div>
            <span className="text-2xl font-bold text-muted-foreground mt-6">to</span>
            <div className="flex-1">
              <label className="text-sm font-medium mb-1 block">Max</label>
              <input
                type="number"
                min={0}
                max={100}
                value={settings.addSubRange[1]}
                onChange={(e) => updateAddSubRange(1, parseInt(e.target.value) || 0)}
                className="w-full h-12 rounded-xl border-2 border-input bg-background px-4 text-lg font-bold text-center"
              />
            </div>
          </div>
        </section>
        
        {/* Multiply Range */}
        {settings.operations.includes('multiplication') && (
          <section className="bg-card rounded-2xl p-6 shadow-card">
            <h2 className="text-xl font-bold mb-4">Multiplication Range</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Numbers will be between {settings.multiplyRange[0]} and {settings.multiplyRange[1]}.
            </p>
            
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Min</label>
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={settings.multiplyRange[0]}
                  onChange={(e) => updateMultiplyRange(0, parseInt(e.target.value) || 0)}
                  className="w-full h-12 rounded-xl border-2 border-input bg-background px-4 text-lg font-bold text-center"
                />
              </div>
              <span className="text-2xl font-bold text-muted-foreground mt-6">to</span>
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Max</label>
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={settings.multiplyRange[1]}
                  onChange={(e) => updateMultiplyRange(1, parseInt(e.target.value) || 0)}
                  className="w-full h-12 rounded-xl border-2 border-input bg-background px-4 text-lg font-bold text-center"
                />
              </div>
            </div>
          </section>
        )}
        
        {/* Division Range */}
        {settings.operations.includes('division') && (
          <section className="bg-card rounded-2xl p-6 shadow-card">
            <h2 className="text-xl font-bold mb-4">Division Range</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Divisor will be between {settings.divideRange?.[0] || 1} and {settings.divideRange?.[1] || 5}.
            </p>
            
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Min</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={settings.divideRange?.[0] || 1}
                  onChange={(e) => updateDivideRange(0, parseInt(e.target.value) || 1)}
                  className="w-full h-12 rounded-xl border-2 border-input bg-background px-4 text-lg font-bold text-center"
                />
              </div>
              <span className="text-2xl font-bold text-muted-foreground mt-6">to</span>
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Max</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={settings.divideRange?.[1] || 5}
                  onChange={(e) => updateDivideRange(1, parseInt(e.target.value) || 1)}
                  className="w-full h-12 rounded-xl border-2 border-input bg-background px-4 text-lg font-bold text-center"
                />
              </div>
            </div>
          </section>
        )}
        
        <section className="bg-card rounded-2xl p-6 shadow-card border-2 border-destructive/20">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Reset Progress
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            This will reset all points and collected cards. This cannot be undone!
          </p>
          
          {!showResetConfirm ? (
            <Button 
              variant="outline" 
              onClick={() => setShowResetConfirm(true)}
              className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              Reset All Progress
            </Button>
          ) : (
            <div className="flex gap-3">
              <Button 
                variant="destructive" 
                onClick={() => {
                  onResetProgress();
                  setShowResetConfirm(false);
                }}
              >
                Yes, Reset Everything
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowResetConfirm(false)}
              >
                Cancel
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
