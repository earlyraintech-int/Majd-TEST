import { Award, Cpu, Lock, Rocket, Sparkles, Star, Trophy } from 'lucide-react';
import {
  STEM_MILESTONE_BADGES,
  StemMilestoneBadge,
  getNextBadge,
  getUnlockedBadges,
} from '../utils/kidFeedback';

interface StemBadgesShelfProps {
  stars: number;
  compact?: boolean;
}

function renderBadgeIcon(badge: StemMilestoneBadge, unlocked: boolean) {
  const cls = unlocked ? 'h-5 w-5' : 'h-4 w-4';
  switch (badge.id) {
    case 'first-spark':
      return <Sparkles className={cls} />;
    case 'tech-explorer':
      return <Rocket className={cls} />;
    case 'logic-builder':
      return <Cpu className={cls} />;
    case 'coding-superstar':
      return <Award className={cls} />;
    case 'stem-champion':
    default:
      return <Trophy className={cls} />;
  }
}

export function StemBadgesShelf({ stars, compact = false }: StemBadgesShelfProps) {
  const unlocked = getUnlockedBadges(stars);
  const nextBadge = getNextBadge(stars);
  const starsRemaining = nextBadge ? Math.max(0, nextBadge.requiredStars - stars) : 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className={compact ? 'text-sm font-bold text-slate-900' : 'text-base font-bold text-slate-900'}>
            Collectible STEM Badges
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            {nextBadge
              ? `Earn ${starsRemaining} more ${starsRemaining === 1 ? 'star' : 'stars'} to unlock ${nextBadge.title}!`
              : 'Amazing work — you unlocked all 5 STEM Milestone Badges!'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
          <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
          <span className="font-mono-tabular">
            {unlocked.length}/{STEM_MILESTONE_BADGES.length}
          </span>
          <span>Unlocked</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {STEM_MILESTONE_BADGES.map((badge) => {
          const isUnlocked = stars >= badge.requiredStars;
          const remaining = Math.max(0, badge.requiredStars - stars);
          return (
            <div
              key={badge.id}
              className={`flex items-center gap-3 rounded-xl border p-3.5 transition-colors ${
                isUnlocked ? badge.cardBg : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  isUnlocked ? badge.iconBg : 'bg-slate-200 text-slate-500'
                }`}
              >
                {isUnlocked ? renderBadgeIcon(badge, true) : <Lock className="h-4 w-4" />}
              </div>
              <div className="min-w-0">
                <div className={`truncate text-xs font-bold ${isUnlocked ? badge.titleText : 'text-slate-600'}`}>
                  {badge.title}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-slate-600">
                  {isUnlocked ? (
                    <span>Unlocked ({badge.requiredStars}★)</span>
                  ) : (
                    <span className="font-mono-tabular">{remaining} more ★</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
