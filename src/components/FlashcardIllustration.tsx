import { ReactNode } from 'react';
import { renderExtraIllustration } from './flashcards/extraIllustrations';
import { renderIctIllustration } from './flashcards/ictIllustrations';
import { renderStemIllustration } from './flashcards/stemIllustrations';

interface FlashcardIllustrationProps {
  term: string;
  size?: 'stage' | 'grid' | 'mini' | 'thumb' | 'unit';
}

function lookupIllustration(key: string): ReactNode | null {
  return (
    renderIctIllustration(key) ??
    renderStemIllustration(key) ??
    renderExtraIllustration(key)
  );
}

function resolveIllustrationKey(raw: string): string {
  const k = raw.toLowerCase().trim();

  if (lookupIllustration(k)) return k;

  // Exact / phrase priority mapping for Unit titles & Category Sorter labels
  if (k.includes('parts of a computer') || k.includes('computer components')) return 'parts_of_computer';
  if (k.includes('uses of computers')) return 'uses_of_computers';
  if (k.includes('series') && k.includes('parallel')) return 'series_parallel';
  if (k.includes('traffic light')) return 'traffic_light';
  if (k.includes('online safety')) return 'online_safety';
  if (k.includes('cloud')) return 'cloud_storage';
  if (k.includes('manual') && k.includes('automatic')) return 'automatic_input';
  if (k.includes('barcode') || k.includes('rfid') || k.includes('sensor')) return 'automatic_input';
  if (k.includes('directional') || k.includes('north') || k.includes('compass')) return 'directions';
  if (k.includes('lightbot') || k.includes('rapid router') || k.includes('code.org') || k.includes('rodocodo')) {
    return 'coding_games';
  }
  if (k.includes('paint') || k.includes('tux paint') || k.includes('eraser') || k.includes('fill tool')) return 'paint';
  if (k.includes('stamp')) return 'stamps';
  if (k.includes('green flag')) return 'green flag';
  if (k.includes('scratchjr') || k.includes('scratch')) return 'sprite';
  if (k.includes('potentiometer') || k.includes('ldr')) return 'potentiometer';
  if (k.includes('analogread') || k.includes('0–1023')) return 'analogread()';
  if (k.includes('analogwrite') || k.includes('pwm') || k.includes('brightness')) return 'analogwrite()';
  if (k.includes('digitalread') || k.includes('pushbutton') || k.includes('push button')) return 'digitalread()';
  if (k.includes('digitalwrite')) return 'digitalwrite()';
  if (k.includes('input_pullup') || k.includes('pull-down')) return 'input_pullup';
  if (k.includes('map(')) return 'map()';
  if (k.includes('tone(') || k.includes('notone') || k.includes('melod') || k.includes('pitches')) return 'tone() / notone()';
  if (k.includes('buzzer')) return 'buzzer';
  if (k.includes('resistor') || k.includes('220-ohm')) return 'resistor';
  if (k.includes('breadboard')) return 'breadboard';
  if (k.includes('arduino ide') || k.includes('setup()')) return 'arduino ide';
  if (k.includes('arduino')) return 'arduino';
  if (k.includes('led')) return 'led';
  if (k.includes('flowchart') || k.includes('diamond') || k.includes('oval') || k.includes('rectangle')) return 'flowchart';
  if (k.includes('if / else') || k.includes('if-else') || k.includes('conditional')) return 'conditional';
  if (k.includes('repeat') || k.includes('loop')) return 'repeat block';
  if (k.includes('debug') || k.includes('bug')) return 'debugging';
  if (k.includes('sequenc')) return 'sequencing';
  if (k.includes('algorithm')) return 'algorithm';
  if (k.includes('decomposition')) return 'decomposition';
  if (k.includes('variable')) return 'variable';
  if (k.includes('array')) return 'array';
  if (k.includes('tinkercad')) return 'tinkercad';
  if (k.includes('serial monitor')) return 'serial monitor';
  if (k.includes('serial plotter')) return 'serial plotter';
  if (k.includes('canva') || k.includes('poster') || k.includes('template')) return 'template';
  if (k.includes('word') || k.includes('bullet') || k.includes('formatting') || k.includes('margins')) return 'word_formatting';
  if (k.includes('bar graph') || k.includes('chart')) return 'bar graph';
  if (k.includes('excel') || k.includes('spreadsheet') || k.includes('cell') || k.includes('table')) return 'table / cell';
  if (k.includes('average') || k.includes('max(') || k.includes('min(') || k.includes('sum(') || k.includes('formula')) {
    return 'function';
  }
  if (k.includes('sorting') || k.includes('organis')) return 'sorting';
  if (k.includes('descending') || k.includes('ascending')) return 'descending order';
  if (k.includes('categorical') || k.includes('favourite')) return 'categorical data';
  if (k.includes('discrete') || k.includes('runs scored') || k.includes('siblings') || k.includes('goals')) return 'discrete data';
  if (k.includes('primary data')) return 'primary data';
  if (k.includes('secondary data')) return 'secondary data';
  if (k.includes('statistical')) return 'statistical investigation';
  if (k.includes('task manager')) return 'task manager';
  if (k.includes('operating system')) return 'operating system';
  if (k.includes('ram') || k.includes('temporary')) return 'ram';
  if (k.includes('byte') || k.includes('bit') || k.includes('terabyte') || k.includes('storage unit')) return 'byte';
  if (k.includes('hard drive') || k.includes('hdd')) return 'hard drive';
  if (k.includes('ssd')) return 'ssd';
  if (k.includes('usb') || k.includes('backup') || k.includes('storage')) return 'storage';
  if (k.includes('folder') || k.includes('file')) return 'folder';
  if (k.includes('touchscreen')) return 'touchscreen';
  if (k.includes('touchpad')) return 'touchpad';
  if (k.includes('double-click')) return 'double-click';
  if (k.includes('mouse')) return 'mouse';
  if (k.includes('keyboard') || k.includes('key')) return 'keyboard';
  if (k.includes('microphone') || k.includes('mic')) return 'microphone';
  if (k.includes('speaker')) return 'speakers';
  if (k.includes('camera')) return 'camera';
  if (k.includes('printer')) return 'printer';
  if (k.includes('monitor')) return 'monitor';
  if (k.includes('cpu')) return 'cpu';
  if (k.includes('microphone')) return 'microphone';
  if (k.includes('hardware')) return 'hardware';
  if (k.includes('software') || k.includes('program') || k.includes('app')) return 'software';
  if (k.includes('input')) return 'input device';
  if (k.includes('output')) return 'output device';
  if (k.includes('robot')) return 'robot';
  if (k.includes('wi-fi') || k.includes('wireless')) return 'wi-fi';
  if (k.includes('ethernet') || k.includes('wired')) return 'ethernet';
  if (k.includes('lan') || k.includes('school computer lab')) return 'lan';
  if (k.includes('wan') || k.includes('countries')) return 'wan';
  if (k.includes('network') || k.includes('messenger')) return 'computer network';
  if (k.includes('internet') || k.includes('www') || k.includes('web')) return 'www';
  if (k.includes('digital device') || k.includes('computing device') || k.includes('portable')) return 'portable';
  if (k.includes('data')) return 'data';

  return k;
}

export function FlashcardIllustration({ term, size = 'stage' }: FlashcardIllustrationProps) {
  const resolvedKey = resolveIllustrationKey(term);
  const artwork =
    lookupIllustration(resolvedKey) ?? (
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
      ? 'mx-auto h-40 w-full max-w-[300px] sm:h-44 sm:max-w-[330px] p-2'
      : size === 'grid'
        ? 'mx-auto h-32 w-full p-2'
        : size === 'unit'
          ? 'h-32 w-full sm:h-36 p-2'
          : size === 'mini'
            ? 'mx-auto h-24 w-44 shrink-0 p-1.5'
            : 'h-14 w-24 shrink-0 p-1';

  return (
    <div
      className={`flex items-center justify-center overflow-hidden rounded-lg border border-slate-200/80 bg-gradient-to-b from-slate-50 to-white ${containerDimensions}`}
    >
      {artwork}
    </div>
  );
}
