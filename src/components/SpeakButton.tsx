import { RefObject, useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { SpeechRate, useSpeech } from '../context/SpeechContext';

interface SpeakButtonProps {
  text: string;
  speechId: string;
  label?: string;
  stopLabel?: string;
  compact?: boolean;
  className?: string;
}

export function SpeakButton({
  text,
  speechId,
  label = 'Listen',
  stopLabel = 'Stop',
  compact = false,
  className = '',
}: SpeakButtonProps) {
  const { supported, isSpeaking, activeSpeechId, toggleSpeak } = useSpeech();
  if (!supported || !text.trim()) return null;

  const isThisSpeaking = isSpeaking && activeSpeechId === speechId;

  return (
    <button
      type="button"
      data-speech-ignore="true"
      onClick={(e) => {
        e.stopPropagation();
        toggleSpeak(text, speechId);
      }}
      className={`inline-flex items-center gap-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 ${
        compact ? 'min-h-[30px] px-2.5 py-1 text-[11px]' : 'min-h-[36px] px-3 py-1.5 text-xs'
      } ${
        isThisSpeaking
          ? 'bg-[#1E3A6D] text-white hover:bg-[#162C54]'
          : 'border border-slate-200 bg-white text-[#1E3A6D] hover:border-[#1E3A6D]/40 hover:bg-slate-50'
      } ${className}`}
    >
      {isThisSpeaking ? (
        <>
          <Square className={compact ? 'h-3 w-3 fill-current' : 'h-3.5 w-3.5 fill-current'} />
          <span>{stopLabel}</span>
        </>
      ) : (
        <>
          <Volume2 className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

interface BrowserVoiceBarProps {
  pageRef: RefObject<HTMLElement | null>;
}

export function BrowserVoiceBar({ pageRef }: BrowserVoiceBarProps) {
  const {
    supported,
    isSpeaking,
    activeSpeechId,
    rate,
    setRate,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    speak,
    stop,
    readSelectionOrContainer,
  } = useSpeech();

  const [selectedSnippet, setSelectedSnippet] = useState('');

  useEffect(() => {
    if (!supported) return;
    const handleSelectionChange = () => {
      const text = window.getSelection()?.toString().trim() ?? '';
      setSelectedSnippet(text);
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [supported]);

  if (!supported) return null;

  const isReadingPage = isSpeaking && activeSpeechId === 'global-page-reader';

  return (
    <div
      data-speech-ignore="true"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => readSelectionOrContainer(pageRef.current, 'global-page-reader')}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            isReadingPage
              ? 'bg-[#1E3A6D] text-white hover:bg-[#162C54]'
              : 'border border-[#1E3A6D]/30 bg-white text-[#1E3A6D] hover:bg-slate-50'
          }`}
        >
          {isReadingPage ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Stop Page Reader</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5" />
              <span>{selectedSnippet ? 'Read Highlighted Text' : 'Read Page Aloud'}</span>
            </>
          )}
        </button>

        {selectedSnippet && !isReadingPage && (
          <button
            type="button"
            onClick={() => speak(selectedSnippet, 'global-selection-reader')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap shrink-0"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Speak Selection ({selectedSnippet.split(/\s+/).length} words)</span>
          </button>
        )}

        {isSpeaking && !isReadingPage && (
          <button
            type="button"
            onClick={stop}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Stop Audio</span>
          </button>
        )}

        <span className="hidden text-xs text-slate-500 lg:inline">
          Browser voice reader ready · Highlight any text or click Listen on any card
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          {(
            [
              { val: '0.8', label: '0.8x Slow' },
              { val: '1.0', label: '1.0x Normal' },
              { val: '1.15', label: '1.15x Fast' },
            ] as Array<{ val: SpeechRate; label: string }>
          ).map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setRate(opt.val)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                rate === opt.val ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {voices.length > 1 && (
          <select
            aria-label="Select browser reading voice"
            value={selectedVoiceURI}
            onChange={(e) => setSelectedVoiceURI(e.target.value)}
            className="h-[34px] max-w-[185px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#1E3A6D] focus:outline-none"
          >
            {voices.map((voice) => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
