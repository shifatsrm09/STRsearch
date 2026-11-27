"use client";

import React from "react";

interface PropertyVectorArtProps {
  setting: string;
  dealId: string;
  index?: number;
  highlights?: string[];
  turnkey?: boolean;
  wide?: boolean;
}

function getVariantIndex(dealId: string, index?: number): number {
  if (typeof index === "number" && index >= 0) {
    return index % 6;
  }
  let sum = 0;
  for (let i = 0; i < dealId.length; i++) {
    sum += dealId.charCodeAt(i);
  }
  return sum % 6;
}

export function PropertyVectorArt({
  dealId,
  index,
  highlights = [],
  turnkey = false,
  wide = false,
}: PropertyVectorArtProps) {
  const variant = getVariantIndex(dealId, index);
  const hasWater = highlights.some((h) =>
    /lake|water|dock|ocean|beach|pool|river/i.test(h)
  );

  if (wide) {
    // 0: Alpine A-Frame & Twilight Crescent Lake (Widescreen 1100x220)
    if (variant === 0) {
      return (
        <svg viewBox="0 0 1100 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full block select-none" aria-hidden="true">
          <defs>
            <linearGradient id={`sky-w0-${dealId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#172542" />
              <stop offset="55%" stopColor="#2c446e" />
              <stop offset="100%" stopColor="#4f6d9a" />
            </linearGradient>
            <linearGradient id={`lake-w0-${dealId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#0f294a" />
            </linearGradient>
            <linearGradient id={`glow-w0-${dealId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect width="1100" height="220" fill={`url(#sky-w0-${dealId})`} />
          {/* Crescent Moon & Stars */}
          <circle cx="920" cy="48" r="28" fill="#fde68a" opacity="0.14" />
          <path d="M 914 38 A 14 14 0 1 0 930 54 A 11 11 0 1 1 914 38 Z" fill="#fef08a" />
          <circle cx="110" cy="36" r="1.5" fill="#e0f2fe" />
          <circle cx="245" cy="26" r="1.2" fill="#fde68a" />
          <circle cx="385" cy="44" r="1.6" fill="#bae6fd" />
          <circle cx="635" cy="30" r="1.4" fill="#e0f2fe" />
          <circle cx="770" cy="46" r="1.3" fill="#fde68a" />
          <circle cx="1020" cy="34" r="1.5" fill="#bae6fd" />
          {/* Layered Mountains */}
          <polygon points="0,152 135,58 270,132 420,46 585,134 745,54 910,126 1030,72 1100,114 1100,152 0,152" fill="#233859" />
          <polygon points="0,156 85,102 215,146 355,88 510,148 665,92 820,148 975,98 1100,136 1100,156 0,156" fill="#1b2d47" />
          {/* Lake */}
          <rect x="0" y="152" width="1100" height="68" fill={`url(#lake-w0-${dealId})`} />
          <line x1="90" y1="168" x2="265" y2="168" stroke="#93c5fd" strokeWidth="1.5" opacity={hasWater ? "0.7" : "0.45"} />
          <line x1="420" y1="178" x2="640" y2="178" stroke="#fde68a" strokeWidth="1.2" opacity="0.4" />
          <line x1="780" y1="170" x2="980" y2="170" stroke="#93c5fd" strokeWidth="1.4" opacity="0.45" />
          {/* Warm Timber A-Frame + Side Wing */}
          <g transform="translate(495, 84)">
            <polygon points="44,0 88,68 0,68" fill="#5c3a21" stroke="#d97706" strokeWidth="1.2" />
            <polygon points="44,4 82,66 6,66" fill="#3b2314" />
            <rect x="72" y="34" width="46" height="34" fill="#4a2e1b" stroke="#92400e" strokeWidth="1" />
            <polygon points="44,14 58,36 30,36" fill={`url(#glow-w0-${dealId})`} />
            <rect x="33" y="42" width="22" height="26" fill={`url(#glow-w0-${dealId})`} opacity="0.9" />
            <rect x="82" y="42" width="22" height="14" fill="#fcd34d" />
            <rect x="58" y="4" width="6" height="14" fill="#78350f" />
          </g>
          {/* Lush Pine Clusters */}
          <g>
            <polygon points="85,152 102,100 119,152" fill="#14532d" />
            <polygon points="112,152 126,114 140,152" fill="#166534" />
            <polygon points="290,152 308,108 326,152" fill="#14532d" />
            <polygon points="320,152 334,120 348,152" fill="#15803d" />
            <polygon points="755,152 772,102 789,152" fill="#14532d" />
            <polygon points="782,152 798,116 814,152" fill="#15803d" />
            <polygon points="945,152 965,104 985,152" fill="#14532d" />
            <polygon points="978,152 994,118 1010,152" fill="#166534" />
          </g>
        </svg>
      );
    }

    // 1: Sunset Coastal Stilt Villa & Turquoise Waves (Widescreen 1100x220)
    if (variant === 1) {
      return (
        <svg viewBox="0 0 1100 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full block select-none" aria-hidden="true">
          <defs>
            <linearGradient id={`sky-w1-${dealId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="55%" stopColor="#9d174d" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id={`water-w1-${dealId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </linearGradient>
          </defs>
          <rect width="1100" height="220" fill={`url(#sky-w1-${dealId})`} />
          {/* Warm Setting Sun */}
          <circle cx="840" cy="112" r="46" fill="#fde047" opacity="0.2" />
          <circle cx="840" cy="112" r="28" fill="#fb923c" />
          <circle cx="840" cy="112" r="19" fill="#fde047" />
          {/* Ocean */}
          <rect x="0" y="138" width="1100" height="82" fill={`url(#water-w1-${dealId})`} />
          <path d="M 30 156 Q 90 150 150 156 T 270 156 T 390 156 T 510 156 T 630 156 T 750 156 T 870 156 T 990 156" fill="none" stroke="#bae6fd" strokeWidth="1.6" opacity="0.6" />
          <path d="M 80 174 Q 140 168 200 174 T 320 174 T 440 174 T 560 174 T 680 174 T 800 174 T 920 174 T 1060 174" fill="none" stroke="#7dd3fc" strokeWidth="1.4" opacity="0.45" />
          {/* Warm Golden Sand Dune */}
          <path d="M 0 165 Q 190 132 430 168 L 430 220 L 0 220 Z" fill="#d97706" />
          <path d="M 0 172 Q 190 142 430 174 L 430 220 L 0 220 Z" fill="#b45309" />
          {/* Bright Coastal Stilt Villa */}
          <g transform="translate(155, 86)">
            <rect x="14" y="48" width="4" height="20" fill="#78350f" />
            <rect x="52" y="48" width="4" height="20" fill="#78350f" />
            <rect x="92" y="48" width="4" height="20" fill="#78350f" />
            <rect x="8" y="18" width="102" height="30" fill="#f8fafc" />
            <polygon points="0,18 65,2 120,18" fill="#0284c7" />
            <rect x="18" y="24" width="34" height="18" fill="#fde047" />
            <rect x="60" y="24" width="38" height="18" fill="#fef08a" />
            <line x1="4" y1="48" x2="114" y2="48" stroke="#cbd5e1" strokeWidth="2" />
          </g>
          {/* Tropical Palms */}
          <g transform="translate(940, 74)" fill="none" strokeLinecap="round">
            <path d="M 10 92 Q 16 54 6 20" stroke="#78350f" strokeWidth="3.5" />
            <path d="M 6 20 Q -14 10 -24 22" stroke="#15803d" strokeWidth="3" />
            <path d="M 6 20 Q -8 2 -22 6" stroke="#16a34a" strokeWidth="3" />
            <path d="M 6 20 Q 18 2 32 10" stroke="#16a34a" strokeWidth="3" />
            <path d="M 6 20 Q 24 16 32 28" stroke="#15803d" strokeWidth="3" />
          </g>
          <g transform="translate(80, 92) scale(0.8)" fill="none" strokeLinecap="round">
            <path d="M 10 92 Q 4 54 14 20" stroke="#78350f" strokeWidth="3.5" />
            <path d="M 14 20 Q -6 10 -16 22" stroke="#15803d" strokeWidth="3" />
            <path d="M 14 20 Q 2 2 -10 6" stroke="#16a34a" strokeWidth="3" />
            <path d="M 14 20 Q 26 2 38 10" stroke="#16a34a" strokeWidth="3" />
          </g>
          {turnkey && <circle cx="44" cy="38" r="5" fill="#a3e635" />}
        </svg>
      );
    }

    // 2: Mid-Century Desert Dusk & Emerald Pool (Widescreen 1100x220)
    if (variant === 2) {
      return (
        <svg viewBox="0 0 1100 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full block select-none" aria-hidden="true">
          <defs>
            <linearGradient id={`sky-w2-${dealId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#311042" />
              <stop offset="60%" stopColor="#7c2d12" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect width="1100" height="220" fill={`url(#sky-w2-${dealId})`} />
          <circle cx="885" cy="64" r="28" fill="#fde047" opacity="0.22" />
          <circle cx="885" cy="64" r="15" fill="#fef08a" />
          {/* Terracotta Desert Mesas */}
          <path d="M 0 140 L 110 140 L 145 112 L 265 112 L 300 140 L 520 140 L 560 96 L 710 96 L 750 140 L 920 140 L 950 114 L 1030 114 L 1060 140 L 1100 140 L 1100 158 L 0 158 Z" fill="#9a3412" />
          <rect x="0" y="158" width="1100" height="62" fill="#78350f" />
          {/* Mid-Century Modern Home */}
          <g transform="translate(210, 96)">
            <rect x="0" y="14" width="190" height="6" fill="#fef3c7" />
            <rect x="18" y="20" width="104" height="42" fill="#e2e8f0" />
            <rect x="122" y="30" width="52" height="32" fill="#cbd5e1" />
            <rect x="28" y="28" width="46" height="26" fill="#fbbf24" />
            <rect x="82" y="28" width="28" height="26" fill="#fde68a" />
            <rect x="134" y="38" width="28" height="16" fill="#fbbf24" />
          </g>
          {/* Bright Turquoise Pool */}
          <polygon points="480,174 730,174 756,198 454,198" fill="#06b6d4" stroke="#cffafe" strokeWidth="1.5" />
          <line x1="510" y1="184" x2="680" y2="184" stroke="#a5f3fc" strokeWidth="1.5" opacity="0.7" />
          {/* Saguaro Cacti */}
          <g transform="translate(860, 118)" stroke="#166534" strokeWidth="4" fill="none" strokeLinecap="round">
            <line x1="12" y1="40" x2="12" y2="4" />
            <path d="M 12 24 L 4 24 L 4 14" />
            <path d="M 12 18 L 20 18 L 20 10" />
          </g>
          <g transform="translate(105, 124) scale(0.85)" stroke="#166534" strokeWidth="4" fill="none" strokeLinecap="round">
            <line x1="12" y1="40" x2="12" y2="4" />
            <path d="M 12 24 L 4 24 L 4 14" />
            <path d="M 12 18 L 20 18 L 20 10" />
          </g>
        </svg>
      );
    }

    // 3: Golden Hour Lakeside Boathouse & Dock (Widescreen 1100x220)
    if (variant === 3) {
      return (
        <svg viewBox="0 0 1100 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full block select-none" aria-hidden="true">
          <defs>
            <linearGradient id={`sky-w3-${dealId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="55%" stopColor="#1e3a5f" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id={`lake-w3-${dealId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="1100" height="220" fill={`url(#sky-w3-${dealId})`} />
          <circle cx="195" cy="48" r="16" fill="#fef08a" opacity="0.9" />
          <circle cx="195" cy="48" r="28" fill="#fde047" opacity="0.18" />
          {/* Emerald Forest Ridge */}
          <path d="M 0 132 L 85 110 L 170 128 L 270 100 L 380 130 L 490 106 L 610 132 L 730 102 L 860 130 L 980 106 L 1100 128 L 1100 144 L 0 144 Z" fill="#14532d" />
          <rect x="0" y="144" width="1100" height="76" fill={`url(#lake-w3-${dealId})`} />
          {/* Boathouse Lodge */}
          <g transform="translate(610, 82)">
            <rect x="8" y="24" width="116" height="38" fill="#7c2d12" />
            <polygon points="0,24 66,0 132,24" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" />
            <rect x="22" y="32" width="26" height="22" fill="#fde047" />
            <rect x="62" y="30" width="44" height="32" fill="#431407" />
            <rect x="70" y="38" width="28" height="14" fill="#fbbf24" />
          </g>
          {/* Wooden Pier */}
          <g stroke="#b45309" strokeWidth="2.5">
            <line x1="330" y1="164" x2="615" y2="164" stroke="#d97706" strokeWidth="4" />
            <line x1="365" y1="164" x2="365" y2="192" />
            <line x1="435" y1="164" x2="435" y2="192" />
            <line x1="505" y1="164" x2="505" y2="192" />
            <line x1="575" y1="164" x2="575" y2="192" />
          </g>
          {/* Painted Rowboat */}
          <path d="M 380 176 L 434 176 L 424 186 L 390 186 Z" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />
          <line x1="120" y1="194" x2="290" y2="194" stroke="#bae6fd" strokeWidth="1.4" opacity="0.5" />
          <line x1="780" y1="192" x2="960" y2="192" stroke="#bae6fd" strokeWidth="1.4" opacity="0.5" />
        </svg>
      );
    }

    // 4: Crisp Bluebird Ski Chalet & Snow Peaks (Widescreen 1100x220)
    if (variant === 4) {
      return (
        <svg viewBox="0 0 1100 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full block select-none" aria-hidden="true">
          <defs>
            <linearGradient id={`sky-w4-${dealId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
          <rect width="1100" height="220" fill={`url(#sky-w4-${dealId})`} />
          {/* Alpine Peaks */}
          <polygon points="0,175 180,44 370,152 580,34 790,148 960,48 1100,140 1100,190 0,190" fill="#334155" />
          {/* Snow Caps */}
          <polygon points="152,74 180,44 208,74 190,68 180,78 168,66" fill="#f8fafc" />
          <polygon points="548,66 580,34 612,66 594,60 580,72 566,58" fill="#f8fafc" />
          <polygon points="932,76 960,48 988,76 972,70 960,80 948,68" fill="#f8fafc" />
          {/* Ski Lift & Red Gondola */}
          <line x1="650" y1="112" x2="1080" y2="52" stroke="#1e293b" strokeWidth="1.5" />
          <line x1="840" y1="86" x2="840" y2="136" stroke="#475569" strokeWidth="2.5" />
          <rect x="920" y="68" width="18" height="12" rx="2" fill="#dc2626" />
          {/* Snowy Slope */}
          <path d="M 0 156 Q 380 138 1100 170 L 1100 220 L 0 220 Z" fill="#e2e8f0" />
          {/* Warm Ski Chalet */}
          <g transform="translate(260, 96)">
            <rect x="14" y="26" width="116" height="44" fill="#78350f" />
            <polygon points="0,26 72,0 144,26" fill="#0f172a" stroke="#f8fafc" strokeWidth="2" />
            <line x1="8" y1="46" x2="136" y2="46" stroke="#d97706" strokeWidth="2.5" />
            <rect x="28" y="30" width="26" height="14" fill="#fde047" />
            <rect x="66" y="30" width="40" height="14" fill="#fbbf24" />
            <rect x="46" y="50" width="24" height="20" fill="#fef08a" />
          </g>
        </svg>
      );
    }

    // 5: Northern Lights Forest Glass Pavilion (Widescreen 1100x220)
    return (
      <svg viewBox="0 0 1100 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full block select-none" aria-hidden="true">
        <defs>
          <linearGradient id={`sky-w5-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06121e" />
            <stop offset="60%" stopColor="#0f2f3f" />
            <stop offset="100%" stopColor="#134e4a" />
          </linearGradient>
          <linearGradient id={`aurora-w5-${dealId}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#2dd4bf" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <rect width="1100" height="220" fill={`url(#sky-w5-${dealId})`} />
        {/* Glowing Aurora */}
        <path d="M 40 62 Q 480 10 1060 54 L 1060 88 Q 480 42 40 92 Z" fill={`url(#aurora-w5-${dealId})`} />
        <circle cx="190" cy="34" r="1.5" fill="#a7f3d0" />
        <circle cx="485" cy="24" r="1.4" fill="#e0f2fe" />
        <circle cx="775" cy="30" r="1.5" fill="#5eead4" />
        <circle cx="945" cy="48" r="1.6" fill="#a7f3d0" />
        {/* Deep Green Forest Pines */}
        <g>
          <polygon points="75,168 102,74 129,168" fill="#064e3b" />
          <polygon points="116,168 140,92 164,168" fill="#047857" />
          <polygon points="240,168 264,86 288,168" fill="#064e3b" />
          <polygon points="820,168 848,68 876,168" fill="#064e3b" />
          <polygon points="864,168 890,88 916,168" fill="#059669" />
          <polygon points="960,168 986,78 1012,168" fill="#047857" />
        </g>
        <rect x="0" y="168" width="1100" height="52" fill="#062c24" />
        {/* Warm Glowing Glass Pavilion */}
        <g transform="translate(445, 98)">
          <rect x="0" y="14" width="188" height="5" fill="#e2e8f0" />
          <rect x="14" y="19" width="160" height="51" fill="#3b2314" />
          <rect x="24" y="25" width="42" height="40" fill="#fbbf24" opacity="0.85" />
          <rect x="74" y="25" width="42" height="40" fill="#fde68a" opacity="0.95" />
          <rect x="124" y="25" width="38" height="40" fill="#f59e0b" opacity="0.8" />
        </g>
        {/* Glowing Firepit */}
        <ellipse cx="715" cy="186" rx="18" ry="5" fill="#475569" />
        <circle cx="715" cy="182" r="5" fill="#f97316" />
        <circle cx="715" cy="182" r="2.5" fill="#fde047" />
      </svg>
    );
  }

  // 0: Alpine A-Frame & Twilight Crescent Lake
  if (variant === 0) {
    return (
      <svg
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sky-0-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#172542" />
            <stop offset="55%" stopColor="#2c446e" />
            <stop offset="100%" stopColor="#4f6d9a" />
          </linearGradient>
          <linearGradient id={`lake-0-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#0f294a" />
          </linearGradient>
          <linearGradient id={`glow-0-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-0-${dealId})`} />
        {/* Moon & Stars */}
        <circle cx="326" cy="48" r="24" fill="#fde68a" opacity="0.14" />
        <path d="M 320 38 A 14 14 0 1 0 336 54 A 11 11 0 1 1 320 38 Z" fill="#fef08a" />
        <circle cx="74" cy="36" r="1.5" fill="#e0f2fe" />
        <circle cx="152" cy="26" r="1.2" fill="#fde68a" />
        <circle cx="246" cy="44" r="1.6" fill="#bae6fd" />
        {/* Layered Mountains */}
        <polygon points="0,148 78,62 156,128 242,50 338,124 400,86 400,152 0,152" fill="#233859" />
        <polygon points="0,152 45,102 128,144 210,88 298,148 368,110 400,136 400,156 0,156" fill="#1b2d47" />
        {/* Lake */}
        <rect x="0" y="152" width="400" height="68" fill={`url(#lake-0-${dealId})`} />
        <line x1="40" y1="168" x2="145" y2="168" stroke="#93c5fd" strokeWidth="1.5" opacity={hasWater ? "0.7" : "0.45"} />
        <line x1="185" y1="178" x2="310" y2="178" stroke="#fde68a" strokeWidth="1.2" opacity="0.4" />
        {/* Warm Timber A-Frame */}
        <g transform="translate(120, 84)">
          <polygon points="44,0 88,68 0,68" fill="#5c3a21" stroke="#d97706" strokeWidth="1.2" />
          <polygon points="44,4 82,66 6,66" fill="#3b2314" />
          <rect x="72" y="34" width="38" height="34" fill="#4a2e1b" stroke="#92400e" strokeWidth="1" />
          <polygon points="44,14 58,36 30,36" fill={`url(#glow-0-${dealId})`} />
          <rect x="33" y="42" width="22" height="26" fill={`url(#glow-0-${dealId})`} opacity="0.9" />
          <rect x="82" y="42" width="18" height="14" fill="#fcd34d" />
          <rect x="58" y="4" width="6" height="14" fill="#78350f" />
        </g>
        {/* Lush Pine Trees */}
        <g>
          <polygon points="40,152 54,106 68,152" fill="#14532d" />
          <polygon points="62,152 74,118 86,152" fill="#166534" />
          <polygon points="316,152 332,102 348,152" fill="#14532d" />
          <polygon points="342,152 356,116 370,152" fill="#15803d" />
        </g>
      </svg>
    );
  }

  // 1: Sunset Coastal Stilt Villa & Turquoise Waves
  if (variant === 1) {
    return (
      <svg
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sky-1-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="55%" stopColor="#9d174d" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <linearGradient id={`water-1-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-1-${dealId})`} />
        {/* Warm Setting Sun */}
        <circle cx="290" cy="112" r="40" fill="#fde047" opacity="0.22" />
        <circle cx="290" cy="112" r="26" fill="#fb923c" />
        <circle cx="290" cy="112" r="18" fill="#fde047" />
        {/* Ocean */}
        <rect x="0" y="138" width="400" height="82" fill={`url(#water-1-${dealId})`} />
        <path d="M 20 156 Q 60 150 100 156 T 180 156 T 260 156 T 340 156" fill="none" stroke="#bae6fd" strokeWidth="1.6" opacity="0.65" />
        <path d="M 45 174 Q 90 168 135 174 T 225 174 T 315 174 T 390 174" fill="none" stroke="#7dd3fc" strokeWidth="1.4" opacity="0.45" />
        {/* Warm Golden Sand Dune */}
        <path d="M 0 165 Q 85 135 190 168 L 190 220 L 0 220 Z" fill="#d97706" />
        <path d="M 0 172 Q 85 144 190 174 L 190 220 L 0 220 Z" fill="#b45309" />
        {/* Bright Coastal Villa */}
        <g transform="translate(56, 86)">
          <rect x="14" y="48" width="4" height="20" fill="#78350f" />
          <rect x="52" y="48" width="4" height="20" fill="#78350f" />
          <rect x="92" y="48" width="4" height="20" fill="#78350f" />
          <rect x="8" y="18" width="96" height="30" fill="#f8fafc" />
          <polygon points="0,18 62,2 114,18" fill="#0284c7" />
          <rect x="18" y="24" width="32" height="18" fill="#fde047" />
          <rect x="58" y="24" width="36" height="18" fill="#fef08a" />
          <line x1="4" y1="48" x2="108" y2="48" stroke="#cbd5e1" strokeWidth="2" />
        </g>
        {/* Tropical Palm */}
        <g transform="translate(328, 74)" fill="none" strokeLinecap="round">
          <path d="M 10 92 Q 16 54 6 20" stroke="#78350f" strokeWidth="3.5" />
          <path d="M 6 20 Q -14 10 -24 22" stroke="#15803d" strokeWidth="3" />
          <path d="M 6 20 Q -8 2 -22 6" stroke="#16a34a" strokeWidth="3" />
          <path d="M 6 20 Q 18 2 32 10" stroke="#16a34a" strokeWidth="3" />
          <path d="M 6 20 Q 24 16 32 28" stroke="#15803d" strokeWidth="3" />
        </g>
        {turnkey && <circle cx="38" cy="38" r="5" fill="#a3e635" />}
      </svg>
    );
  }

  // 2: Mid-Century Desert Dusk & Emerald Pool
  if (variant === 2) {
    return (
      <svg
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sky-2-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#311042" />
            <stop offset="60%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-2-${dealId})`} />
        <circle cx="315" cy="64" r="24" fill="#fde047" opacity="0.25" />
        <circle cx="315" cy="64" r="14" fill="#fef08a" />
        {/* Terracotta Desert Mesas */}
        <path d="M 0 140 L 45 140 L 65 114 L 125 114 L 145 140 L 230 140 L 250 96 L 315 96 L 340 140 L 400 140 L 400 158 L 0 158 Z" fill="#9a3412" />
        {/* Desert Floor */}
        <rect x="0" y="158" width="400" height="62" fill="#78350f" />
        {/* Mid-Century Modern Home */}
        <g transform="translate(64, 96)">
          <rect x="0" y="14" width="168" height="6" fill="#fef3c7" />
          <rect x="16" y="20" width="94" height="42" fill="#e2e8f0" />
          <rect x="110" y="30" width="46" height="32" fill="#cbd5e1" />
          <rect x="26" y="28" width="42" height="26" fill="#fbbf24" />
          <rect x="76" y="28" width="24" height="26" fill="#fde68a" />
          <rect x="120" y="38" width="26" height="16" fill="#fbbf24" />
        </g>
        {/* Bright Turquoise Pool */}
        <polygon points="70,174 260,174 282,198 48,198" fill="#06b6d4" stroke="#cffafe" strokeWidth="1.5" />
        <line x1="90" y1="184" x2="210" y2="184" stroke="#a5f3fc" strokeWidth="1.5" opacity="0.7" />
        {/* Saguaro Cactus */}
        <g transform="translate(310, 118)" stroke="#166534" strokeWidth="4" fill="none" strokeLinecap="round">
          <line x1="12" y1="40" x2="12" y2="4" />
          <path d="M 12 24 L 4 24 L 4 14" />
          <path d="M 12 18 L 20 18 L 20 10" />
        </g>
      </svg>
    );
  }

  // 3: Golden Hour Lakeside Boathouse & Dock
  if (variant === 3) {
    return (
      <svg
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sky-3-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="55%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`lake-3-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-3-${dealId})`} />
        <circle cx="95" cy="48" r="16" fill="#fef08a" opacity="0.9" />
        <circle cx="95" cy="48" r="28" fill="#fde047" opacity="0.18" />
        {/* Emerald Forest Ridge */}
        <path d="M 0 132 L 35 112 L 68 128 L 112 102 L 160 130 L 210 108 L 270 132 L 335 104 L 400 128 L 400 144 L 0 144 Z" fill="#14532d" />
        <rect x="0" y="144" width="400" height="76" fill={`url(#lake-3-${dealId})`} />
        {/* Boathouse Lodge */}
        <g transform="translate(210, 82)">
          <rect x="8" y="24" width="112" height="38" fill="#7c2d12" />
          <polygon points="0,24 64,0 128,24" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" />
          <rect x="22" y="32" width="26" height="22" fill="#fde047" />
          <rect x="60" y="30" width="44" height="32" fill="#431407" />
          <rect x="68" y="38" width="28" height="14" fill="#fbbf24" />
        </g>
        {/* Wooden Pier */}
        <g stroke="#b45309" strokeWidth="2.5">
          <line x1="48" y1="164" x2="220" y2="164" stroke="#d97706" strokeWidth="4" />
          <line x1="70" y1="164" x2="70" y2="192" />
          <line x1="120" y1="164" x2="120" y2="192" />
          <line x1="170" y1="164" x2="170" y2="192" />
          <line x1="210" y1="164" x2="210" y2="192" />
        </g>
        {/* Painted Rowboat */}
        <path d="M 74 176 L 126 176 L 116 186 L 84 186 Z" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />
        <line x1="160" y1="196" x2="310" y2="196" stroke="#bae6fd" strokeWidth="1.4" opacity="0.5" />
      </svg>
    );
  }

  // 4: Crisp Bluebird Ski Chalet & Snow Peaks
  if (variant === 4) {
    return (
      <svg
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sky-4-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#bae6fd" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-4-${dealId})`} />
        {/* Alpine Peaks */}
        <polygon points="0,175 95,48 190,152 285,36 400,148 400,190 0,190" fill="#334155" />
        {/* Snow Caps */}
        <polygon points="72,78 95,48 118,78 102,72 95,82 86,70" fill="#f8fafc" />
        <polygon points="260,68 285,36 312,68 296,62 285,74 274,60" fill="#f8fafc" />
        {/* Ski Lift & Red Gondola */}
        <line x1="150" y1="110" x2="390" y2="54" stroke="#1e293b" strokeWidth="1.4" />
        <line x1="255" y1="85" x2="255" y2="132" stroke="#475569" strokeWidth="2.5" />
        <rect x="318" y="68" width="16" height="12" rx="2" fill="#dc2626" />
        {/* Snowy Slope */}
        <path d="M 0 156 Q 160 140 400 170 L 400 220 L 0 220 Z" fill="#e2e8f0" />
        {/* Warm Ski Chalet */}
        <g transform="translate(76, 98)">
          <rect x="14" y="26" width="110" height="44" fill="#78350f" />
          <polygon points="0,26 69,0 138,26" fill="#0f172a" stroke="#f8fafc" strokeWidth="2" />
          <line x1="8" y1="46" x2="130" y2="46" stroke="#d97706" strokeWidth="2.5" />
          <rect x="28" y="30" width="24" height="14" fill="#fde047" />
          <rect x="64" y="30" width="38" height="14" fill="#fbbf24" />
          <rect x="44" y="50" width="22" height="20" fill="#fef08a" />
        </g>
      </svg>
    );
  }

  // 5: Northern Lights Forest Glass Pavilion
  return (
    <svg
      viewBox="0 0 400 220"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full block select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-5-${dealId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06121e" />
          <stop offset="60%" stopColor="#0f2f3f" />
          <stop offset="100%" stopColor="#134e4a" />
        </linearGradient>
        <linearGradient id={`aurora-5-${dealId}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#2dd4bf" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill={`url(#sky-5-${dealId})`} />
      {/* Glowing Aurora */}
      <path d="M 10 62 Q 160 12 380 54 L 380 86 Q 160 44 10 90 Z" fill={`url(#aurora-5-${dealId})`} />
      <circle cx="110" cy="34" r="1.5" fill="#a7f3d0" />
      <circle cx="275" cy="28" r="1.3" fill="#e0f2fe" />
      <circle cx="342" cy="52" r="1.6" fill="#5eead4" />
      {/* Deep Green Forest Pines */}
      <g>
        <polygon points="24,168 48,76 72,168" fill="#064e3b" />
        <polygon points="56,168 78,94 100,168" fill="#047857" />
        <polygon points="296,168 322,68 348,168" fill="#064e3b" />
        <polygon points="332,168 356,88 380,168" fill="#059669" />
      </g>
      <rect x="0" y="168" width="400" height="52" fill="#062c24" />
      {/* Warm Glowing Glass Pavilion */}
      <g transform="translate(116, 98)">
        <rect x="0" y="14" width="168" height="5" fill="#e2e8f0" />
        <rect x="12" y="19" width="144" height="51" fill="#3b2314" />
        <rect x="22" y="25" width="38" height="40" fill="#fbbf24" opacity="0.85" />
        <rect x="68" y="25" width="38" height="40" fill="#fde68a" opacity="0.95" />
        <rect x="114" y="25" width="32" height="40" fill="#f59e0b" opacity="0.8" />
      </g>
      {/* Glowing Firepit */}
      <ellipse cx="300" cy="186" rx="18" ry="5" fill="#475569" />
      <circle cx="300" cy="182" r="5" fill="#f97316" />
      <circle cx="300" cy="182" r="2.5" fill="#fde047" />
    </svg>
  );
}
