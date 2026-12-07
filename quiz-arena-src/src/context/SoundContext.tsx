import React, { createContext, useCallback, useContext, useRef, useState } from 'react';

interface SoundContextValue {
  muted: boolean;
  toggleMute: () => void;
  playClick: () => void;
  playCorrect: () => void;
  playWrong: () => void;
  playVictory: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('quiz_arena_muted') === '1';
    } catch {
      return false;
    }
  });
  const ctxRef = useRef<AudioContext | null>(null);

  const ensureCtx = () => {
    if (muted || typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current && ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  };

  const tone = useCallback((freq: number, dur: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) => {
    try {
      const ac = ensureCtx();
      if (!ac) return;
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch {
      // ignore autoplay blocks cleanly
    }
  }, [muted]);

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('quiz_arena_muted', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  const playClick = useCallback(() => tone(520, 0.06, 'triangle', 0.05), [tone]);
  const playCorrect = useCallback(() => {
    tone(587.33, 0.12, 'sine', 0.08, 0);
    tone(880, 0.18, 'sine', 0.09, 0.08);
  }, [tone]);
  const playWrong = useCallback(() => {
    tone(240, 0.14, 'sawtooth', 0.05, 0);
    tone(185, 0.2, 'sawtooth', 0.04, 0.08);
  }, [tone]);
  const playVictory = useCallback(() => {
    tone(523.25, 0.14, 'triangle', 0.08, 0);
    tone(659.25, 0.14, 'triangle', 0.08, 0.1);
    tone(783.99, 0.18, 'triangle', 0.09, 0.2);
    tone(1046.5, 0.35, 'triangle', 0.1, 0.32);
  }, [tone]);

  return (
    <SoundContext.Provider value={{ muted, toggleMute, playClick, playCorrect, playWrong, playVictory }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound must be used inside SoundProvider');
  return ctx;
}
