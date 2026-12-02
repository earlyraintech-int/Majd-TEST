import { ReactNode } from 'react';

export function renderExtraIllustration(key: string): ReactNode | null {
  switch (key) {
    case 'parts_of_computer':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Monitor */}
          <rect x="70" y="18" width="112" height="72" rx="7" fill="#1E293B" />
          <rect x="78" y="25" width="96" height="56" rx="4" fill="#BAE6FD" />
          <rect x="116" y="90" width="20" height="10" fill="#64748B" />
          <rect x="98" y="100" width="56" height="6" rx="3" fill="#475569" />
          {/* CPU Tower */}
          <rect x="194" y="22" width="44" height="84" rx="6" fill="#334155" />
          <circle cx="216" cy="54" r="6" fill="#38BDF8" />
          <rect x="202" y="30" width="28" height="8" rx="2" fill="#1E293B" />
          {/* Speakers */}
          <rect x="30" y="54" width="28" height="46" rx="5" fill="#1E3A6D" />
          <circle cx="44" cy="70" r="7" fill="#38BDF8" />
          <circle cx="44" cy="87" r="5" fill="#94A3B8" />
          {/* Keyboard & Mouse */}
          <rect x="70" y="114" width="102" height="22" rx="4" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
          <rect x="184" y="112" width="24" height="28" rx="10" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <line x1="196" y1="112" x2="196" y2="124" stroke="#475569" strokeWidth="1.5" />
        </svg>
      );

    case 'keyboard':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="26" y="34" width="228" height="88" rx="10" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.5" />
          {[40, 68, 96, 124, 152, 180, 208].map((x) => (
            <g key={x}>
              <rect x={x} y="46" width="22" height="18" rx="3" fill="#FFFFFF" stroke="#94A3B8" />
              <rect x={x + 6} y="68" width="22" height="18" rx="3" fill="#FFFFFF" stroke="#94A3B8" />
            </g>
          ))}
          <rect x="40" y="92" width="42" height="18" rx="3" fill="#F59E0B" />
          <rect x="88" y="92" width="104" height="18" rx="3" fill="#2563EB" />
          <rect x="198" y="92" width="42" height="18" rx="3" fill="#10B981" />
          <text x="140" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Type Letters, Numbers & Special Keys
          </text>
        </svg>
      );

    case 'mouse':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <path d="M140 12 V30" stroke="#64748B" strokeWidth="3" />
          <rect x="104" y="30" width="72" height="102" rx="34" fill="#FFFFFF" stroke="#334155" strokeWidth="3" />
          <line x1="104" y1="74" x2="176" y2="74" stroke="#334155" strokeWidth="2.5" />
          <line x1="140" y1="30" x2="140" y2="74" stroke="#334155" strokeWidth="2.5" />
          <path d="M107 72 C107 46 119 32 138 32 V72 Z" fill="#DBEAFE" />
          <rect x="135" y="44" width="10" height="18" rx="4" fill="#2563EB" />
          <text x="80" y="54" textAnchor="end" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Click
          </text>
          <text x="196" y="54" fontSize="10" fontWeight="700" fill="#64748B">
            Right-click
          </text>
        </svg>
      );

    case 'speakers':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="52" y="28" width="54" height="100" rx="8" fill="#1E3A6D" />
          <circle cx="79" cy="56" r="10" fill="#38BDF8" />
          <circle cx="79" cy="94" r="18" fill="#334155" stroke="#94A3B8" strokeWidth="3" />
          <circle cx="79" cy="94" r="6" fill="#38BDF8" />
          {/* Sound waves */}
          <path d="M126 58 A24 24 0 0 1 126 98" stroke="#2563EB" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M144 44 A40 40 0 0 1 144 112" stroke="#38BDF8" strokeWidth="4" fill="none" strokeLinecap="round" />
          <text x="200" y="84" textAnchor="middle" fontSize="26" fontWeight="800" fill="#1E3A6D">
            ♪ ♫
          </text>
        </svg>
      );

    case 'microphone':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="118" y="24" width="44" height="64" rx="22" fill="#334155" />
          <line x1="126" y1="44" x2="154" y2="44" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="126" y1="56" x2="154" y2="56" stroke="#94A3B8" strokeWidth="2.5" />
          <path d="M104 66 A36 36 0 0 0 176 66" stroke="#1E3A6D" strokeWidth="4" fill="none" />
          <line x1="140" y1="102" x2="140" y2="124" stroke="#1E3A6D" strokeWidth="4" />
          <rect x="114" y="124" width="52" height="8" rx="4" fill="#475569" />
          <path d="M84 44 A18 18 0 0 0 84 74" stroke="#10B981" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <text x="140" y="148" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
            Voice & Sound Goes IN
          </text>
        </svg>
      );

    case 'camera':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="66" y="40" width="148" height="84" rx="12" fill="#1E293B" />
          <rect x="114" y="26" width="52" height="16" rx="5" fill="#334155" />
          <circle cx="140" cy="82" r="28" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="140" cy="82" r="14" fill="#0F172A" />
          <circle cx="134" cy="76" r="4" fill="#FFFFFF" />
          <circle cx="192" cy="56" r="5" fill="#FBBF24" />
          <text x="140" y="144" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Captures Pictures & Video IN
          </text>
        </svg>
      );

    case 'printer':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="94" y="20" width="92" height="26" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
          <rect x="58" y="46" width="164" height="58" rx="10" fill="#334155" />
          <circle cx="196" cy="64" r="4.5" fill="#34D399" />
          {/* Printed sheet coming out */}
          <rect x="90" y="84" width="100" height="52" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="106" y1="100" x2="174" y2="100" stroke="#2563EB" strokeWidth="3" />
          <line x1="106" y1="112" x2="162" y2="112" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="106" y1="124" x2="168" y2="124" stroke="#94A3B8" strokeWidth="2.5" />
        </svg>
      );

    case 'paint':
    case 'fill tool':
    case 'eraser':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="18" width="224" height="120" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          {/* Canvas shapes */}
          <circle cx="94" cy="74" r="28" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
          <polygon points="154,104 186,44 218,104" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
          {/* Paint bucket + Brush + Eraser row */}
          <rect x="44" y="114" width="22" height="14" rx="3" fill="#F472B6" stroke="#DB2777" strokeWidth="1.5" />
          <circle cx="92" cy="121" r="7" fill="#EF4444" />
          <circle cx="114" cy="121" r="7" fill="#F59E0B" />
          <circle cx="136" cy="121" r="7" fill="#10B981" />
          <circle cx="158" cy="121" r="7" fill="#2563EB" />
          <text x="206" y="125" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Paint & Tools
          </text>
        </svg>
      );

    case 'uses_of_computers':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="20" width="106" height="52" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <text x="81" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#B45309">
            For Fun
          </text>
          <text x="81" y="61" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#92400E">
            Games & Music
          </text>

          <rect x="146" y="20" width="106" height="52" rx="8" fill="#DCFCE7" stroke="#10B981" strokeWidth="2" />
          <text x="199" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
            Talk / Message
          </text>
          <text x="199" y="61" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#065F46">
            Calls & Chats
          </text>

          <rect x="28" y="84" width="106" height="52" rx="8" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2" />
          <text x="81" y="109" textAnchor="middle" fontSize="11" fontWeight="800" fill="#BE185D">
            Make Things
          </text>
          <text x="81" y="125" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#9D174D">
            Draw & Write
          </text>

          <rect x="146" y="84" width="106" height="52" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="199" y="109" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">
            Find Out
          </text>
          <text x="199" y="125" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#1E3A6D">
            Search & Learn
          </text>
        </svg>
      );

    case 'directions':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <circle cx="140" cy="78" r="50" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
          <polygon points="140,34 150,56 130,56" fill="#10B981" />
          <polygon points="140,122 150,100 130,100" fill="#EF4444" />
          <polygon points="184,78 162,68 162,88" fill="#2563EB" />
          <polygon points="96,78 118,68 118,88" fill="#F59E0B" />
          <text x="140" y="24" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
            North / Forward
          </text>
          <text x="140" y="144" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2626">
            South / Backward
          </text>
          <text x="48" y="82" textAnchor="middle" fontSize="11" fontWeight="800" fill="#D97706">
            West / Left
          </text>
          <text x="232" y="82" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">
            East / Right
          </text>
        </svg>
      );

    case 'coding_games':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="24" y="26" width="110" height="104" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          {[50, 84].map((x) => (
            <line key={x} x1={x} y1="26" x2={x} y2="130" stroke="#E2E8F0" />
          ))}
          {[60, 94].map((y) => (
            <line key={y} x1="24" y1={y} x2="134" y2={y} stroke="#E2E8F0" />
          ))}
          <rect x="94" y="98" width="28" height="24" rx="4" fill="#38BDF8" />
          <circle cx="42" cy="44" r="10" fill="#F97316" />
          <path d="M54 44 H108 V92" stroke="#10B981" strokeWidth="3.5" fill="none" strokeDasharray="4 3" />
          {/* Command stack */}
          <rect x="150" y="28" width="106" height="26" rx="5" fill="#2563EB" />
          <text x="203" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Walk Forward
          </text>
          <rect x="150" y="62" width="106" height="26" rx="5" fill="#F59E0B" />
          <text x="203" y="79" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Jump / Turn
          </text>
          <rect x="150" y="96" width="106" height="26" rx="5" fill="#10B981" />
          <text x="203" y="113" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Light Up!
          </text>
        </svg>
      );

    case 'word_formatting':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="52" y="18" width="176" height="120" rx="8" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
          <rect x="52" y="18" width="176" height="24" rx="6" fill="#2563EB" />
          <text x="68" y="34" fontSize="11" fontWeight="800" fill="#FFFFFF">
            B   I   U   • List   1. List
          </text>
          <text x="72" y="64" fontSize="12" fontWeight="800" fill="#0F172A">
            Document Title
          </text>
          <circle cx="76" cy="84" r="3" fill="#2563EB" />
          <rect x="86" y="80" width="112" height="7" rx="2" fill="#94A3B8" />
          <circle cx="76" cy="100" r="3" fill="#2563EB" />
          <rect x="86" y="96" width="94" height="7" rx="2" fill="#94A3B8" />
          <circle cx="76" cy="116" r="3" fill="#2563EB" />
          <rect x="86" y="112" width="104" height="7" rx="2" fill="#94A3B8" />
        </svg>
      );

    case 'series_parallel':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Series box */}
          <rect x="22" y="20" width="110" height="114" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <rect x="38" y="42" width="78" height="58" rx="6" fill="none" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="62" cy="42" r="7" fill="#EF4444" />
          <circle cx="94" cy="42" r="7" fill="#EF4444" />
          <text x="77" y="122" textAnchor="middle" fontSize="10" fontWeight="800" fill="#92400E">
            Series (1 Loop)
          </text>
          {/* Parallel box */}
          <rect x="148" y="20" width="110" height="114" rx="8" fill="#DCFCE7" stroke="#10B981" strokeWidth="2" />
          <rect x="164" y="40" width="78" height="62" rx="4" fill="none" stroke="#047857" strokeWidth="2.5" />
          <line x1="164" y1="71" x2="242" y2="71" stroke="#047857" strokeWidth="2.5" />
          <circle cx="203" cy="40" r="7" fill="#10B981" />
          <circle cx="203" cy="71" r="7" fill="#10B981" />
          <text x="203" y="122" textAnchor="middle" fontSize="10" fontWeight="800" fill="#065F46">
            Parallel (Branches)
          </text>
        </svg>
      );

    case 'online_safety':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <path d="M140 20 L194 42 V78 C194 110 168 128 140 138 C112 128 86 110 86 78 V42 Z" fill="#DBEAFE" stroke="#1E3A6D" strokeWidth="3" />
          <rect x="122" y="72" width="36" height="28" rx="5" fill="#1E3A6D" />
          <path d="M128 72 V62 A12 12 0 0 1 152 62 V72" stroke="#1E3A6D" strokeWidth="4" fill="none" />
          <circle cx="140" cy="86" r="4" fill="#34D399" />
          <text x="140" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Keep Passwords & Info Safe
          </text>
        </svg>
      );

    case 'automatic_input':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Barcode bars */}
          <rect x="34" y="34" width="88" height="72" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          {[46, 54, 60, 68, 76, 82, 92, 102].map((x, idx) => (
            <rect key={x} x={x} y="48" width={idx % 2 === 0 ? 4 : 2} height="42" fill="#0F172A" />
          ))}
          <line x1="30" y1="69" x2="126" y2="69" stroke="#EF4444" strokeWidth="2.5" />
          {/* RFID contactless card */}
          <rect x="150" y="34" width="96" height="72" rx="10" fill="#1E3A6D" />
          <rect x="164" y="54" width="20" height="14" rx="3" fill="#FBBF24" />
          <path d="M214 54 A14 14 0 0 1 214 76" stroke="#38BDF8" strokeWidth="3" fill="none" />
          <path d="M224 46 A24 24 0 0 1 224 84" stroke="#7DD3FC" strokeWidth="3" fill="none" />
          <text x="140" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Barcode, RFID & Sensor Auto-Capture
          </text>
        </svg>
      );

    case 'cloud_storage':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <path d="M84 102 H198 A24 24 0 0 0 202 54 A34 34 0 0 0 136 38 A28 28 0 0 0 84 62 A20 20 0 0 0 84 102 Z" fill="#DBEAFE" stroke="#2563EB" strokeWidth="3" />
          <path d="M140 90 V62 M130 72 L140 62 L150 72" stroke="#1E3A6D" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="140" y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1D4ED8">
            Save & Access Files Online Anywhere
          </text>
        </svg>
      );

    case 'traffic_light':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="108" y="14" width="64" height="128" rx="14" fill="#1E293B" />
          <circle cx="140" cy="40" r="15" fill="#EF4444" />
          <circle cx="140" cy="78" r="15" fill="#FBBF24" />
          <circle cx="140" cy="116" r="15" fill="#10B981" />
          <text x="86" y="44" textAnchor="end" fontSize="10" fontWeight="700" fill="#DC2626">
            Pin 10 · Stop
          </text>
          <text x="86" y="82" textAnchor="end" fontSize="10" fontWeight="700" fill="#D97706">
            Pin 9 · Ready
          </text>
          <text x="86" y="120" textAnchor="end" fontSize="10" fontWeight="700" fill="#059669">
            Pin 8 · Go
          </text>
        </svg>
      );

    default:
      return null;
  }
}
