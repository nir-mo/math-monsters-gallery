import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { GameSettings, Operation } from '@/hooks/useGameState';
import { ArrowLeft, Settings, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ParentSettingsProps {
  settings: GameSettings;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export const ParentSettings = ({ 
  settings, 
  onUpdateSettings, 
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
    newRange[index] = Math.max(1, value); // Divisor must be at least 1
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
            {(['addition', 'subtraction', 'multiplication', 'division'] as Operation[]).map(op => (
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
              </Button>
            ))}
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
