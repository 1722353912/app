import { useState, useEffect, useCallback, useRef } from 'react';
import { logger } from '@lark-apaas/client-toolkit-lite';

interface UseSpeechOptions {
  onBoundary?: (charIndex: number, charLength: number) => void;
  onEnd?: () => void;
  onStart?: () => void;
}

interface VoiceInfo {
  name: string;
  lang: string;
  voiceURI: string;
  default: boolean;
  localService: boolean;
}

export function useSpeech(options: UseSpeechOptions = {}) {
  const [voices, setVoices] = useState<VoiceInfo[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }

    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      setVoices(
        v.map((voice) => ({
          name: voice.name,
          lang: voice.lang,
          voiceURI: voice.voiceURI,
          default: voice.default,
          localService: voice.localService,
        })),
      );
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speak = useCallback(
    (text: string, opts: { voiceId?: string; rate?: number; pitch?: number; volume?: number } = {}) => {
      if (!isSupported || !text.trim()) return;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);

      if (opts.voiceId) {
        const voice = window.speechSynthesis.getVoices().find((v) => v.voiceURI === opts.voiceId || v.name === opts.voiceId);
        if (voice) {
          utterance.voice = voice;
        }
      }

      utterance.rate = opts.rate ?? 1;
      utterance.pitch = opts.pitch ?? 1;
      utterance.volume = opts.volume ?? 1;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
        setCurrentCharIndex(0);
        options.onStart?.();
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setCurrentCharIndex(0);
        options.onEnd?.();
      };

      utterance.onerror = (event) => {
        logger.error('Speech error:', event.error);
        setIsSpeaking(false);
        setIsPaused(false);
      };

      utterance.onboundary = (event) => {
        if (event.charIndex !== undefined) {
          setCurrentCharIndex(event.charIndex);
          options.onBoundary?.(event.charIndex, event.charLength ?? 1);
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, options],
  );

  const pause = useCallback(() => {
    if (isSupported && isSpeaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isSupported, isSpeaking]);

  const resume = useCallback(() => {
    if (isSupported && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, [isSupported, isPaused]);

  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
      setCurrentCharIndex(0);
    }
  }, [isSupported]);

  const getVoicesByLang = useCallback(
    (langPrefix: string) => {
      return voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix.toLowerCase()));
    },
    [voices],
  );

  const estimateDuration = useCallback(
    (text: string, rate: number = 1): number => {
      const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
      const otherChars = text.length - chineseChars;
      const chineseSeconds = chineseChars / (4.5 * rate);
      const otherSeconds = otherChars / (15 * rate);
      return Math.round((chineseSeconds + otherSeconds) * 10) / 10;
    },
    [],
  );

  return {
    voices,
    isSpeaking,
    isPaused,
    isSupported,
    currentCharIndex,
    speak,
    pause,
    resume,
    stop,
    getVoicesByLang,
    estimateDuration,
  };
}
