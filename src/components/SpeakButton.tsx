import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { SpeechRate, useSpeech } from '../context/SpeechContext';

interface SpeakButtonProps {
  text: string;
  speechId: string;
  label?: string;
  stopLabel?: string;
  compact?: boolean;
  iconOnly?: boolean;
  className?: string;
}

export function SpeakButton({
  text,
  speechId,
  label = 'Listen',
  stopLabel = 'Stop',
  compact = false,
  iconOnly = false,
  className = '',
}: SpeakButtonProps) {
  const { supported, isSpeaking, activeSpeechId, toggleSpeak } = useSpeech();
  if (!supported || !text.trim()) return null;

  const isThisSpeaking = isSpeaking && activeSpeechId === speechId;

  if (iconOnly) {
    return (
      <button
        type="button"
        data-speech-ignore="true"
        aria-label={isThisSpeaking ? stopLabel : label}
        title={isThisSpeaking ? stopLabel : label}
        onClick={(e) => {
          e.stopPropagation();
          toggleSpeak(text, speechId);
        }}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A6D] ${
          isThisSpeaking
            ? 'border-[#1E3A6D] bg-[#1E3A6D] text-white hover:bg-[#162C54]'
            : 'border-slate-200 bg-white text-slate-500 hover:border-[#1E3A6D]/40 hover:bg-slate-50 hover:text-[#1E3A6D]'
        } ${className}`}
      >
        {isThisSpeaking ? (
          <Square className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </button>
    );
  }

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

export function BrowserVoiceBar({ className = 'mb-6' }: { className?: string } = {}) {
  const {
    supported,
    isSpeaking,
    rate,
    setRate,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    speak,
    stop,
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

  return (
    <div
      data-speech-ignore="true"
      className={`no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-semibold text-slate-600">Voice Reader</span>

        {selectedSnippet && (
          <button
            type="button"
            onClick={() => speak(selectedSnippet, 'global-selection-reader')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap shrink-0"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Speak Selection ({selectedSnippet.split(/\s+/).length} words)</span>
          </button>
        )}

        {isSpeaking && (
          <button
            type="button"
            onClick={stop}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Stop Audio</span>
          </button>
        )}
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

        {voices.length > 0 && (
          <select
            aria-label="Select browser reading voice"
            value={selectedVoiceURI}
            onChange={(e) => setSelectedVoiceURI(e.target.value)}
            className="h-[34px] max-w-[185px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#1E3A6D] focus:outline-none"
          >
            <option value="">Browser Default Voice</option>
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
