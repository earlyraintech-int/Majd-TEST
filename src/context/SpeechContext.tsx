import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type SpeechRate = '0.8' | '1.0' | '1.15';

interface SpeechContextValue {
  supported: boolean;
  isSpeaking: boolean;
  activeSpeechId: string | null;
  rate: SpeechRate;
  setRate: (rate: SpeechRate) => void;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string;
  setSelectedVoiceURI: (uri: string) => void;
  speak: (text: string, id?: string) => void;
  toggleSpeak: (text: string, id: string) => void;
  stop: () => void;
  readSelectionOrContainer: (container: HTMLElement | null, id?: string) => void;
}

const SpeechContext = createContext<SpeechContextValue | null>(null);

function splitIntoSpeechChunks(rawText: string): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if (sentence.length > 220) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      const words = sentence.split(' ');
      let part = '';
      for (const word of words) {
        if ((part + ' ' + word).trim().length > 200) {
          if (part) chunks.push(part.trim());
          part = word;
        } else {
          part = part ? `${part} ${word}` : word;
        }
      }
      if (part) chunks.push(part.trim());
      continue;
    }

    if ((current + ' ' + sentence).trim().length > 220) {
      if (current) chunks.push(current.trim());
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}

export function extractReadableTextFromElement(container: HTMLElement | null): string {
  if (!container) return '';
  const blocks = container.querySelectorAll('h1, h2, h3, h4, p, li, th, td, caption');
  const seen = new Set<string>();
  const lines: string[] = [];

  blocks.forEach((node) => {
    if (node.closest('[data-speech-ignore="true"]') || node.closest('svg')) return;
    const text = (node.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text || seen.has(text)) return;
    seen.add(text);
    lines.push(text);
  });

  if (lines.length === 0) {
    return (container.innerText || '').replace(/\s+/g, ' ').trim();
  }
  return lines.join('. ');
}

export function SpeechProvider({ children }: { children: ReactNode }) {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [rate, setRate] = useState<SpeechRate>('1.0');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const seqRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;

    const loadVoices = () => {
      const all = synth.getVoices();
      const english = all.filter((v) => v.lang.toLowerCase().startsWith('en'));
      const usable = english.length > 0 ? english : all;
      setVoices(usable);
      setSelectedVoiceURI((prev) => (prev && usable.some((v) => v.voiceURI === prev) ? prev : ''));
    };

    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
      clearPendingTimer();
      activeUtteranceRef.current = null;
      synth.cancel();
    };
  }, [clearPendingTimer, supported]);

  const stop = useCallback(() => {
    seqRef.current += 1;
    clearPendingTimer();
    activeUtteranceRef.current = null;
    if (supported) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
    }
    setIsSpeaking(false);
    setActiveSpeechId(null);
  }, [clearPendingTimer, supported]);

  const speak = useCallback(
    (text: string, id = 'default') => {
      if (!supported) return;
      const chunks = splitIntoSpeechChunks(text);
      if (chunks.length === 0) return;

      const synth = window.speechSynthesis;
      const wasActive = synth.speaking || synth.pending;

      seqRef.current += 1;
      const currentSeq = seqRef.current;
      clearPendingTimer();
      activeUtteranceRef.current = null;

      if (wasActive) {
        synth.cancel();
      }

      setActiveSpeechId(id);
      setIsSpeaking(true);

      const chosenVoice = voices.find((v) => v.voiceURI === selectedVoiceURI);

      const speakChunkAt = (idx: number, allowVoiceFallback = true) => {
        if (seqRef.current !== currentSeq) return;
        if (idx >= chunks.length) {
          activeUtteranceRef.current = null;
          setIsSpeaking(false);
          setActiveSpeechId(null);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[idx]);
        activeUtteranceRef.current = utterance;

        if (allowVoiceFallback && chosenVoice) {
          utterance.voice = chosenVoice;
          utterance.lang = chosenVoice.lang;
        } else {
          utterance.lang = 'en-US';
        }
        utterance.rate = Number(rate);
        utterance.pitch = 1.0;

        utterance.onend = () => {
          if (seqRef.current !== currentSeq) return;
          speakChunkAt(idx + 1, allowVoiceFallback);
        };
        utterance.onerror = (event) => {
          if (seqRef.current !== currentSeq) return;
          const errCode = (event as SpeechSynthesisErrorEvent | undefined)?.error;
          if (errCode === 'canceled' || errCode === 'interrupted') {
            return;
          }
          if (allowVoiceFallback && chosenVoice) {
            speakChunkAt(idx, false);
            return;
          }
          activeUtteranceRef.current = null;
          setIsSpeaking(false);
          setActiveSpeechId(null);
        };

        if (synth.paused) {
          synth.resume();
        }
        synth.speak(utterance);
      };

      if (wasActive) {
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          speakChunkAt(0, true);
        }, 60);
      } else {
        speakChunkAt(0, true);
      }
    },
    [clearPendingTimer, rate, selectedVoiceURI, supported, voices],
  );

  const toggleSpeak = useCallback(
    (text: string, id: string) => {
      if (isSpeaking && activeSpeechId === id) {
        stop();
      } else {
        speak(text, id);
      }
    },
    [activeSpeechId, isSpeaking, speak, stop],
  );

  const readSelectionOrContainer = useCallback(
    (container: HTMLElement | null, id = 'page-reader') => {
      if (!supported) return;
      if (isSpeaking && activeSpeechId === id) {
        stop();
        return;
      }
      const selectionText = typeof window !== 'undefined' ? window.getSelection()?.toString().trim() ?? '' : '';
      const textToRead = selectionText || extractReadableTextFromElement(container);
      if (textToRead) {
        speak(textToRead, id);
      }
    },
    [activeSpeechId, isSpeaking, speak, stop, supported],
  );

  return (
    <SpeechContext.Provider
      value={{
        supported,
        isSpeaking,
        activeSpeechId,
        rate,
        setRate,
        voices,
        selectedVoiceURI,
        setSelectedVoiceURI,
        speak,
        toggleSpeak,
        stop,
        readSelectionOrContainer,
      }}
    >
      {children}
    </SpeechContext.Provider>
  );
}

export function useSpeech() {
  const ctx = useContext(SpeechContext);
  if (!ctx) {
    throw new Error('useSpeech must be used inside a SpeechProvider');
  }
  return ctx;
}
