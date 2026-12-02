const STARS_STORAGE_KEY = 'majd_kid_stars_total';
const SOUND_STORAGE_KEY = 'majd_kid_sound_enabled';
const BEAT_CLOCK_BEST_PREFIX = 'majd_beat_clock_best_';
const STARS_EVENT_NAME = 'majd-stars-updated';
const CONFETTI_EVENT_NAME = 'majd-celebrate-confetti';
const BADGE_UNLOCK_EVENT_NAME = 'majd-badge-unlocked';

export interface StemMilestoneBadge {
  id: string;
  title: string;
  subtitle: string;
  requiredStars: number;
  accentHex: string;
  cardBg: string;
  iconBg: string;
  titleText: string;
}

export const STEM_MILESTONE_BADGES: StemMilestoneBadge[] = [
  {
    id: 'first-spark',
    title: 'First Spark',
    subtitle: 'Earned 5 stars',
    requiredStars: 5,
    accentHex: '#0284C7',
    cardBg: 'border-sky-300 bg-sky-50',
    iconBg: 'bg-[#0284C7] text-white',
    titleText: 'text-sky-950',
  },
  {
    id: 'tech-explorer',
    title: 'Tech Explorer',
    subtitle: 'Earned 15 stars',
    requiredStars: 15,
    accentHex: '#059669',
    cardBg: 'border-emerald-300 bg-emerald-50',
    iconBg: 'bg-[#059669] text-white',
    titleText: 'text-emerald-950',
  },
  {
    id: 'logic-builder',
    title: 'Logic Builder',
    subtitle: 'Earned 30 stars',
    requiredStars: 30,
    accentHex: '#D97706',
    cardBg: 'border-amber-300 bg-amber-50',
    iconBg: 'bg-[#D97706] text-white',
    titleText: 'text-amber-950',
  },
  {
    id: 'coding-superstar',
    title: 'Coding Superstar',
    subtitle: 'Earned 50 stars',
    requiredStars: 50,
    accentHex: '#E11D48',
    cardBg: 'border-rose-300 bg-rose-50',
    iconBg: 'bg-[#E11D48] text-white',
    titleText: 'text-rose-950',
  },
  {
    id: 'stem-champion',
    title: 'STEM Champion',
    subtitle: 'Earned 100 stars',
    requiredStars: 100,
    accentHex: '#4F46E5',
    cardBg: 'border-indigo-300 bg-indigo-50',
    iconBg: 'bg-[#4F46E5] text-white',
    titleText: 'text-indigo-950',
  },
];

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function getKidSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setKidSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent(STARS_EVENT_NAME));
  } catch {
    // Ignore storage quota errors
  }
}

export function getKidStars(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(STARS_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function getUnlockedBadges(stars: number): StemMilestoneBadge[] {
  return STEM_MILESTONE_BADGES.filter((badge) => stars >= badge.requiredStars);
}

export function getNextBadge(stars: number): StemMilestoneBadge | null {
  return STEM_MILESTONE_BADGES.find((badge) => stars < badge.requiredStars) ?? null;
}

export function triggerCelebrationBurst(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(CONFETTI_EVENT_NAME));
}

export function subscribeCelebrationBurst(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(CONFETTI_EVENT_NAME, handler);
  return () => {
    window.removeEventListener(CONFETTI_EVENT_NAME, handler);
  };
}

export function subscribeBadgeUnlock(callback: (badge: StemMilestoneBadge) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const customEvent = event as CustomEvent<StemMilestoneBadge>;
    if (customEvent.detail) {
      callback(customEvent.detail);
    }
  };
  window.addEventListener(BADGE_UNLOCK_EVENT_NAME, handler);
  return () => {
    window.removeEventListener(BADGE_UNLOCK_EVENT_NAME, handler);
  };
}

export function addKidStars(amount: number): number {
  if (typeof window === 'undefined' || amount <= 0) return getKidStars();
  const prev = getKidStars();
  const next = prev + amount;
  try {
    window.localStorage.setItem(STARS_STORAGE_KEY, String(next));
    window.dispatchEvent(new CustomEvent(STARS_EVENT_NAME));
  } catch {
    // Ignore storage quota errors
  }

  const newlyUnlocked = STEM_MILESTONE_BADGES.filter(
    (badge) => prev < badge.requiredStars && next >= badge.requiredStars,
  );
  if (newlyUnlocked.length > 0) {
    const topUnlocked = newlyUnlocked[newlyUnlocked.length - 1];
    window.dispatchEvent(new CustomEvent<StemMilestoneBadge>(BADGE_UNLOCK_EVENT_NAME, { detail: topUnlocked }));
    triggerCelebrationBurst();
  }

  return next;
}

export function subscribeKidFeedback(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(STARS_EVENT_NAME, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(STARS_EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
}

export function getBeatClockBest(gradeLevel: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(`${BEAT_CLOCK_BEST_PREFIX}${gradeLevel}`);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveBeatClockBest(gradeLevel: string, score: number): number {
  const prev = getBeatClockBest(gradeLevel);
  const nextBest = Math.max(prev, score);
  if (typeof window !== 'undefined' && nextBest > prev) {
    try {
      window.localStorage.setItem(`${BEAT_CLOCK_BEST_PREFIX}${gradeLevel}`, String(nextBest));
    } catch {
      // Ignore storage quota errors
    }
  }
  return nextBest;
}

function playNotes(notes: Array<{ freq: number; delay: number; duration: number; type?: OscillatorType; gain?: number }>) {
  if (!getKidSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = note.type ?? 'triangle';
      osc.frequency.setValueAtTime(note.freq, now + note.delay);

      const peak = note.gain ?? 0.12;
      gain.gain.setValueAtTime(0.0001, now + note.delay);
      gain.gain.exponentialRampToValueAtTime(peak, now + note.delay + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.duration + 0.02);
    }
  } catch {
    // Never break gameplay if audio is blocked
  }
}

export function playHappyDing(): void {
  playNotes([
    { freq: 523.25, delay: 0, duration: 0.14, type: 'triangle', gain: 0.12 },
    { freq: 659.25, delay: 0.08, duration: 0.22, type: 'triangle', gain: 0.13 },
  ]);
}

export function playGentleTryAgain(): void {
  playNotes([{ freq: 246.94, delay: 0, duration: 0.18, type: 'sine', gain: 0.09 }]);
}

export function playCelebrationFanfare(): void {
  triggerCelebrationBurst();
  playNotes([
    { freq: 523.25, delay: 0, duration: 0.12, type: 'triangle', gain: 0.12 },
    { freq: 659.25, delay: 0.09, duration: 0.12, type: 'triangle', gain: 0.12 },
    { freq: 783.99, delay: 0.18, duration: 0.14, type: 'triangle', gain: 0.13 },
    { freq: 1046.5, delay: 0.28, duration: 0.34, type: 'triangle', gain: 0.14 },
  ]);
}
