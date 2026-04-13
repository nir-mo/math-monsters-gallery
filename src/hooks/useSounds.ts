import { useRef, useCallback, useEffect, useState } from 'react';

// Using royalty-free sound URLs - these are placeholder URLs that work with HTML5 Audio
// In production, you'd host these sounds or generate via ElevenLabs API
const SOUNDS = {
  ambient: 'http://www.kayotix.com/av/music/mp3/ambient/kayotix-beautifull_storm.mp3',
  success: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
  mistake: 'https://assets.mixkit.co/active_storage/sfx/2955/2955-preview.mp3',
};

interface SoundSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
}

const SOUND_SETTINGS_KEY = 'math-creatures-sound-settings';

const defaultSoundSettings: SoundSettings = {
  musicEnabled: false,
  sfxEnabled: true,
  musicVolume: 0.3,
  sfxVolume: 0.5,
};

export const useSounds = () => {
  const [settings, setSettings] = useState<SoundSettings>(() => {
    const saved = localStorage.getItem(SOUND_SETTINGS_KEY);
    if (saved) {
      try {
        return { ...defaultSoundSettings, ...JSON.parse(saved) };
      } catch {
        return defaultSoundSettings;
      }
    }
    return defaultSoundSettings;
  });

  const ambientRef = useRef<HTMLAudioElement | null>(null);
  const successRef = useRef<HTMLAudioElement | null>(null);
  const mistakeRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);

  // Save settings when changed
  useEffect(() => {
    localStorage.setItem(SOUND_SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  // Initialize audio elements
  useEffect(() => {
    ambientRef.current = new Audio(SOUNDS.ambient);
    ambientRef.current.loop = true;
    ambientRef.current.volume = settings.musicVolume;

    successRef.current = new Audio(SOUNDS.success);
    successRef.current.volume = settings.sfxVolume;

    mistakeRef.current = new Audio(SOUNDS.mistake);
    mistakeRef.current.volume = settings.sfxVolume;

    return () => {
      ambientRef.current?.pause();
      successRef.current?.pause();
      mistakeRef.current?.pause();
    };
  }, []);

  // Update volumes when settings change
  useEffect(() => {
    if (ambientRef.current) {
      ambientRef.current.volume = settings.musicVolume;
    }
    if (successRef.current) {
      successRef.current.volume = settings.sfxVolume;
    }
    if (mistakeRef.current) {
      mistakeRef.current.volume = settings.sfxVolume;
    }
  }, [settings.musicVolume, settings.sfxVolume]);

  const playAmbient = useCallback(() => {
    if (settings.musicEnabled && ambientRef.current && !isPlayingRef.current) {
      ambientRef.current.play().catch(() => {
        // Autoplay may be blocked, that's ok
      });
      isPlayingRef.current = true;
    }
  }, [settings.musicEnabled]);

  const stopAmbient = useCallback(() => {
    if (ambientRef.current) {
      ambientRef.current.pause();
      ambientRef.current.currentTime = 0;
      isPlayingRef.current = false;
    }
  }, []);

  const playSuccess = useCallback(() => {
    if (settings.sfxEnabled && successRef.current) {
      successRef.current.currentTime = 0;
      successRef.current.play().catch(() => {});
    }
  }, [settings.sfxEnabled]);

  const playMistake = useCallback(() => {
    if (settings.sfxEnabled && mistakeRef.current) {
      mistakeRef.current.currentTime = 0;
      mistakeRef.current.play().catch(() => {});
    }
  }, [settings.sfxEnabled]);

  const updateSoundSettings = useCallback((newSettings: Partial<SoundSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      
      // Handle music toggle
      if ('musicEnabled' in newSettings && ambientRef.current) {
        if (!newSettings.musicEnabled) {
          ambientRef.current.pause();
          isPlayingRef.current = false;
        }
      }
      
      return updated;
    });
  }, []);

  return {
    playAmbient,
    stopAmbient,
    playSuccess,
    playMistake,
    soundSettings: settings,
    updateSoundSettings,
  };
};
