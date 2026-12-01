import { ReactNode } from 'react';

export function renderStemIllustration(key: string): ReactNode | null {
  switch (key) {
    case 'algorithm':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {[
            { x: 24, n: '1', label: 'Wet', color: '#38BDF8' },
            { x: 86, n: '2', label: 'Paste', color: '#2563EB' },
            { x: 148, n: '3', label: 'Brush', color: '#8B5CF6' },
            { x: 210, n: '4', label: 'Rinse', color: '#10B981' },
          ].map((step, i) => (
            <g key={step.n}>
              <rect x={step.x} y="44" width="46" height="62" rx="8" fill={step.color} />
              <circle cx={step.x + 23} cy="64" r="10" fill="#FFFFFF" />
              <text x={step.x + 23} y="68" textAnchor="middle" fontSize="11" fontWeight="800" fill={step.color}>
                {step.n}
              </text>
              <text x={step.x + 23} y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
                {step.label}
              </text>
              {i < 3 && (
                <path d={`M${step.x + 48} 75 H${step.x + 60}`} stroke="#475569" strokeWidth="2.5" />
              )}
            </g>
          ))}
          <text x="140" y="134" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Clear Step-by-Step Instructions
          </text>
        </svg>
      );

    case 'sequencing':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="34" width="64" height="72" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="66" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">
            1st
          </text>
          <text x="66" y="84" textAnchor="middle" fontSize="10" fontWeight="700" fill="#78350F">
            Wake Up
          </text>
          <path d="M100 70 H110" stroke="#F59E0B" strokeWidth="3" />
          <rect x="112" y="34" width="64" height="72" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
          <text x="144" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">
            2nd
          </text>
          <text x="144" y="84" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Dress
          </text>
          <path d="M178 70 H188" stroke="#2563EB" strokeWidth="3" />
          <rect x="190" y="34" width="64" height="72" rx="8" fill="#DCFCE7" stroke="#10B981" strokeWidth="2.5" />
          <text x="222" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">
            3rd
          </text>
          <text x="222" y="84" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">
            School
          </text>
          <text x="140" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Exact Correct Order Matters
          </text>
        </svg>
      );

    case 'concise':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Long stack */}
          <rect x="34" y="24" width="84" height="18" rx="4" fill="#CBD5E1" />
          <rect x="34" y="46" width="84" height="18" rx="4" fill="#CBD5E1" />
          <rect x="34" y="68" width="84" height="18" rx="4" fill="#CBD5E1" />
          <rect x="34" y="90" width="84" height="18" rx="4" fill="#CBD5E1" />
          <text x="76" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748B">
            Long Stack
          </text>
          <path d="M126 66 H152" stroke="#10B981" strokeWidth="3" />
          <polygon points="150,60 160,66 150,72" fill="#10B981" />
          {/* Short Repeat stack */}
          <rect x="164" y="38" width="90" height="54" rx="8" fill="#F59E0B" />
          <text x="209" y="57" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFFFFF">
            Repeat (4)
          </text>
          <rect x="176" y="64" width="66" height="20" rx="4" fill="#2563EB" />
          <text x="209" y="78" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
            Move Forward
          </text>
          <text x="209" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">
            Short & Clear ✓
          </text>
        </svg>
      );

    case 'efficient':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="44" y="22" width="192" height="106" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="72" cy="76" r="10" fill="#2563EB" />
          <circle cx="208" cy="76" r="10" fill="#10B981" />
          {/* Winding inefficient */}
          <path d="M82 76 Q110 26 140 76 T198 76" stroke="#CBD5E1" strokeWidth="3" strokeDasharray="4 4" fill="none" />
          {/* Direct efficient */}
          <line x1="84" y1="76" x2="194" y2="76" stroke="#10B981" strokeWidth="4" />
          <polygon points="190,70 200,76 190,82" fill="#10B981" />
          <text x="140" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
            Fewer Steps · Same Goal
          </text>
        </svg>
      );

    case 'coding':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Code blocks left */}
          <rect x="30" y="28" width="96" height="24" rx="5" fill="#10B981" />
          <text x="78" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Start ▶
          </text>
          <rect x="30" y="56" width="96" height="24" rx="5" fill="#2563EB" />
          <text x="78" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Move Forward
          </text>
          <rect x="30" y="84" width="96" height="24" rx="5" fill="#F59E0B" />
          <text x="78" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Turn Right ↻
          </text>
          {/* Grid stage right */}
          <rect x="150" y="28" width="96" height="84" rx="8" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2" />
          <line x1="182" y1="28" x2="182" y2="112" stroke="#BFDBFE" />
          <line x1="214" y1="28" x2="214" y2="112" stroke="#BFDBFE" />
          <line x1="150" y1="70" x2="246" y2="70" stroke="#BFDBFE" />
          <circle cx="166" cy="49" r="9" fill="#EA580C" />
          <path d="M176 49 H228 V92" stroke="#2563EB" strokeWidth="3" fill="none" strokeDasharray="4 3" />
          <polygon points="228,82 234,94 222,94" fill="#10B981" />
        </svg>
      );

    case 'sprite':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="52" y="18" width="176" height="120" rx="12" fill="#FEFCE8" stroke="#FDE047" strokeWidth="2" />
          {/* Friendly cat-like character */}
          <polygon points="108,52 118,28 130,44" fill="#F97316" />
          <polygon points="172,52 162,28 150,44" fill="#F97316" />
          <circle cx="140" cy="64" r="26" fill="#FB923C" />
          <circle cx="131" cy="60" r="4" fill="#FFFFFF" />
          <circle cx="149" cy="60" r="4" fill="#FFFFFF" />
          <circle cx="131" cy="60" r="2" fill="#0F172A" />
          <circle cx="149" cy="60" r="2" fill="#0F172A" />
          <path d="M134 72 Q140 78 146 72" stroke="#7C2D12" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <rect x="122" y="88" width="36" height="32" rx="12" fill="#F97316" />
          <text x="140" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">
            Character on Stage
          </text>
        </svg>
      );

    case 'green flag':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="54" y="28" width="172" height="52" rx="12" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
          {/* Flag pole + green flag */}
          <rect x="76" y="40" width="4" height="32" rx="2" fill="#475569" />
          <path d="M80 40 C92 34 100 46 112 40 V58 C100 64 92 52 80 58 Z" fill="#16A34A" />
          <text x="166" y="59" textAnchor="middle" fontSize="12" fontWeight="800" fill="#78350F">
            When Clicked
          </text>
          {/* Snapped motion block */}
          <rect x="54" y="84" width="144" height="36" rx="8" fill="#2563EB" />
          <text x="126" y="106" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            Move 10 Steps →
          </text>
        </svg>
      );

    case 'bug / debugging':
    case 'debugging':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Code block with error */}
          <rect x="34" y="34" width="96" height="24" rx="5" fill="#2563EB" />
          <rect x="34" y="64" width="96" height="24" rx="5" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2" />
          <text x="82" y="80" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B91C1C">
            Wrong Step!
          </text>
          <rect x="34" y="94" width="96" height="24" rx="5" fill="#2563EB" />
          {/* Cute ladybug + magnifying glass */}
          <circle cx="186" cy="76" r="22" fill="#EF4444" />
          <circle cx="186" cy="54" r="10" fill="#1E293B" />
          <line x1="186" y1="54" x2="186" y2="98" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="177" cy="72" r="3.5" fill="#1E293B" />
          <circle cx="195" cy="82" r="3.5" fill="#1E293B" />
          <circle cx="212" cy="94" r="18" fill="none" stroke="#1E3A6D" strokeWidth="4" />
          <line x1="225" y1="107" x2="240" y2="122" stroke="#1E3A6D" strokeWidth="5" strokeLinecap="round" />
          <text x="140" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">
            Find Mistake → Fix → Run Again
          </text>
        </svg>
      );

    case 'robot':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Antenna */}
          <line x1="140" y1="16" x2="140" y2="30" stroke="#64748B" strokeWidth="3" />
          <circle cx="140" cy="14" r="5" fill="#EF4444" />
          {/* Head */}
          <rect x="104" y="30" width="72" height="44" rx="10" fill="#3B82F6" />
          <circle cx="124" cy="50" r="7" fill="#FEF08A" />
          <circle cx="156" cy="50" r="7" fill="#FEF08A" />
          <rect x="122" y="62" width="36" height="4" rx="2" fill="#DBEAFE" />
          {/* Body */}
          <rect x="92" y="78" width="96" height="44" rx="10" fill="#1E3A6D" />
          <rect x="112" y="88" width="56" height="22" rx="4" fill="#38BDF8" />
          <text x="140" y="103" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0F172A">
            SENSOR
          </text>
          {/* Wheels */}
          <circle cx="110" cy="128" r="10" fill="#334155" />
          <circle cx="170" cy="128" r="10" fill="#334155" />
        </svg>
      );

    case 'repeat block':
    case 'loop':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <path d="M58 28 H206 V54 H96 V88 H206 V114 H58 Z" rx="10" fill="#F97316" />
          <rect x="96" y="54" width="118" height="34" rx="6" fill="#2563EB" />
          <text x="155" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            Move Forward
          </text>
          <text x="112" y="45" fontSize="11" fontWeight="800" fill="#FFFFFF">
            Repeat ( 4 )
          </text>
          <path d="M220 44 A24 24 0 0 1 220 100" stroke="#EA580C" strokeWidth="4" fill="none" strokeLinecap="round" />
          <polygon points="216,96 222,106 228,96" fill="#EA580C" />
        </svg>
      );

    case 'variable':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Storage Box */}
          <rect x="76" y="34" width="128" height="84" rx="10" fill="#FFF7ED" stroke="#EA580C" strokeWidth="3" />
          <rect x="76" y="34" width="128" height="28" rx="8" fill="#EA580C" />
          <text x="140" y="53" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">
            int score
          </text>
          <text x="140" y="96" textAnchor="middle" fontSize="28" fontWeight="800" fill="#1E293B">
            10
          </text>
          <text x="140" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#C2410C">
            Named Box Holding a Value
          </text>
        </svg>
      );

    case 'conditional':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Diamond */}
          <polygon points="140,18 202,54 140,90 78,54" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <text x="140" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400E">
            IF Pressed?
          </text>
          {/* True / False branches */}
          <path d="M78 54 H48 V98" stroke="#10B981" strokeWidth="3" fill="none" />
          <path d="M202 54 H232 V98" stroke="#EF4444" strokeWidth="3" fill="none" />
          <rect x="22" y="98" width="74" height="32" rx="6" fill="#10B981" />
          <text x="59" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            YES: LED ON
          </text>
          <rect x="184" y="98" width="74" height="32" rx="6" fill="#EF4444" />
          <text x="221" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            NO: LED OFF
          </text>
        </svg>
      );

    case 'flowchart':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="100" y="14" width="80" height="24" rx="12" fill="#10B981" />
          <text x="140" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Start
          </text>
          <line x1="140" y1="38" x2="140" y2="50" stroke="#475569" strokeWidth="2.5" />
          <rect x="88" y="50" width="104" height="26" rx="4" fill="#2563EB" />
          <text x="140" y="67" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Read Sensor
          </text>
          <line x1="140" y1="76" x2="140" y2="86" stroke="#475569" strokeWidth="2.5" />
          <polygon points="140,86 184,106 140,126 96,106" fill="#F59E0B" />
          <text x="140" y="110" textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF">
            Hot?
          </text>
          <rect x="100" y="132" width="80" height="20" rx="10" fill="#EF4444" />
          <text x="140" y="146" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
            End
          </text>
        </svg>
      );

    case 'decision':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <polygon points="140,20 212,68 140,116 68,68" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
          <text x="140" y="72" textAnchor="middle" fontSize="12" fontWeight="800" fill="#92400E">
            Score ≥ 50?
          </text>
          <path d="M68 68 H36" stroke="#10B981" strokeWidth="3" />
          <text x="42" y="58" fontSize="10" fontWeight="800" fill="#059669">
            YES
          </text>
          <path d="M212 68 H244" stroke="#EF4444" strokeWidth="3" />
          <text x="228" y="58" fontSize="10" fontWeight="800" fill="#DC2626">
            NO
          </text>
          <text x="140" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Diamond Branches to Yes / No Paths
          </text>
        </svg>
      );

    case 'arduino':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Arduino Uno PCB */}
          <rect x="46" y="24" width="188" height="108" rx="10" fill="#008184" stroke="#0F766E" strokeWidth="2.5" />
          {/* USB Port */}
          <rect x="30" y="42" width="28" height="30" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
          {/* Barrel jack */}
          <rect x="34" y="88" width="24" height="24" rx="3" fill="#1E293B" />
          {/* Pin headers */}
          <rect x="92" y="30" width="126" height="10" rx="2" fill="#0F172A" />
          <rect x="116" y="116" width="102" height="10" rx="2" fill="#0F172A" />
          {/* Microcontroller chip */}
          <rect x="112" y="64" width="84" height="28" rx="3" fill="#1E293B" />
          <text x="154" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">
            ARDUINO UNO
          </text>
          <text x="166" y="108" textAnchor="middle" fontSize="9" fontWeight="700" fill="#CCFBF1">
            A0–A5 · ~PWM Pins
          </text>
        </svg>
      );

    case 'arduino ide':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="18" width="212" height="120" rx="10" fill="#FFFFFF" stroke="#008184" strokeWidth="2.5" />
          <rect x="34" y="18" width="212" height="30" rx="8" fill="#008184" />
          {/* Verify & Upload icons */}
          <circle cx="56" cy="33" r="9" fill="#FFFFFF" />
          <path d="M52 33 L55 36 L60 30" stroke="#008184" strokeWidth="2.5" fill="none" />
          <circle cx="80" cy="33" r="9" fill="#FFFFFF" />
          <path d="M76 33 H84 M81 30 L84 33 L81 36" stroke="#008184" strokeWidth="2" fill="none" />
          <text x="162" y="37" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
            Arduino IDE
          </text>
          <text x="50" y="68" fontSize="11" fontWeight="700" fill="#0F766E">
            void setup() {'{ ... }'}
          </text>
          <text x="50" y="90" fontSize="11" fontWeight="700" fill="#2563EB">
            void loop() {'{'}
          </text>
          <text x="64" y="110" fontSize="10.5" fontWeight="600" fill="#334155">
            digitalWrite(8, HIGH);
          </text>
          <text x="50" y="128" fontSize="11" fontWeight="700" fill="#2563EB">
            {'}'}
          </text>
        </svg>
      );

    case 'led':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Glow rays */}
          <line x1="140" y1="12" x2="140" y2="24" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <line x1="100" y1="26" x2="110" y2="34" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <line x1="180" y1="26" x2="170" y2="34" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          {/* Dome */}
          <path d="M114 82 V54 A26 26 0 0 1 166 54 V82 Z" fill="#EF4444" />
          <rect x="108" y="80" width="64" height="10" rx="3" fill="#B91C1C" />
          {/* Long + leg vs Short - leg */}
          <rect x="124" y="90" width="6" height="48" fill="#94A3B8" />
          <rect x="150" y="90" width="6" height="32" fill="#94A3B8" />
          <text x="102" y="128" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#DC2626">
            + Long (Anode)
          </text>
          <text x="172" y="118" fontSize="10.5" fontWeight="800" fill="#475569">
            − Short
          </text>
        </svg>
      );

    case 'resistor':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <line x1="34" y1="74" x2="246" y2="74" stroke="#64748B" strokeWidth="5" />
          <rect x="86" y="54" width="108" height="40" rx="14" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
          <rect x="104" y="54" width="10" height="40" fill="#DC2626" />
          <rect x="124" y="54" width="10" height="40" fill="#DC2626" />
          <rect x="144" y="54" width="10" height="40" fill="#78350F" />
          <rect x="170" y="54" width="8" height="40" fill="#F59E0B" />
          <text x="140" y="124" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400E">
            Limits Electrical Current (Protects LED)
          </text>
        </svg>
      );

    case 'breadboard':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="24" width="212" height="108" rx="8" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
          {/* Top + and - rails */}
          <line x1="46" y1="36" x2="234" y2="36" stroke="#EF4444" strokeWidth="2.5" />
          <line x1="46" y1="46" x2="234" y2="46" stroke="#2563EB" strokeWidth="2.5" />
          {/* Center trench */}
          <rect x="42" y="74" width="196" height="8" rx="2" fill="#E2E8F0" />
          {/* Hole matrix */}
          {[56, 76, 96, 116, 136, 156, 176, 196, 216].map((x) => (
            <g key={x}>
              <circle cx={x} cy="60" r="2.5" fill="#334155" />
              <circle cx={x} cy="68" r="2.5" fill="#334155" />
              <circle cx={x} cy="90" r="2.5" fill="#334155" />
              <circle cx={x} cy="98" r="2.5" fill="#334155" />
            </g>
          ))}
          <text x="140" y="120" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Solderless Circuit Prototyping Board
          </text>
        </svg>
      );

    case 'decomposition':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="78" y="18" width="124" height="32" rx="8" fill="#1E3A6D" />
          <text x="140" y="38" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
            Big Traffic Light Task
          </text>
          <path d="M140 50 V66 M140 66 H58 V82 M140 66 V82 M140 66 H222 V82" stroke="#64748B" strokeWidth="2.5" fill="none" />
          <rect x="24" y="84" width="68" height="38" rx="6" fill="#EF4444" />
          <text x="58" y="107" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            1. Red
          </text>
          <rect x="106" y="84" width="68" height="38" rx="6" fill="#F59E0B" />
          <text x="140" y="107" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            2. Yellow
          </text>
          <rect x="188" y="84" width="68" height="38" rx="6" fill="#10B981" />
          <text x="222" y="107" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            3. Green
          </text>
          <text x="140" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Break Big Problem Into Small Parts
          </text>
        </svg>
      );

    case 'digitalread()':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Pushbutton */}
          <rect x="34" y="48" width="64" height="58" rx="8" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <circle cx="66" cy="77" r="16" fill="#EF4444" />
          <text x="66" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
            Button (Pin 2)
          </text>
          <path d="M104 77 H144" stroke="#2563EB" strokeWidth="3" />
          <polygon points="142,71 152,77 142,83" fill="#2563EB" />
          <rect x="156" y="42" width="96" height="68" rx="8" fill="#1E3A6D" />
          <text x="204" y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#38BDF8">
            digitalRead(2)
          </text>
          <text x="204" y="90" textAnchor="middle" fontSize="11" fontWeight="800" fill="#34D399">
            HIGH / LOW
          </text>
        </svg>
      );

    case 'digitalwrite()':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="42" width="112" height="68" rx="8" fill="#1E3A6D" />
          <text x="84" y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
            digitalWrite(8,
          </text>
          <text x="84" y="88" textAnchor="middle" fontSize="12" fontWeight="800" fill="#34D399">
            HIGH)
          </text>
          <path d="M144 76 H182" stroke="#10B981" strokeWidth="3.5" />
          <polygon points="180,70 190,76 180,82" fill="#10B981" />
          {/* Lit LED */}
          <circle cx="216" cy="72" r="24" fill="#FEF08A" />
          <path d="M202 82 V64 A14 14 0 0 1 230 64 V82 Z" fill="#EF4444" />
          <text x="216" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B91C1C">
            ON / OFF
          </text>
        </svg>
      );

    case 'analogwrite()':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {[
            { x: 42, label: '0', alpha: 0.15, txt: 'OFF' },
            { x: 112, label: '127', alpha: 0.55, txt: 'Half' },
            { x: 182, label: '255', alpha: 1.0, txt: 'Full' },
          ].map((lvl) => (
            <g key={lvl.label}>
              <rect x={lvl.x} y="24" width="56" height="82" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
              <circle cx={lvl.x + 28} cy="56" r="18" fill="#F59E0B" fillOpacity={lvl.alpha} stroke="#D97706" strokeWidth="2" />
              <text x={lvl.x + 28} y="94" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1E293B">
                {lvl.label} ({lvl.txt})
              </text>
            </g>
          ))}
          <text x="140" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F766E">
            ~ PWM Pins (0 to 255 Brightness)
          </text>
        </svg>
      );

    case 'pwm':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Narrow 25% pulse */}
          <text x="34" y="42" fontSize="10" fontWeight="700" fill="#475569">
            25% Dim
          </text>
          <path d="M96 46 H112 V26 H124 V46 H162 V26 H174 V46 H232" stroke="#2563EB" strokeWidth="3" fill="none" />
          {/* Medium 50% pulse */}
          <text x="34" y="80" fontSize="10" fontWeight="700" fill="#475569">
            50% Half
          </text>
          <path d="M96 84 H110 V64 H136 V84 H162 V64 H188 V84 H232" stroke="#0284C7" strokeWidth="3" fill="none" />
          {/* Wide 90% pulse */}
          <text x="34" y="118" fontSize="10" fontWeight="700" fill="#475569">
            90% Bright
          </text>
          <path d="M96 122 H102 V102 H152 V122 H160 V102 H214 V122 H232" stroke="#10B981" strokeWidth="3" fill="none" />
        </svg>
      );

    case 'high':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="38" y="24" width="204" height="90" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5" />
          <line x1="60" y1="48" x2="220" y2="48" stroke="#10B981" strokeWidth="6" strokeLinecap="round" />
          <text x="140" y="84" textAnchor="middle" fontSize="22" fontWeight="800" fill="#047857">
            HIGH = 1 (5V / ON)
          </text>
          <text x="140" y="136" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">
            Digital Signal Active High
          </text>
        </svg>
      );

    case 'low':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="38" y="24" width="204" height="90" rx="10" fill="#F1F5F9" stroke="#64748B" strokeWidth="2.5" />
          <line x1="60" y1="92" x2="220" y2="92" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <text x="140" y="64" textAnchor="middle" fontSize="22" fontWeight="800" fill="#334155">
            LOW = 0 (0V / OFF)
          </text>
          <text x="140" y="136" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            Digital Signal Off / Ground
          </text>
        </svg>
      );

    case 'input_pullup':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="22" width="212" height="112" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <text x="140" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E3A6D">
            Internal Pull-Up Resistor → 5V
          </text>
          <rect x="50" y="62" width="84" height="44" rx="6" fill="#DCFCE7" stroke="#10B981" strokeWidth="2" />
          <text x="92" y="82" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">
            Released
          </text>
          <text x="92" y="98" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
            = HIGH
          </text>
          <rect x="146" y="62" width="84" height="44" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="188" y="82" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">
            Pressed
          </text>
          <text x="188" y="98" textAnchor="middle" fontSize="11" fontWeight="800" fill="#B45309">
            = LOW
          </text>
        </svg>
      );

    case 'tinkercad':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          {/* Workplane grid */}
          <polygon points="34,108 140,136 246,108 140,80" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="2" />
          {/* 3D Cube + Cylinder */}
          <polygon points="84,54 114,40 144,54 114,68" fill="#F97316" />
          <polygon points="84,54 114,68 114,102 84,88" fill="#EA580C" />
          <polygon points="144,54 114,68 114,102 144,88" fill="#C2410C" />
          <ellipse cx="182" cy="58" rx="22" ry="10" fill="#38BDF8" />
          <rect x="160" y="58" width="44" height="36" fill="#0284C7" />
          <ellipse cx="182" cy="94" rx="22" ry="10" fill="#0369A1" />
          <text x="140" y="28" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1E3A6D">
            3D Workplane & Circuit Sim
          </text>
        </svg>
      );

    case 'potentiometer':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="92" y="20" width="96" height="78" rx="10" fill="#1E3A6D" />
          <circle cx="140" cy="58" r="24" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="140" y1="58" x2="156" y2="42" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          {/* 3 Pins */}
          <rect x="108" y="98" width="6" height="26" fill="#94A3B8" />
          <rect x="137" y="98" width="6" height="26" fill="#F59E0B" />
          <rect x="166" y="98" width="6" height="26" fill="#94A3B8" />
          <text x="104" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626">
            5V
          </text>
          <text x="140" y="138" textAnchor="middle" fontSize="10" fontWeight="800" fill="#D97706">
            Wiper (A0)
          </text>
          <text x="176" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            GND
          </text>
        </svg>
      );

    case 'buzzer':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <circle cx="118" cy="76" r="38" fill="#1E293B" stroke="#475569" strokeWidth="3" />
          <circle cx="118" cy="76" r="10" fill="#94A3B8" />
          <text x="98" y="54" fontSize="12" fontWeight="800" fill="#FFFFFF">
            +
          </text>
          {/* Sound waves */}
          <path d="M168 58 A24 24 0 0 1 168 94" stroke="#2563EB" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M184 46 A38 38 0 0 1 184 106" stroke="#38BDF8" strokeWidth="4" fill="none" strokeLinecap="round" />
          <text x="218" y="82" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1E3A6D">
            ♪ ♫
          </text>
          <text x="140" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
            Produces Musical Tones & Alerts
          </text>
        </svg>
      );

    case 'analogread()':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="30" width="212" height="92" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
          <text x="140" y="56" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1E3A6D">
            analogRead(A0)
          </text>
          <rect x="54" y="72" width="172" height="16" rx="8" fill="#DBEAFE" />
          <rect x="54" y="72" width="94" height="16" rx="8" fill="#2563EB" />
          <circle cx="148" cy="80" r="10" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
          <text x="58" y="108" fontSize="10.5" fontWeight="700" fill="#475569">
            0
          </text>
          <text x="140" y="108" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1D4ED8">
            512
          </text>
          <text x="222" y="108" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#475569">
            1023
          </text>
        </svg>
      );

    case 'map()':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="26" y="42" width="84" height="60" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="68" y="66" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E3A6D">
            0 – 1023
          </text>
          <text x="68" y="86" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB">
            (512)
          </text>
          <path d="M114 72 H166" stroke="#10B981" strokeWidth="3.5" />
          <polygon points="164,66 174,72 164,78" fill="#10B981" />
          <text x="142" y="58" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#059669">
            map()
          </text>
          <rect x="176" y="42" width="80" height="60" rx="8" fill="#DCFCE7" stroke="#10B981" strokeWidth="2" />
          <text x="216" y="66" textAnchor="middle" fontSize="11" fontWeight="800" fill="#065F46">
            0 – 255
          </text>
          <text x="216" y="86" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
            (128)
          </text>
        </svg>
      );

    case 'serial monitor':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="20" width="212" height="114" rx="8" fill="#0F172A" />
          <rect x="34" y="20" width="212" height="24" rx="6" fill="#1E293B" />
          <text x="48" y="36" fontSize="10" fontWeight="700" fill="#94A3B8">
            Serial Monitor · 9600 baud
          </text>
          <text x="48" y="64" fontSize="11" fontWeight="600" fill="#34D399">
            Sensor Value: 256
          </text>
          <text x="48" y="84" fontSize="11" fontWeight="600" fill="#34D399">
            Sensor Value: 512
          </text>
          <text x="48" y="104" fontSize="11" fontWeight="600" fill="#34D399">
            Sensor Value: 780
          </text>
        </svg>
      );

    case 'serial plotter':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="34" y="20" width="212" height="114" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="52" y1="34" x2="52" y2="116" stroke="#94A3B8" strokeWidth="2" />
          <line x1="52" y1="116" x2="230" y2="116" stroke="#94A3B8" strokeWidth="2" />
          <path d="M56 102 Q88 38 118 84 T178 46 T226 76" stroke="#2563EB" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <text x="140" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A6D">
            Live Value Graph
          </text>
        </svg>
      );

    case 'array':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <text x="140" y="38" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1E3A6D">
            melody[ ]
          </text>
          {[
            { x: 34, idx: '[0]', val: 'C4' },
            { x: 88, idx: '[1]', val: 'E4' },
            { x: 142, idx: '[2]', val: 'G4' },
            { x: 196, idx: '[3]', val: 'C5' },
          ].map((box) => (
            <g key={box.idx}>
              <rect x={box.x} y="50" width="48" height="48" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
              <text x={box.x + 24} y="80" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1E3A6D">
                {box.val}
              </text>
              <text x={box.x + 24} y="116" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64748B">
                {box.idx}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'tone() / notone()':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="34" width="104" height="76" rx="8" fill="#DCFCE7" stroke="#10B981" strokeWidth="2" />
          <text x="80" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#065F46">
            tone()
          </text>
          <text x="80" y="90" textAnchor="middle" fontSize="18" fontWeight="800" fill="#059669">
            ♪ ♫ ON
          </text>
          <rect x="148" y="34" width="104" height="76" rx="8" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
          <text x="200" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155">
            noTone()
          </text>
          <text x="200" y="90" textAnchor="middle" fontSize="13" fontWeight="800" fill="#64748B">
            Silent OFF
          </text>
        </svg>
      );

    case 'tempo':
      return (
        <svg viewBox="0 0 280 156" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="32" width="104" height="84" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <text x="80" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#B45309">
            Fast Tempo
          </text>
          <text x="80" y="82" textAnchor="middle" fontSize="16" fontWeight="800" fill="#D97706">
            ♪♪♪♪
          </text>
          <text x="80" y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">
            delay(300)
          </text>

          <rect x="148" y="32" width="104" height="84" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <text x="200" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E3A6D">
            Slow Tempo
          </text>
          <text x="200" y="82" textAnchor="middle" fontSize="16" fontWeight="800" fill="#2563EB">
            ♪   ♪
          </text>
          <text x="200" y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1D4ED8">
            delay(1500)
          </text>
        </svg>
      );

    default:
      return null;
  }
}
