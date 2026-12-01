import { renderIctIllustration } from './flashcards/ictIllustrations';
import { renderStemIllustration } from './flashcards/stemIllustrations';

interface FlashcardIllustrationProps {
  term: string;
  size?: 'stage' | 'grid' | 'mini';
}

export function FlashcardIllustration({ term, size = 'stage' }: FlashcardIllustrationProps) {
  const normalizedKey = term.toLowerCase().trim();
  const artwork =
    renderIctIllustration(normalizedKey) ??
    renderStemIllustration(normalizedKey) ?? (
      <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
        <rect x="40" y="24" width="200" height="108" rx="12" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2.5" />
        <rect x="58" y="42" width="164" height="24" rx="6" fill="#1E3A6D" />
        <text x="140" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
          ICT & STEM Concept
        </text>
        <circle cx="104" cy="96" r="14" fill="#38BDF8" />
        <rect x="132" y="84" width="76" height="10" rx="3" fill="#94A3B8" />
        <rect x="132" y="100" width="56" height="8" rx="3" fill="#CBD5E1" />
      </svg>
    );

  const containerDimensions =
    size === 'stage'
      ? 'h-40 w-full max-w-[300px] sm:h-44 sm:max-w-[330px]'
      : size === 'grid'
        ? 'h-32 w-full'
        : 'h-24 w-44 shrink-0';

  return (
    <div
      className={`mx-auto flex items-center justify-center overflow-hidden rounded-lg border border-slate-200/80 bg-gradient-to-b from-slate-50 to-white p-2 ${containerDimensions}`}
    >
      {artwork}
    </div>
  );
}
