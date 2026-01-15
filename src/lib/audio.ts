let audioContext: AudioContext | null = null;

export const getAudioContext = (): AudioContext | null => {
  if (!audioContext) {
    if (window.AudioContext || window.webkitAudioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }
  return audioContext;
};

export const unlockAudio = () => {
  const context = getAudioContext();
  if (context && context.state === 'suspended') {
    context.resume();
  }
};
