import { useCallback, useRef } from 'react';

type SoundType = 'move' | 'win' | 'lose' | 'hint' | 'click' | 'teleport';

const audioContext = typeof window !== 'undefined' ? new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)() : null;

export function useSound() {
  const isEnabledRef = useRef(true);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine') => {
    if (!audioContext || !isEnabledRef.current) return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.type = type;

    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
  }, []);

  const playSound = useCallback((soundType: SoundType) => {
    switch (soundType) {
      case 'move':
        playTone(400, 0.05);
        break;
      case 'win':
        playTone(523.25, 0.2);
        setTimeout(() => playTone(659.25, 0.2), 200);
        setTimeout(() => playTone(783.99, 0.3), 400);
        break;
      case 'lose':
        playTone(200, 0.3);
        setTimeout(() => playTone(150, 0.3), 300);
        break;
      case 'hint':
        playTone(600, 0.1, 'triangle');
        setTimeout(() => playTone(800, 0.1, 'triangle'), 100);
        break;
      case 'click':
        playTone(800, 0.05, 'square');
        break;
      case 'teleport':
        playTone(800, 0.1, 'sine');
        setTimeout(() => playTone(1200, 0.1, 'sine'), 100);
        setTimeout(() => playTone(600, 0.15, 'sine'), 200);
        break;
    }
  }, [playTone]);

  const toggleSound = useCallback(() => {
    isEnabledRef.current = !isEnabledRef.current;
    return isEnabledRef.current;
  }, []);

  const isEnabled = useCallback(() => isEnabledRef.current, []);

  return { playSound, toggleSound, isEnabled };
}
