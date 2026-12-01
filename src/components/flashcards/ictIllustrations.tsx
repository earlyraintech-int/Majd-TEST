import { ReactNode } from 'react';

export function renderIctIllustration(key: string): ReactNode | null {
  switch (key) {
    case 'monitor':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="24" y="14" width="232" height="106" rx="10" fill="#1E293B" />
          <rect x="33" y="22" width="214" height="86" rx="6" fill="#E0F2FE" />
          {/* Scene on monitor */}
          <circle cx="72" cy="46" r="13" fill="#FBBF24" />
          <path d="M40 98 L82 60 L114 88 L142 66 L176 98 Z" fill="#34D399" />
          <rect x="184" y="34" width="52" height="8" rx="3" fill="#1E3A6D" />
          <rect x="184" y="48" width="44" height="6" rx="2" fill="#64748B" />
          <rect x="184" y="60" width="48" height="6" rx="2" fill="#64748B" />
          <circle cx="204" cy="84" r="10" fill="#2563EB" />
          <polygon points="201,79 211,84 201,89" fill="#FFFFFF" />
          {/* Stand */}
          <circle cx="140" cy="114" r="2.5" fill="#34D399" />
          <rect x="126" y="120" width="28" height="18" fill="#64748B" />
          <rect x="102" y="136" width="76" height="8" rx="4" fill="#475569" />
        </svg>
      );

    case 'cpu':
    case 'cpu (system unit)':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Tower */}
          <rect x="52" y="18" width="72" height="122" rx="8" fill="#334155" />
          <rect x="62" y="28" width="52" height="12" rx="3" fill="#1E293B" />
          <rect x="62" y="46" width="52" height="12" rx="3" fill="#1E293B" />
          <circle cx="88" cy="78" r="10" fill="#1E3A6D" stroke="#38BDF8" strokeWidth="2.5" />
          <path d="M88 72 V78" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="64" y="102" width="14" height="6" rx="1.5" fill="#94A3B8" />
          <rect x="84" y="102" width="14" height="6" rx="1.5" fill="#94A3B8" />
          <line x1="62" y1="118" x2="114" y2="118" stroke="#475569" strokeWidth="3" />
          <line x1="62" y1="126" x2="114" y2="126" stroke="#475569" strokeWidth="3" />
          {/* Brain/chip link */}
          <path d="M128 78 H164" stroke="#0284C7" strokeWidth="3" strokeDasharray="5 4" />
          <rect x="172" y="42" width="66" height="72" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
          <rect x="188" y="58" width="34" height="34" rx="6" fill="#2563EB" />
          <line x1="178" y1="68" x2="188" y2="68" stroke="#2563EB" strokeWidth="2.5" />
          <line x1="178" y1="82" x2="188" y2="82" stroke="#2563EB" strokeWidth="2.5" />
          <line x1="222" y1="68" x2="232" y2="68" stroke="#2563EB" strokeWidth="2.5" />
          <line x1="222" y1="82" x2="232" y2="82" stroke="#2563EB" strokeWidth="2.5" />
          <text x="205" y="79" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            CPU
          </text>
          <text x="205" y="106" textAnchor="middle" fontSize="10" fontWeight="600" fill="#1E3A6D">
            Brain
          </text>
        </svg>
      );

    case 'processor':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="92" y="30" width="96" height="96" rx="12" fill="#1E3A6D" />
          <rect x="108" y="46" width="64" height="64" rx="6" fill="#38BDF8" />
          <rect x="120" y="58" width="40" height="40" rx="4" fill="#0F172A" />
          {/* Pins all four sides */}
          {[46, 62, 78, 94, 110].map((y) => (
            <g key={`side-${y}`}>
              <rect x="76" y={y} width="16" height="5" rx="1" fill="#F59E0B" />
              <rect x="188" y={y} width="16" height="5" rx="1" fill="#F59E0B" />
            </g>
          ))}
          {[108, 124, 140, 156, 172].map((x) => (
            <g key={`tb-${x}`}>
              <rect x={x} y="14" width="5" height="16" rx="1" fill="#F59E0B" />
              <rect x={x} y="126" width="5" height="16" rx="1" fill="#F59E0B" />
            </g>
          ))}
          <text x="140" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill="#38BDF8">
            CORE
          </text>
        </svg>
      );

    case 'double-click':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Mouse */}
          <rect x="52" y="30" width="64" height="98" rx="30" fill="#FFFFFF" stroke="#334155" strokeWidth="3" />
          <path d="M52 72 H116" stroke="#334155" strokeWidth="2.5" />
          <path d="M84 30 V72" stroke="#334155" strokeWidth="2.5" />
          <path d="M54 70 C54 44 65 32 82 32 V70 Z" fill="#F59E0B" />
          <circle cx="68" cy="48" r="18" fill="none" stroke="#EA580C" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="122" y="24" width="42" height="24" rx="6" fill="#EA580C" />
          <text x="143" y="40" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
            x2
          </text>
          {/* Arrow to open folder */}
          <path d="M134 78 H168" stroke="#0284C7" strokeWidth="3" />
          <polygon points="168,72 178,78 168,84" fill="#0284C7" />
          <rect x="184" y="46" width="64" height="58" rx="6" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
          <path d="M184 56 H248 L236 104 H174 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <text x="214" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A6D">
            Opens Item!
          </text>
        </svg>
      );

    case 'touchpad':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Laptop base */}
          <rect x="34" y="22" width="212" height="114" rx="12" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.5" />
          {/* Keyboard hint rows */}
          <rect x="52" y="34" width="176" height="26" rx="4" fill="#94A3B8" />
          {/* Touchpad */}
          <rect x="86" y="70" width="108" height="56" rx="8" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" />
          <line x1="140" y1="108" x2="140" y2="124" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="88" y1="108" x2="192" y2="108" stroke="#CBD5E1" strokeWidth="2" />
          {/* Finger/pointer */}
          <circle cx="136" cy="88" r="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <polygon points="154,76 154,96 160,91 165,98 168,96 163,89 170,88" fill="#1E3A6D" />
        </svg>
      );

    case 'spacebar':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="22" y="20" width="236" height="116" rx="12" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          {/* Sample text */}
          <rect x="56" y="32" width="168" height="30" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="96" y="52" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1E293B">
            ICT
          </text>
          <rect x="118" y="38" width="22" height="18" rx="3" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <text x="129" y="51" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">
            ␣
          </text>
          <text x="172" y="52" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1E293B">
            STEM
          </text>
          {/* Keyboard keys */}
          {[42, 78, 114, 150, 186, 222].map((x, idx) => (
            <rect key={x} x={x} y="74" width="28" height="22" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          ))}
          {/* Highlighted Spacebar */}
          <rect x="74" y="102" width="132" height="24" rx="5" fill="#2563EB" />
          <text x="140" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            SPACEBAR
          </text>
        </svg>
      );

    case 'backspace':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Typing box */}
          <rect x="34" y="24" width="212" height="44" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <text x="64" y="53" fontSize="22" fontWeight="700" fill="#0F172A">
            CAT
          </text>
          <text x="112" y="53" fontSize="22" fontWeight="700" fill="#EF4444" textDecoration="line-through">
            Z
          </text>
          <line x1="132" y1="34" x2="132" y2="58" stroke="#2563EB" strokeWidth="3" />
          <path d="M126 46 H102" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="3 2" />
          {/* Backspace key */}
          <rect x="66" y="84" width="148" height="46" rx="8" fill="#EF4444" />
          <path d="M104 107 H84 L92 99 M84 107 L92 115" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="154" y="112" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">
            Backspace
          </text>
        </svg>
      );

    case 'stamps':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="18" width="224" height="120" rx="10" fill="#FEFCE8" stroke="#FDE047" strokeWidth="2" />
          {/* Safari grass & sun */}
          <rect x="28" y="106" width="224" height="32" rx="6" fill="#BBF7D0" />
          <circle cx="62" cy="46" r="14" fill="#FACC15" />
          {/* Cute animal stamp silhouette + star stamp */}
          <circle cx="118" cy="86" r="20" fill="#F59E0B" />
          <circle cx="104" cy="70" r="8" fill="#F59E0B" />
          <circle cx="132" cy="70" r="8" fill="#F59E0B" />
          <circle cx="112" cy="84" r="2.5" fill="#1E293B" />
          <circle cx="124" cy="84" r="2.5" fill="#1E293B" />
          <ellipse cx="118" cy="92" rx="6" ry="4" fill="#FEF3C7" />
          {/* Stamp handle pressing */}
          <rect x="178" y="34" width="24" height="28" rx="8" fill="#7C3AED" />
          <rect x="164" y="62" width="52" height="12" rx="3" fill="#5B21B6" />
          <polygon points="190,82 195,94 208,94 198,101 202,113 190,106 178,113 182,101 172,94 185,94" fill="#EC4899" />
        </svg>
      );

    case 'folder':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <path d="M58 34 H116 L130 48 H222 V126 H58 Z" rx="8" fill="#D97706" />
          {/* Files inside */}
          <rect x="76" y="26" width="54" height="62" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="86" y1="40" x2="118" y2="40" stroke="#38BDF8" strokeWidth="3" />
          <line x1="86" y1="50" x2="114" y2="50" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="138" y="22" width="56" height="66" rx="4" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2" />
          <circle cx="166" cy="44" r="10" fill="#34D399" />
          {/* Front folder flap */}
          <rect x="52" y="54" width="176" height="76" rx="8" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
          <text x="140" y="98" textAnchor="middle" fontSize="14" fontWeight="700" fill="#78350F">
            My Work Folder
          </text>
        </svg>
      );

    case 'program / app':
    case 'app':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="44" y="18" width="192" height="120" rx="14" fill="#1E293B" />
          <rect x="54" y="28" width="172" height="100" rx="8" fill="#F8FAFC" />
          {/* 4 colorful app tiles */}
          <rect x="66" y="38" width="66" height="36" rx="8" fill="#EC4899" />
          <text x="99" y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            Paint
          </text>
          <rect x="146" y="38" width="66" height="36" rx="8" fill="#2563EB" />
          <text x="179" y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            Search
          </text>
          <rect x="66" y="82" width="66" height="36" rx="8" fill="#10B981" />
          <text x="99" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            Chat
          </text>
          <rect x="146" y="82" width="66" height="36" rx="8" fill="#F59E0B" />
          <text x="179" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            Games
          </text>
        </svg>
      );

    case 'data':
    case 'raw data':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Four data types tiles */}
          <rect x="34" y="20" width="98" height="52" rx="8" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="2" />
          <text x="83" y="47" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1E3A6D">
            1 2 3
          </text>
          <text x="83" y="64" textAnchor="middle" fontSize="10" fontWeight="600" fill="#1D4ED8">
            Numbers
          </text>

          <rect x="148" y="20" width="98" height="52" rx="8" fill="#DCFCE7" stroke="#10B981" strokeWidth="2" />
          <text x="197" y="47" textAnchor="middle" fontSize="18" fontWeight="800" fill="#065F46">
            A b c
          </text>
          <text x="197" y="64" textAnchor="middle" fontSize="10" fontWeight="600" fill="#047857">
            Words
          </text>

          <rect x="34" y="84" width="98" height="52" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <path d="M62 116 L76 98 L88 110 L98 102 L108 116 Z" fill="#D97706" />
          <circle cx="96" cy="95" r="4" fill="#F59E0B" />
          <text x="83" y="130" textAnchor="middle" fontSize="10" fontWeight="600" fill="#B45309">
            Pictures
          </text>

          <rect x="148" y="84" width="98" height="52" rx="8" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2" />
          <text x="197" y="110" textAnchor="middle" fontSize="18" fontWeight="800" fill="#9D174D">
            ♪ ♫
          </text>
          <text x="197" y="130" textAnchor="middle" fontSize="10" fontWeight="600" fill="#BE185D">
            Sounds
          </text>
        </svg>
      );

    case 'sorting':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Mixed top row */}
          <circle cx="88" cy="34" r="11" fill="#EF4444" />
          <rect x="112" y="23" width="22" height="22" rx="4" fill="#3B82F6" />
          <circle cx="156" cy="34" r="11" fill="#EF4444" />
          <rect x="180" y="23" width="22" height="22" rx="4" fill="#3B82F6" />
          <path d="M104 50 L80 74 M176 50 L200 74" stroke="#64748B" strokeWidth="2.5" strokeDasharray="4 3" />
          {/* Red tray */}
          <rect x="36" y="78" width="94" height="56" rx="8" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2" />
          <circle cx="68" cy="102" r="11" fill="#EF4444" />
          <circle cx="98" cy="102" r="11" fill="#EF4444" />
          <text x="83" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B91C1C">
            Red Group
          </text>
          {/* Blue tray */}
          <rect x="150" y="78" width="94" height="56" rx="8" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="2" />
          <rect x="172" y="91" width="22" height="22" rx="4" fill="#3B82F6" />
          <rect x="202" y="91" width="22" height="22" rx="4" fill="#3B82F6" />
          <text x="197" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1D4ED8">
            Blue Group
          </text>
        </svg>
      );

    case 'table / cell':
    case 'cell':
    case 'spreadsheet':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="18" width="212" height="120" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="34" y="18" width="212" height="24" rx="8" fill="#10B981" />
          <text x="48" y="34" fontSize="11" fontWeight="700" fill="#FFFFFF">
            fx
          </text>
          <text x="72" y="34" fontSize="11" fontWeight="600" fill="#ECFDF5">
            Excel Table · Rows & Columns
          </text>
          {/* Grid headers */}
          <rect x="64" y="48" width="52" height="20" fill="#F1F5F9" stroke="#CBD5E1" />
          <rect x="116" y="48" width="52" height="20" fill="#F1F5F9" stroke="#CBD5E1" />
          <rect x="168" y="48" width="52" height="20" fill="#F1F5F9" stroke="#CBD5E1" />
          <text x="90" y="62" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            A
          </text>
          <text x="142" y="62" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            B
          </text>
          <text x="194" y="62" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            C
          </text>
          {/* Rows */}
          {[68, 90, 112].map((y, rIdx) => (
            <g key={y}>
              <rect x="44" y={y} width="20" height="22" fill="#F1F5F9" stroke="#CBD5E1" />
              <text x="54" y={y + 15} textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
                {rIdx + 1}
              </text>
              <rect x="64" y={y} width="52" height="22" fill="#FFFFFF" stroke="#CBD5E1" />
              <rect
                x="116"
                y={y}
                width="52"
                height="22"
                fill={rIdx === 1 ? '#D1FAE5' : '#FFFFFF'}
                stroke={rIdx === 1 ? '#059669' : '#CBD5E1'}
                strokeWidth={rIdx === 1 ? 2.5 : 1}
              />
              <rect x="168" y={y} width="52" height="22" fill="#FFFFFF" stroke="#CBD5E1" />
            </g>
          ))}
          <text x="142" y="105" textAnchor="middle" fontSize="10" fontWeight="800" fill="#065F46">
            Cell B2
          </text>
        </svg>
      );

    case 'cell range':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="44" y="20" width="192" height="116" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="44" y="20" width="192" height="24" rx="8" fill="#0F766E" />
          <text x="140" y="36" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            Range B2:B4 Selected
          </text>
          {[54, 78, 102].map((y, idx) => (
            <g key={y}>
              <rect x="62" y={y} width="52" height="24" fill="#F8FAFC" stroke="#CBD5E1" />
              <rect x="114" y={y} width="52" height="24" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2" />
              <rect x="166" y={y} width="52" height="24" fill="#FFFFFF" stroke="#CBD5E1" />
              <text x="140" y={y + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F766E">
                {12 + idx * 4}
              </text>
            </g>
          ))}
          <rect x="114" y="54" width="52" height="72" fill="none" stroke="#0F766E" strokeWidth="3" />
        </svg>
      );

    case 'function':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="24" width="224" height="36" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
          <text x="44" y="47" fontSize="13" fontWeight="800" fill="#047857">
            fx
          </text>
          <text x="72" y="47" fontSize="13" fontWeight="700" fill="#0F172A">
            =SUM(B2:B4)
          </text>
          <path d="M140 62 V80" stroke="#10B981" strokeWidth="2.5" />
          <polygon points="134,78 140,88 146,78" fill="#10B981" />
          <rect x="62" y="90" width="156" height="44" rx="8" fill="#10B981" />
          <text x="140" y="110" textAnchor="middle" fontSize="11" fontWeight="600" fill="#D1FAE5">
            Auto-Calculated Total
          </text>
          <text x="140" y="126" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">
            = 48
          </text>
        </svg>
      );

    case 'record':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="30" y="24" width="220" height="108" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="30" y="24" width="220" height="24" rx="6" fill="#F1F5F9" stroke="#CBD5E1" />
          <text x="64" y="40" fontSize="10" fontWeight="700" fill="#475569">
            Name
          </text>
          <text x="140" y="40" fontSize="10" fontWeight="700" fill="#475569">
            ICT
          </text>
          <text x="200" y="40" fontSize="10" fontWeight="700" fill="#475569">
            Total
          </text>
          {/* Highlighted Horizontal Row = Record */}
          <rect x="34" y="54" width="212" height="32" rx="4" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
          <text x="64" y="74" fontSize="11" fontWeight="700" fill="#1E3A6D">
            Amina
          </text>
          <text x="140" y="74" fontSize="11" fontWeight="700" fill="#1E3A6D">
            19
          </text>
          <text x="200" y="74" fontSize="11" fontWeight="700" fill="#1E3A6D">
            38
          </text>
          <text x="140" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB">
            1 Complete Row = 1 Record →
          </text>
        </svg>
      );

    case 'field':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="36" y="20" width="208" height="116" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          {/* Highlighted Vertical Column = Field */}
          <rect x="110" y="24" width="64" height="108" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <text x="72" y="40" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748B">
            Name
          </text>
          <text x="142" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400E">
            Score
          </text>
          <text x="208" y="40" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748B">
            Grade
          </text>
          <text x="142" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">
            18
          </text>
          <text x="142" y="90" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">
            20
          </text>
          <text x="142" y="114" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">
            16
          </text>
        </svg>
      );

    case 'descending order':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="46" y="30" width="38" height="96" rx="6" fill="#1E3A6D" />
          <text x="65" y="24" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1E3A6D">
            95
          </text>
          <rect x="98" y="52" width="38" height="74" rx="6" fill="#2563EB" />
          <text x="117" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2563EB">
            82
          </text>
          <rect x="150" y="74" width="38" height="52" rx="6" fill="#38BDF8" />
          <text x="169" y="68" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0284C7">
            68
          </text>
          <rect x="202" y="96" width="38" height="30" rx="6" fill="#93C5FD" />
          <text x="221" y="90" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2563EB">
            45
          </text>
          <path d="M90 24 L236 74" stroke="#EA580C" strokeWidth="2.5" strokeDasharray="5 3" />
          <text x="140" y="144" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Highest → Lowest
          </text>
        </svg>
      );

    case 'bar graph':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <line x1="56" y1="22" x2="56" y2="120" stroke="#475569" strokeWidth="3" />
          <line x1="56" y1="120" x2="232" y2="120" stroke="#475569" strokeWidth="3" />
          {/* Red 2 */}
          <rect x="78" y="78" width="34" height="42" rx="4" fill="#EF4444" />
          <text x="95" y="72" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B91C1C">
            2
          </text>
          <text x="95" y="136" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
            Red
          </text>
          {/* Blue 1 */}
          <rect x="130" y="98" width="34" height="22" rx="4" fill="#3B82F6" />
          <text x="147" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">
            1
          </text>
          <text x="147" y="136" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
            Blue
          </text>
          {/* Green 4 */}
          <rect x="182" y="34" width="34" height="86" rx="4" fill="#10B981" />
          <text x="199" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
            4
          </text>
          <text x="199" y="136" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
            Green
          </text>
        </svg>
      );

    case 'computer network':
    case 'network':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <line x1="74" y1="54" x2="140" y2="108" stroke="#38BDF8" strokeWidth="3" />
          <line x1="206" y1="54" x2="140" y2="108" stroke="#38BDF8" strokeWidth="3" />
          <line x1="74" y1="54" x2="206" y2="54" stroke="#38BDF8" strokeWidth="3" strokeDasharray="5 4" />
          {/* Left computer */}
          <rect x="44" y="26" width="54" height="38" rx="6" fill="#1E3A6D" />
          <rect x="50" y="32" width="42" height="24" rx="3" fill="#E0F2FE" />
          <rect x="38" y="64" width="66" height="7" rx="3" fill="#64748B" />
          {/* Right computer */}
          <rect x="182" y="26" width="54" height="38" rx="6" fill="#1E3A6D" />
          <rect x="188" y="32" width="42" height="24" rx="3" fill="#DCFCE7" />
          <rect x="176" y="64" width="66" height="7" rx="3" fill="#64748B" />
          {/* Message bubble */}
          <rect x="116" y="22" width="48" height="24" rx="8" fill="#10B981" />
          <text x="140" y="38" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Hi!
          </text>
          {/* Bottom hub/computer */}
          <rect x="114" y="92" width="52" height="36" rx="6" fill="#2563EB" />
          <rect x="120" y="98" width="40" height="22" rx="3" fill="#FEF3C7" />
          <rect x="108" y="128" width="64" height="7" rx="3" fill="#64748B" />
        </svg>
      );

    case 'hard drive':
    case 'hdd':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="64" y="20" width="152" height="116" rx="12" fill="#334155" />
          <rect x="74" y="30" width="132" height="96" rx="8" fill="#E2E8F0" />
          {/* Spinning platter */}
          <circle cx="130" cy="76" r="36" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" />
          <circle cx="130" cy="76" r="12" fill="#334155" />
          <circle cx="130" cy="76" r="4" fill="#E2E8F0" />
          {/* Read/write arm */}
          <path d="M188 112 L152 78" stroke="#1E3A6D" strokeWidth="6" strokeLinecap="round" />
          <circle cx="188" cy="112" r="9" fill="#475569" />
          <text x="184" y="48" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1E3A6D">
            HDD
          </text>
        </svg>
      );

    case 'ssd':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="52" y="32" width="176" height="92" rx="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
          <rect x="74" y="54" width="38" height="46" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="122" y="54" width="38" height="46" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="170" y="54" width="38" height="46" rx="4" fill="#2563EB" />
          <text x="189" y="81" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">
            SSD
          </text>
          <text x="140" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
            Flash Chips · No Moving Parts
          </text>
        </svg>
      );

    case 'optical storage':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <circle cx="122" cy="76" r="52" fill="#E0E7FF" stroke="#6366F1" strokeWidth="2.5" />
          <path d="M122 24 A52 52 0 0 1 174 76 L122 76 Z" fill="#A5F3FC" opacity="0.7" />
          <path d="M122 128 A52 52 0 0 1 70 76 L122 76 Z" fill="#FBCFE8" opacity="0.7" />
          <circle cx="122" cy="76" r="16" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <circle cx="122" cy="76" r="7" fill="#F8FAFC" />
          {/* Laser beam */}
          <rect x="202" y="92" width="36" height="22" rx="4" fill="#334155" />
          <line x1="202" y1="98" x2="150" y2="80" stroke="#EF4444" strokeWidth="3" />
          <circle cx="150" cy="80" r="4" fill="#EF4444" />
          <text x="218" y="128" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626">
            Laser
          </text>
        </svg>
      );

    case 'storage':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* USB drive */}
          <rect x="50" y="42" width="46" height="72" rx="8" fill="#2563EB" />
          <rect x="61" y="24" width="24" height="18" rx="2" fill="#CBD5E1" />
          <text x="73" y="84" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">
            USB
          </text>
          {/* Memory card */}
          <path d="M122 36 H162 L174 48 V114 H122 Z" fill="#10B981" rx="4" />
          <text x="148" y="84" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">
            SD
          </text>
          {/* Hard disk box */}
          <rect x="192" y="36" width="44" height="78" rx="8" fill="#334155" />
          <circle cx="214" cy="68" r="12" fill="#94A3B8" />
          <circle cx="214" cy="100" r="3" fill="#34D399" />
          <text x="140" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Keeps Files Safe for Later
          </text>
        </svg>
      );

    case 'hardware':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="38" y="24" width="112" height="72" rx="8" fill="#1E3A6D" />
          <rect x="46" y="32" width="96" height="54" rx="4" fill="#BAE6FD" />
          <rect x="82" y="96" width="24" height="14" fill="#64748B" />
          <rect x="64" y="110" width="60" height="7" rx="3" fill="#475569" />
          {/* Keyboard & mouse */}
          <rect x="166" y="38" width="76" height="34" rx="6" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          <rect x="174" y="46" width="60" height="8" rx="2" fill="#94A3B8" />
          <rect x="174" y="58" width="60" height="6" rx="2" fill="#94A3B8" />
          <rect x="188" y="84" width="32" height="44" rx="14" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
          <line x1="204" y1="84" x2="204" y2="104" stroke="#475569" strokeWidth="2" />
          <text x="140" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Physical Parts You Can Touch
          </text>
        </svg>
      );

    case 'software':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="38" y="20" width="204" height="114" rx="12" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2.5" />
          <rect x="54" y="34" width="84" height="42" rx="6" fill="#FFFFFF" stroke="#6366F1" strokeWidth="2" />
          <rect x="54" y="34" width="84" height="12" rx="4" fill="#6366F1" />
          <text x="96" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#4338CA">
            Word App
          </text>
          <rect x="148" y="34" width="78" height="42" rx="6" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" />
          <rect x="148" y="34" width="78" height="12" rx="4" fill="#F59E0B" />
          <text x="187" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">
            Scratch
          </text>
          <rect x="92" y="84" width="96" height="36" rx="6" fill="#10B981" />
          <text x="140" y="106" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            Programs & Code
          </text>
        </svg>
      );

    case 'input device':
    case 'input':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Keyboard + Mic */}
          <rect x="28" y="32" width="76" height="32" rx="6" fill="#E2E8F0" stroke="#334155" strokeWidth="2" />
          <text x="66" y="52" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E293B">
            Keyboard
          </text>
          <rect x="44" y="84" width="44" height="38" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="66" y="107" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">
            Mic
          </text>
          {/* Arrows IN */}
          <path d="M110 48 H154 M110 103 H154" stroke="#10B981" strokeWidth="3.5" />
          <polygon points="152,42 164,48 152,54" fill="#10B981" />
          <polygon points="152,97 164,103 152,109" fill="#10B981" />
          <text x="134" y="78" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">
            IN →
          </text>
          {/* Computer */}
          <rect x="172" y="32" width="76" height="90" rx="10" fill="#1E3A6D" />
          <rect x="182" y="44" width="56" height="44" rx="4" fill="#BAE6FD" />
          <text x="210" y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Computer
          </text>
        </svg>
      );

    case 'output device':
    case 'output':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="32" width="76" height="90" rx="10" fill="#1E3A6D" />
          <rect x="38" y="44" width="56" height="44" rx="4" fill="#BAE6FD" />
          <text x="66" y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Computer
          </text>
          {/* Arrows OUT */}
          <path d="M112 48 H156 M112 103 H156" stroke="#2563EB" strokeWidth="3.5" />
          <polygon points="154,42 166,48 154,54" fill="#2563EB" />
          <polygon points="154,97 166,103 154,109" fill="#2563EB" />
          <text x="136" y="78" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">
            OUT →
          </text>
          {/* Speakers + Printer */}
          <rect x="174" y="28" width="76" height="36" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="212" y="50" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Speakers
          </text>
          <rect x="174" y="84" width="76" height="38" rx="8" fill="#FCE7F3" stroke="#DB2777" strokeWidth="2" />
          <text x="212" y="107" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9D174D">
            Printer
          </text>
        </svg>
      );

    case 'touchscreen':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="74" y="18" width="132" height="118" rx="14" fill="#1E293B" />
          <rect x="84" y="28" width="112" height="94" rx="8" fill="#E0F2FE" />
          <rect x="96" y="40" width="88" height="24" rx="6" fill="#2563EB" />
          <text x="140" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            OUT: Display
          </text>
          {/* Tap ripple */}
          <circle cx="140" cy="90" r="16" fill="none" stroke="#EA580C" strokeWidth="2.5" strokeDasharray="4 3" />
          <circle cx="140" cy="90" r="7" fill="#EA580C" />
          <text x="140" y="116" textAnchor="middle" fontSize="10" fontWeight="700" fill="#C2410C">
            IN: Touch Tap
          </text>
        </svg>
      );

    case 'drag':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="38" y="42" width="56" height="56" rx="10" fill="#FDE68A" stroke="#D97706" strokeWidth="2" strokeDasharray="4 3" />
          <path d="M96 70 C130 46 150 46 178 66" stroke="#2563EB" strokeWidth="3" strokeDasharray="5 4" fill="none" />
          <polygon points="174,60 184,70 170,71" fill="#2563EB" />
          <rect x="184" y="44" width="58" height="58" rx="10" fill="#2563EB" />
          <text x="213" y="77" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            Moved!
          </text>
          <text x="140" y="128" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Hold Button + Slide Item
          </text>
        </svg>
      );

    case 'portable':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Phone */}
          <rect x="44" y="44" width="38" height="68" rx="7" fill="#1E293B" />
          <rect x="49" y="52" width="28" height="48" rx="3" fill="#38BDF8" />
          {/* Tablet */}
          <rect x="98" y="34" width="66" height="84" rx="8" fill="#334155" />
          <rect x="104" y="42" width="54" height="66" rx="4" fill="#A7F3D0" />
          {/* Laptop */}
          <rect x="180" y="44" width="62" height="46" rx="5" fill="#1E3A6D" />
          <rect x="186" y="50" width="50" height="34" rx="3" fill="#FEF3C7" />
          <polygon points="172,92 250,92 258,108 164,108" fill="#64748B" />
          <text x="140" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Light & Easy to Carry Anywhere
          </text>
        </svg>
      );

    case 'bluetooth':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="114" y="22" width="52" height="96" rx="26" fill="#2563EB" />
          <path d="M134 44 L152 60 L126 84 M134 98 L152 82 L126 58 M134 44 V98" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {/* Wireless arcs */}
          <path d="M96 54 A24 24 0 0 0 96 88" stroke="#38BDF8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M82 44 A36 36 0 0 0 82 98" stroke="#93C5FD" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M184 54 A24 24 0 0 1 184 88" stroke="#38BDF8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M198 44 A36 36 0 0 1 198 98" stroke="#93C5FD" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <text x="140" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1D4ED8">
            Wireless Link (No Cables)
          </text>
        </svg>
      );

    case 'template':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="64" y="16" width="152" height="124" rx="8" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="2.5" />
          <rect x="76" y="28" width="128" height="22" rx="4" fill="#EDE9FE" stroke="#8B5CF6" strokeDasharray="4 2" />
          <text x="140" y="43" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5B21B6">
            [Edit Poster Title]
          </text>
          <rect x="76" y="58" width="60" height="50" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeDasharray="4 2" />
          <circle cx="106" cy="83" r="12" fill="#38BDF8" />
          <rect x="144" y="58" width="60" height="12" rx="3" fill="#CBD5E1" />
          <rect x="144" y="76" width="50" height="10" rx="3" fill="#E2E8F0" />
          <rect x="144" y="92" width="56" height="10" rx="3" fill="#E2E8F0" />
          <text x="140" y="128" textAnchor="middle" fontSize="10" fontWeight="600" fill="#6D28D9">
            Ready-Made Canva Layout
          </text>
        </svg>
      );

    case 'backup':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Laptop */}
          <rect x="34" y="38" width="70" height="48" rx="6" fill="#1E3A6D" />
          <rect x="40" y="44" width="58" height="36" rx="3" fill="#DBEAFE" />
          <polygon points="28,88 110,88 116,98 22,98" fill="#64748B" />
          {/* Copy arrow */}
          <path d="M114 66 H162" stroke="#10B981" strokeWidth="3.5" />
          <polygon points="160,60 172,66 160,72" fill="#10B981" />
          <text x="142" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">
            Extra Copy
          </text>
          {/* USB + Shield */}
          <rect x="180" y="40" width="44" height="62" rx="8" fill="#10B981" />
          <rect x="192" y="24" width="20" height="16" rx="2" fill="#CBD5E1" />
          <circle cx="226" cy="96" r="16" fill="#059669" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M219 96 L224 101 L234 90" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'categorical data':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="32" y="28" width="66" height="96" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="65" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E3A6D">
            Football
          </text>
          <text x="65" y="96" textAnchor="middle" fontSize="22" fontWeight="800" fill="#2563EB">
            8
          </text>
          <rect x="107" y="28" width="66" height="96" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="140" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400E">
            Art
          </text>
          <text x="140" y="96" textAnchor="middle" fontSize="22" fontWeight="800" fill="#D97706">
            5
          </text>
          <rect x="182" y="28" width="66" height="96" rx="8" fill="#FCE7F3" stroke="#DB2777" strokeWidth="2" />
          <text x="215" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill="#9D174D">
            Music
          </text>
          <text x="215" y="96" textAnchor="middle" fontSize="22" fontWeight="800" fill="#DB2777">
            7
          </text>
          <text x="140" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Grouped by Word Labels / Categories
          </text>
        </svg>
      );

    case 'discrete data':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {[52, 108, 164, 220].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy="64" r="20" fill="#EF4444" />
              <path d={`M${cx} 44 Q${cx + 8} 34 ${cx + 12} 42`} stroke="#16A34A" strokeWidth="3" fill="none" />
              <text x={cx} y="106" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1E293B">
                {i + 1}
              </text>
            </g>
          ))}
          <text x="140" y="136" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
            Countable Whole Numbers (No 2.5!)
          </text>
        </svg>
      );

    case 'statistical investigation':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {[
            { x: 20, label: '1.Plan', color: '#2563EB' },
            { x: 70, label: '2.Collect', color: '#0284C7' },
            { x: 120, label: '3.Inspect', color: '#D97706' },
            { x: 170, label: '4.Chart', color: '#7C3AED' },
            { x: 220, label: '5.Conclude', color: '#10B981' },
          ].map((s, idx) => (
            <g key={s.label}>
              <rect x={s.x} y="52" width="44" height="44" rx="8" fill={s.color} />
              <text x={s.x + 22} y="78" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#FFFFFF">
                {s.label}
              </text>
              {idx < 4 && (
                <path d={`M${s.x + 44} 74 H${s.x + 50}`} stroke="#64748B" strokeWidth="2.5" />
              )}
            </g>
          ))}
          <text x="140" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            5-Stage Data Investigation Process
          </text>
        </svg>
      );

    case 'primary data':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Student clipboard */}
          <rect x="64" y="24" width="72" height="96" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <rect x="86" y="18" width="28" height="12" rx="4" fill="#64748B" />
          <line x1="78" y1="48" x2="122" y2="48" stroke="#92400E" strokeWidth="2.5" />
          <line x1="78" y1="64" x2="116" y2="64" stroke="#92400E" strokeWidth="2.5" />
          <path d="M80 86 L86 92 L98 78" stroke="#10B981" strokeWidth="3" fill="none" />
          {/* Poll bubble */}
          <rect x="150" y="36" width="84" height="48" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="192" y="58" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Class Poll
          </text>
          <text x="192" y="73" textAnchor="middle" fontSize="10" fontWeight="600" fill="#2563EB">
            First-Hand!
          </text>
          <text x="140" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Collected Directly by You
          </text>
        </svg>
      );

    case 'secondary data':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Open book / published archive */}
          <path d="M46 32 Q94 24 140 36 V118 Q94 106 46 114 Z" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
          <path d="M234 32 Q186 24 140 36 V118 Q186 106 234 114 Z" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
          <line x1="62" y1="54" x2="122" y2="54" stroke="#64748B" strokeWidth="3" />
          <line x1="62" y1="70" x2="118" y2="70" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="156" y="48" width="58" height="44" rx="4" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.5" />
          <text x="185" y="74" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
            Archive
          </text>
          <text x="140" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Already Collected by Others
          </text>
        </svg>
      );

    case 'hypothesis':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Lightbulb + prediction question */}
          <circle cx="96" cy="64" r="28" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.5" />
          <rect x="86" y="90" width="20" height="14" rx="3" fill="#64748B" />
          <text x="96" y="70" textAnchor="middle" fontSize="22" fontWeight="800" fill="#A16207">
            ?
          </text>
          <rect x="138" y="38" width="108" height="58" rx="10" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
          <text x="192" y="63" textAnchor="middle" fontSize="11" fontWeight="700" fill="#312E81">
            &ldquo;I predict...&rdquo;
          </text>
          <text x="192" y="80" textAnchor="middle" fontSize="10" fontWeight="600" fill="#4F46E5">
            Test with Data
          </text>
        </svg>
      );

    case 'outlier':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <line x1="42" y1="24" x2="42" y2="120" stroke="#64748B" strokeWidth="2.5" />
          <line x1="42" y1="120" x2="242" y2="120" stroke="#64748B" strokeWidth="2.5" />
          {/* Clustered dots */}
          {[68, 86, 102, 118, 134].map((x, idx) => (
            <circle key={x} cx={x} cy={96 - (idx % 2) * 10} r="6.5" fill="#2563EB" />
          ))}
          {/* Far outlier dot */}
          <circle cx="218" cy="40" r="10" fill="#EF4444" stroke="#FCA5A5" strokeWidth="4" />
          <text x="218" y="66" textAnchor="middle" fontSize="10" fontWeight="800" fill="#DC2626">
            Outlier!
          </text>
        </svg>
      );

    case 'server':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="52" y="20" width="66" height="114" rx="8" fill="#1E293B" />
          {[32, 60, 88].map((y) => (
            <g key={y}>
              <rect x="60" y={y} width="50" height="20" rx="4" fill="#334155" />
              <circle cx="70" cy={y + 10} r="3" fill="#34D399" />
              <circle cx="80" cy={y + 10} r="3" fill="#38BDF8" />
            </g>
          ))}
          <path d="M122 50 L166 40 M122 76 H166 M122 102 L166 112" stroke="#2563EB" strokeWidth="2.5" />
          <rect x="172" y="24" width="64" height="30" rx="5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="204" y="43" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Client 1
          </text>
          <rect x="172" y="62" width="64" height="30" rx="5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="204" y="81" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Client 2
          </text>
          <rect x="172" y="100" width="64" height="30" rx="5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="204" y="119" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Client 3
          </text>
        </svg>
      );

    case 'client':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="38" y="34" width="76" height="54" rx="7" fill="#1E3A6D" />
          <rect x="44" y="40" width="64" height="40" rx="4" fill="#E0F2FE" />
          <rect x="64" y="88" width="24" height="14" fill="#64748B" />
          <rect x="52" y="102" width="48" height="6" rx="3" fill="#475569" />
          <text x="76" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E3A6D">
            Client
          </text>
          <path d="M120 56 H172" stroke="#0284C7" strokeWidth="3" />
          <polygon points="170,50 180,56 170,62" fill="#0284C7" />
          <text x="148" y="46" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0284C7">
            Requests
          </text>
          <rect x="184" y="28" width="56" height="82" rx="8" fill="#334155" />
          <text x="212" y="74" textAnchor="middle" fontSize="10" fontWeight="700" fill="#34D399">
            Server
          </text>
        </svg>
      );

    case 'lan':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="42" y="22" width="196" height="108" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" strokeDasharray="6 4" />
          <rect x="66" y="48" width="44" height="30" rx="4" fill="#1E3A6D" />
          <rect x="170" y="48" width="44" height="30" rx="4" fill="#1E3A6D" />
          <rect x="118" y="82" width="44" height="24" rx="4" fill="#10B981" />
          <line x1="110" y1="63" x2="170" y2="63" stroke="#2563EB" strokeWidth="2.5" />
          <line x1="88" y1="78" x2="118" y2="94" stroke="#2563EB" strokeWidth="2.5" />
          <line x1="192" y1="78" x2="162" y2="94" stroke="#2563EB" strokeWidth="2.5" />
          <text x="140" y="144" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            One School / Home Building (LAN)
          </text>
        </svg>
      );

    case 'wan':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <circle cx="140" cy="72" r="48" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
          <ellipse cx="140" cy="72" rx="22" ry="48" fill="none" stroke="#60A5FA" strokeWidth="2" />
          <line x1="92" y1="72" x2="188" y2="72" stroke="#60A5FA" strokeWidth="2" />
          <circle cx="72" cy="48" r="14" fill="#10B981" />
          <circle cx="208" cy="96" r="14" fill="#F59E0B" />
          <path d="M84 44 Q140 16 198 86" stroke="#EA580C" strokeWidth="2.5" strokeDasharray="5 3" fill="none" />
          <text x="140" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Wide Area Across Cities & Countries
          </text>
        </svg>
      );

    case 'ethernet':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Cable + RJ45 plug */}
          <path d="M36 92 H126" stroke="#F59E0B" strokeWidth="10" strokeLinecap="round" />
          <rect x="122" y="68" width="44" height="48" rx="6" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
          <rect x="150" y="76" width="16" height="8" fill="#FBBF24" />
          <rect x="150" y="88" width="16" height="8" fill="#FBBF24" />
          <rect x="150" y="100" width="16" height="8" fill="#FBBF24" />
          <rect x="182" y="54" width="60" height="72" rx="8" fill="#1E3A6D" />
          <rect x="192" y="76" width="24" height="24" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
          <text x="140" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Wired Network Cable Connection
          </text>
        </svg>
      );

    case 'wi-fi':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <path d="M90 58 A70 70 0 0 1 190 58" stroke="#0284C7" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M108 76 A45 45 0 0 1 172 76" stroke="#38BDF8" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M124 94 A22 22 0 0 1 156 94" stroke="#7DD3FC" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="140" cy="112" r="8" fill="#1E3A6D" />
          <text x="140" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0284C7">
            Wireless Signal Waves (No Cable)
          </text>
        </svg>
      );

    case 'internet':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <circle cx="140" cy="74" r="46" fill="#EFF6FF" stroke="#1E3A6D" strokeWidth="2.5" />
          <circle cx="72" cy="40" r="14" fill="#38BDF8" />
          <circle cx="208" cy="40" r="14" fill="#34D399" />
          <circle cx="72" cy="110" r="14" fill="#F59E0B" />
          <circle cx="208" cy="110" r="14" fill="#8B5CF6" />
          <line x1="84" y1="48" x2="124" y2="66" stroke="#64748B" strokeWidth="2.5" />
          <line x1="196" y1="48" x2="156" y2="66" stroke="#64748B" strokeWidth="2.5" />
          <line x1="84" y1="102" x2="124" y2="82" stroke="#64748B" strokeWidth="2.5" />
          <line x1="196" y1="102" x2="156" y2="82" stroke="#64748B" strokeWidth="2.5" />
          <text x="140" y="78" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1E3A6D">
            Global Net
          </text>
        </svg>
      );

    case 'www':
    case 'browser':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="20" width="212" height="114" rx="10" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
          <rect x="34" y="20" width="212" height="28" rx="8" fill="#E2E8F0" />
          <circle cx="50" cy="34" r="4" fill="#EF4444" />
          <circle cx="62" cy="34" r="4" fill="#F59E0B" />
          <circle cx="74" cy="34" r="4" fill="#10B981" />
          <rect x="88" y="26" width="144" height="16" rx="4" fill="#FFFFFF" />
          <text x="160" y="37" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">
            www.school.edu
          </text>
          <rect x="50" y="60" width="84" height="56" rx="6" fill="#DBEAFE" />
          <rect x="146" y="60" width="84" height="16" rx="3" fill="#1E3A6D" />
          <rect x="146" y="84" width="70" height="10" rx="3" fill="#94A3B8" />
          <rect x="146" y="100" width="60" height="10" rx="3" fill="#94A3B8" />
        </svg>
      );

    case 'hyperlink':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="36" y="34" width="208" height="84" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <text x="140" y="74" textAnchor="middle" fontSize="16" fontWeight="700" fill="#2563EB" textDecoration="underline">
            Click Here to Open Page
          </text>
          {/* Pointer hand */}
          <polygon points="168,80 168,108 176,100 183,112 188,109 181,97 192,96" fill="#1E3A6D" />
        </svg>
      );

    case 'url':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="26" y="48" width="228" height="44" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" />
          <circle cx="48" cy="70" r="9" fill="#10B981" />
          <path d="M44 70 L47 73 L53 66" stroke="#FFFFFF" strokeWidth="2" fill="none" />
          <text x="148" y="75" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E3A6D">
            https://www.majd.edu/ict
          </text>
          <text x="140" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Web Page Address Bar
          </text>
        </svg>
      );

    case 'ram':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="48" width="212" height="58" rx="6" fill="#047857" />
          {[50, 92, 134, 176].map((x) => (
            <rect key={x} x={x} y="60" width="32" height="28" rx="3" fill="#0F172A" />
          ))}
          {[46, 60, 74, 88, 102, 116, 130, 144, 158, 172, 186, 200, 214].map((x) => (
            <rect key={x} x={x} y="106" width="8" height="10" fill="#FBBF24" />
          ))}
          <text x="140" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">
            Fast Temporary Working Memory
          </text>
        </svg>
      );

    case 'operating system':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <circle cx="140" cy="76" r="34" fill="#1E3A6D" />
          <text x="140" y="81" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">
            OS
          </text>
          <rect x="28" y="26" width="54" height="26" rx="5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="55" y="43" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Apps
          </text>
          <rect x="198" y="26" width="54" height="26" rx="5" fill="#DCFCE7" stroke="#10B981" strokeWidth="2" />
          <text x="225" y="43" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">
            Files
          </text>
          <rect x="28" y="102" width="54" height="26" rx="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="55" y="119" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">
            Keys
          </text>
          <rect x="198" y="102" width="54" height="26" rx="5" fill="#FCE7F3" stroke="#DB2777" strokeWidth="2" />
          <text x="225" y="119" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9D174D">
            Screen
          </text>
          <line x1="82" y1="44" x2="112" y2="60" stroke="#64748B" strokeWidth="2" />
          <line x1="198" y1="44" x2="168" y2="60" stroke="#64748B" strokeWidth="2" />
          <line x1="82" y1="108" x2="112" y2="92" stroke="#64748B" strokeWidth="2" />
          <line x1="198" y1="108" x2="168" y2="92" stroke="#64748B" strokeWidth="2" />
        </svg>
      );

    case 'task manager':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="20" width="212" height="114" rx="8" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
          <rect x="34" y="20" width="212" height="24" rx="6" fill="#1E293B" />
          <text x="48" y="36" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
            Task Manager · Running Apps
          </text>
          {[
            { y: 54, name: 'Browser', pct: 84, color: '#2563EB' },
            { y: 80, name: 'Word', pct: 46, color: '#10B981' },
            { y: 106, name: 'Music', pct: 28, color: '#F59E0B' },
          ].map((row) => (
            <g key={row.name}>
              <text x="46" y={row.y + 12} fontSize="10.5" fontWeight="700" fill="#334155">
                {row.name}
              </text>
              <rect x="116" y={row.y + 2} width="110" height="12" rx="4" fill="#F1F5F9" />
              <rect x="116" y={row.y + 2} width={row.pct} height="12" rx="4" fill={row.color} />
            </g>
          ))}
        </svg>
      );

    case 'background task':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="38" y="34" width="136" height="88" rx="8" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
          <text x="106" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E3A6D">
            Main Window
          </text>
          {/* Quiet gears behind */}
          <rect x="164" y="22" width="84" height="66" rx="8" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="206" cy="52" r="14" fill="#64748B" />
          <circle cx="206" cy="52" r="5" fill="#F1F5F9" />
          <text x="206" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Runs Behind
          </text>
        </svg>
      );

    case 'file system':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="44" y="22" width="76" height="28" rx="6" fill="#F59E0B" />
          <text x="82" y="40" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
            Documents
          </text>
          <path d="M72 50 V112 M72 74 H104 M72 112 H104" stroke="#64748B" strokeWidth="2.5" fill="none" />
          <rect x="104" y="60" width="86" height="26" rx="6" fill="#FBBF24" />
          <text x="147" y="77" textAnchor="middle" fontSize="10" fontWeight="700" fill="#78350F">
            ICT Folder
          </text>
          <rect x="104" y="98" width="114" height="28" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="161" y="116" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Notes.docx
          </text>
        </svg>
      );

    case 'byte':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="24" y="40" width="232" height="58" rx="10" fill="#0F172A" />
          {['0', '1', '0', '0', '1', '0', '1', '1'].map((bit, i) => (
            <g key={`${i}-${bit}`}>
              <rect
                x={34 + i * 27}
                y="52"
                width="22"
                height="34"
                rx="4"
                fill={bit === '1' ? '#10B981' : '#334155'}
              />
              <text x={45 + i * 27} y="74" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
                {bit}
              </text>
            </g>
          ))}
          <text x="140" y="122" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A6D">
            8 Bits = 1 Byte
          </text>
        </svg>
      );

    case 'headline':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="64" y="18" width="152" height="120" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="76" y="30" width="128" height="28" rx="4" fill="#1E3A6D" />
          <text x="140" y="49" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">
            BIG HEADLINE
          </text>
          <rect x="76" y="70" width="120" height="8" rx="2" fill="#94A3B8" />
          <rect x="76" y="84" width="106" height="8" rx="2" fill="#CBD5E1" />
          <rect x="76" y="98" width="114" height="8" rx="2" fill="#CBD5E1" />
        </svg>
      );

    case 'colour palette':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {[
            { x: 40, c: '#1E3A6D', name: 'Navy' },
            { x: 92, c: '#38BDF8', name: 'Sky' },
            { x: 144, c: '#F59E0B', name: 'Gold' },
            { x: 196, c: '#10B981', name: 'Mint' },
          ].map((sw) => (
            <g key={sw.name}>
              <rect x={sw.x} y="32" width="44" height="74" rx="8" fill={sw.c} />
              <text x={sw.x + 22} y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
                {sw.name}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'contrast':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="30" width="106" height="92" rx="8" fill="#0F172A" />
          <text x="81" y="74" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">
            Clear Text
          </text>
          <text x="81" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill="#34D399">
            High Contrast ✓
          </text>

          <rect x="146" y="30" width="106" height="92" rx="8" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <text x="199" y="74" textAnchor="middle" fontSize="14" fontWeight="700" fill="#CBD5E1">
            Faint Text
          </text>
          <text x="199" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill="#EF4444">
            Low Contrast ✕
          </text>
        </svg>
      );

    case 'alignment':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <line x1="68" y1="22" x2="68" y2="134" stroke="#EF4444" strokeWidth="2" strokeDasharray="5 3" />
          <rect x="68" y="32" width="136" height="24" rx="4" fill="#2563EB" />
          <rect x="68" y="66" width="104" height="24" rx="4" fill="#38BDF8" />
          <rect x="68" y="100" width="152" height="24" rx="4" fill="#10B981" />
        </svg>
      );

    case 'layer':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="52" y="24" width="102" height="66" rx="8" fill="#C4B5FD" stroke="#7C3AED" strokeWidth="2" />
          <text x="84" y="44" fontSize="10" fontWeight="700" fill="#4C1D95">
            Back
          </text>
          <rect x="88" y="46" width="102" height="66" rx="8" fill="#93C5FD" stroke="#2563EB" strokeWidth="2" />
          <text x="120" y="66" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Middle
          </text>
          <rect x="124" y="68" width="102" height="66" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <text x="175" y="105" textAnchor="middle" fontSize="11" fontWeight="800" fill="#78350F">
            Front Layer
          </text>
        </svg>
      );

    case 'header / footer':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="68" y="16" width="144" height="124" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <rect x="74" y="22" width="132" height="20" rx="4" fill="#DBEAFE" stroke="#2563EB" />
          <text x="140" y="36" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Header (Top)
          </text>
          <line x1="86" y1="62" x2="194" y2="62" stroke="#CBD5E1" strokeWidth="4" />
          <line x1="86" y1="78" x2="178" y2="78" stroke="#CBD5E1" strokeWidth="4" />
          <line x1="86" y1="94" x2="186" y2="94" stroke="#CBD5E1" strokeWidth="4" />
          <rect x="74" y="114" width="132" height="20" rx="4" fill="#DCFCE7" stroke="#10B981" />
          <text x="140" y="128" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">
            Footer · Page 1
          </text>
        </svg>
      );

    case 'ocr':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="34" width="76" height="88" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="72" y="74" textAnchor="middle" fontSize="18" fontWeight="700" fill="#78350F">
            ABC
          </text>
          <text x="72" y="104" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#B45309">
            Photo Text
          </text>
          <path d="M118 76 H162" stroke="#2563EB" strokeWidth="3" />
          <polygon points="160,70 170,76 160,82" fill="#2563EB" />
          <rect x="172" y="34" width="76" height="88" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <text x="210" y="74" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1E3A6D">
            ABC|
          </text>
          <text x="210" y="104" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2563EB">
            Digital Text
          </text>
        </svg>
      );

    default:
      return null;
  }
}
