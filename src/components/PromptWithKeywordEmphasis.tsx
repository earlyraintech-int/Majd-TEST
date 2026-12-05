import { Fragment, ReactNode } from 'react';

interface PromptWithKeywordEmphasisProps {
  text: string;
}

const CODE_OR_FORMULA_PATTERN =
  /(=[A-Z]+\([^)]+\)(?:-[A-Z]+\([^)]+\))?|[a-zA-Z_]+\([^)]*\)|INPUT_PULLUP|Ctrl\s*\+\s*(?:Shift\s*\+\s*)?[A-Za-z]+|\b[A-Z]\d+:[A-Z]\d+\b|\bA[0-5]\b|\bpitches\.h\b)/;

const KEY_CONCEPT_TERMS = [
  'NOT',
  'NEVER',
  'FIRST',
  'EXCEPT',
  'BEST',
  'ALWAYS',
  'WRONG',
  'INCORRECT',
  'ONLY',
  'PRIMARY DATA',
  'SECONDARY DATA',
  'CATEGORICAL DATA',
  'DISCRETE DATA',
  'DISCRETE NUMERICAL DATA',
  'MANUAL INPUT',
  'AUTOMATIC INPUT',
  'HYBRID INPUT',
  'HARDWARE',
  'SOFTWARE',
  'SYSTEM SOFTWARE',
  'APPLICATION SOFTWARE',
  'INPUT DEVICE',
  'OUTPUT DEVICE',
  'STORAGE DEVICE',
  'OPERATING SYSTEM',
  'TASK MANAGER',
  'TABLE OF CONTENTS',
  'SERIAL MONITOR',
  'SERIAL PLOTTER',
  'PULL-DOWN',
  'RESISTOR',
  'POTENTIOMETER',
  'BREADBOARD',
  'PIEZO BUZZER',
  'BUZZER',
  'TOUCHSCREEN',
  'MICROPHONE',
  'PROCESSOR',
  'MOTHERBOARD',
  'SPREADSHEET',
  'SUMMARY TABLE',
  'ALGORITHM',
  'FLOWCHART',
  'CONDITIONAL',
  'DEBUGGING',
  'VARIABLE',
  'SCRATCHJR',
  'SCRATCH',
  'ARDUINO',
  'TINKERCAD',
  'AUTOSUM',
  'CANVA',
  'HYPERLINK',
  'ETHERNET',
  'WI-FI',
  'ANODE',
  'CATHODE',
  'DECOMPOSITION',
  'DESCENDING',
  'ASCENDING',
  'OUTLIER',
  'HYPOTHESIS',
  'CYBERBULLYING',
  'PIE CHART',
  'BAR CHART',
  'COLUMN CHART',
  'LINE SPACING',
  'PAGE BREAK',
  'PARALLELOGRAM',
  'DIAMOND',
  'RECTANGLE',
  'BUTTON',
  'SPRITE',
  'REPEAT',
  'STAGE',
  'BACKDROP',
  'COSTUMES',
  'MOUSE',
  'KEYBOARD',
  'MONITOR',
  'PRINTER',
  'SCANNER',
  'PWM',
  'OCR',
  'RAM',
  'CPU',
  'SSD',
  'HDD',
  'LAN',
  'WAN',
  'WWW',
  'URL',
  'GND',
  'LED',
  'HIGH',
  'LOW',
  'TEMPO',
  'ARRAY',
  'LOOP',
];

const CUE_WORDS = new Set(['NOT', 'NEVER', 'FIRST', 'EXCEPT', 'BEST', 'ALWAYS', 'WRONG', 'INCORRECT', 'ONLY']);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const COMBINED_EMPHASIS_REGEX = new RegExp(
  `(${CODE_OR_FORMULA_PATTERN.source}|\\b(?:${KEY_CONCEPT_TERMS.map(escapeRegex).join('|')})\\b)`,
  'gi',
);

export function PromptWithKeywordEmphasis({ text }: PromptWithKeywordEmphasisProps) {
  if (!text) return null;

  const parts = text.split(COMBINED_EMPHASIS_REGEX);

  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null;
        const isMatch = index % 2 === 1;
        if (!isMatch) {
          return <Fragment key={index}>{part}</Fragment>;
        }

        const isCodeOrFormula = new RegExp(`^${CODE_OR_FORMULA_PATTERN.source}$`).test(part);
        if (isCodeOrFormula) {
          return (
            <code
              key={index}
              className="mx-0.5 rounded bg-white px-1.5 py-0.5 font-mono-tabular text-[0.9em] font-semibold text-[#1E3A6D] border border-sky-200/80"
            >
              {part}
            </code>
          );
        }

        const upper = part.toUpperCase();
        if (CUE_WORDS.has(upper) && part === upper) {
          return (
            <span
              key={index}
              className="rounded bg-amber-100/90 px-1 py-0.5 font-bold text-amber-950"
            >
              {part}
            </span>
          );
        }

        return (
          <span
            key={index}
            className="font-bold text-[#1E3A6D] underline decoration-sky-400/75 decoration-2 underline-offset-4"
          >
            {part}
          </span>
        );
      })}
    </>
  );
}

interface QuestionPromptCardProps {
  prompt: string;
  tone?: 'sky' | 'rose' | 'indigo';
  children?: ReactNode;
  className?: string;
}

const TONE_STYLES: Record<'sky' | 'rose' | 'indigo', string> = {
  sky: 'border-sky-200/80 bg-sky-50/70',
  rose: 'border-rose-200/80 bg-rose-50/60',
  indigo: 'border-indigo-200/80 bg-indigo-50/60',
};

export function QuestionPromptCard({
  prompt,
  tone = 'sky',
  children,
  className = '',
}: QuestionPromptCardProps) {
  return (
    <div className={`rounded-xl border p-4 sm:p-5 space-y-3 ${TONE_STYLES[tone]} ${className}`}>
      <h3 className="text-lg sm:text-xl font-semibold leading-snug text-slate-900 text-balance">
        <PromptWithKeywordEmphasis text={prompt} />
      </h3>
      {children}
    </div>
  );
}
