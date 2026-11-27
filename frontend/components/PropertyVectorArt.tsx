"use client";

import React from "react";

interface PropertyVectorArtProps {
  setting: string;
  dealId: string;
  index?: number;
  highlights?: string[];
  turnkey?: boolean;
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
}: PropertyVectorArtProps) {
  const variant = getVariantIndex(dealId, index);
  const hasWater = highlights.some((h) =>
    /lake|water|dock|ocean|beach|pool|river/i.test(h)
  );

  // 0: Alpine A-Frame & Crescent Moon Lake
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
            <stop offset="0%" stopColor="#111a26" />
            <stop offset="100%" stopColor="#1e3247" />
          </linearGradient>
          <linearGradient id={`lake-0-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f3750" />
            <stop offset="100%" stopColor="#131e2b" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-0-${dealId})`} />
        <path d="M 320 42 A 14 14 0 1 0 336 58 A 11 11 0 1 1 320 42 Z" fill="#66c0f4" opacity="0.75" />
        <circle cx="84" cy="40" r="1.2" fill="#8f98a0" />
        <circle cx="152" cy="28" r="1" fill="#8f98a0" />
        <circle cx="246" cy="46" r="1.4" fill="#66c0f4" opacity="0.65" />
        <polygon points="0,145 78,66 156,128 242,54 338,124 400,88 400,152 0,152" fill="#162231" stroke="#2a475e" strokeWidth="1.2" />
        <polygon points="0,152 45,104 128,144 210,92 298,148 368,112 400,136 400,156 0,156" fill="#1f3145" stroke="#3d6382" strokeWidth="1" />
        <rect x="0" y="152" width="400" height="68" fill={`url(#lake-0-${dealId})`} />
        <line x1="0" y1="152" x2="400" y2="152" stroke="#3d6382" strokeWidth="1" />
        <line x1="40" y1="168" x2="145" y2="168" stroke="#66c0f4" strokeWidth="1.2" opacity={hasWater ? "0.55" : "0.3"} />
        <line x1="185" y1="178" x2="310" y2="178" stroke="#66c0f4" strokeWidth="1" opacity="0.4" />
        <g transform="translate(120, 86)">
          <polygon points="44,0 88,66 0,66" fill="#171a21" stroke="#c7d5e0" strokeWidth="1.5" />
          <rect x="72" y="34" width="38" height="32" fill="#16202d" stroke="#8f98a0" strokeWidth="1.2" />
          <polygon points="44,14 58,36 30,36" fill="#66c0f4" opacity="0.34" stroke="#66c0f4" strokeWidth="1" />
          <rect x="33" y="42" width="22" height="24" fill="#66c0f4" opacity="0.24" stroke="#c7d5e0" strokeWidth="1" />
          <rect x="82" y="42" width="18" height="14" fill="#66c0f4" opacity="0.22" stroke="#8f98a0" strokeWidth="1" />
          <line x1="60" y1="14" x2="60" y2="4" stroke="#8f98a0" strokeWidth="2.5" />
        </g>
        <g fill="#121a24" stroke="#3d6382" strokeWidth="1">
          <polygon points="44,152 56,112 68,152" />
          <polygon points="64,152 74,122 84,152" />
          <polygon points="318,152 332,108 346,152" />
          <polygon points="342,152 354,120 366,152" />
        </g>
      </svg>
    );
  }

  // 1: Coastal Stilt Villa & Palm Horizon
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
            <stop offset="0%" stopColor="#121c28" />
            <stop offset="100%" stopColor="#1f354d" />
          </linearGradient>
          <linearGradient id={`water-1-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#23415c" />
            <stop offset="100%" stopColor="#142130" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-1-${dealId})`} />
        <circle cx="290" cy="78" r="34" fill="none" stroke="#66c0f4" strokeWidth="1.2" opacity="0.45" />
        <circle cx="290" cy="78" r="22" fill="#66c0f4" opacity="0.14" />
        <line x1="0" y1="138" x2="400" y2="138" stroke="#2a475e" strokeWidth="1" />
        <rect x="0" y="138" width="400" height="82" fill={`url(#water-1-${dealId})`} />
        <path d="M 20 156 Q 60 150 100 156 T 180 156 T 260 156 T 340 156" fill="none" stroke="#66c0f4" strokeWidth="1.2" opacity="0.45" />
        <path d="M 45 174 Q 90 168 135 174 T 225 174 T 315 174 T 390 174" fill="none" stroke="#3d6382" strokeWidth="1.2" />
        <path d="M 0 165 Q 85 135 190 168 L 190 220 L 0 220 Z" fill="#16202d" stroke="#2a475e" strokeWidth="1" />
        <g transform="translate(56, 86)">
          <line x1="16" y1="48" x2="16" y2="66" stroke="#3d6382" strokeWidth="2" />
          <line x1="54" y1="48" x2="54" y2="66" stroke="#3d6382" strokeWidth="2" />
          <line x1="94" y1="48" x2="94" y2="66" stroke="#3d6382" strokeWidth="2" />
          <rect x="8" y="18" width="96" height="30" fill="#171a21" stroke="#c7d5e0" strokeWidth="1.4" />
          <polygon points="0,18 62,2 114,18" fill="#223648" stroke="#c7d5e0" strokeWidth="1.4" />
          <rect x="18" y="24" width="32" height="18" fill="#66c0f4" opacity="0.24" stroke="#66c0f4" strokeWidth="1" />
          <rect x="58" y="24" width="36" height="18" fill="#66c0f4" opacity="0.34" stroke="#c7d5e0" strokeWidth="1" />
          <line x1="4" y1="48" x2="108" y2="48" stroke="#8f98a0" strokeWidth="1.2" />
        </g>
        <g transform="translate(328, 74)" stroke="#66c0f4" strokeWidth="1.3" opacity="0.65" fill="none">
          <path d="M 10 92 Q 16 54 6 20" strokeWidth="1.8" />
          <path d="M 6 20 Q -14 10 -24 22" />
          <path d="M 6 20 Q -8 2 -22 6" />
          <path d="M 6 20 Q 18 2 32 10" />
          <path d="M 6 20 Q 24 16 32 28" />
        </g>
        {turnkey && <circle cx="38" cy="38" r="4" fill="#a4d007" opacity="0.8" />}
      </svg>
    );
  }

  // 2: Mid-Century Desert Residence & Courtyard Pool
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
            <stop offset="0%" stopColor="#121c28" />
            <stop offset="100%" stopColor="#1e3247" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-2-${dealId})`} />
        <line x1="0" y1="158" x2="400" y2="158" stroke="#2a475e" strokeWidth="1" />
        <line x1="280" y1="24" x2="280" y2="158" stroke="#223648" strokeWidth="1" strokeDasharray="3 3" />
        <path d="M 0 140 L 45 140 L 65 114 L 125 114 L 145 140 L 230 140 L 250 96 L 315 96 L 340 140 L 400 140 L 400 158 L 0 158 Z" fill="#16202d" stroke="#2a475e" strokeWidth="1" />
        <circle cx="315" cy="58" r="24" fill="none" stroke="#66c0f4" strokeWidth="1.2" opacity="0.45" />
        <circle cx="315" cy="58" r="12" fill="#66c0f4" opacity="0.16" />
        <g transform="translate(64, 96)">
          <rect x="0" y="14" width="168" height="6" fill="#c7d5e0" opacity="0.95" />
          <rect x="16" y="20" width="94" height="42" fill="#171a21" stroke="#8f98a0" strokeWidth="1.3" />
          <rect x="110" y="30" width="46" height="32" fill="#1b2838" stroke="#8f98a0" strokeWidth="1.3" />
          <rect x="26" y="28" width="42" height="26" fill="#66c0f4" opacity="0.28" stroke="#66c0f4" strokeWidth="1" />
          <rect x="76" y="28" width="24" height="26" fill="#66c0f4" opacity="0.18" stroke="#8f98a0" strokeWidth="1" />
          <rect x="120" y="38" width="26" height="16" fill="#66c0f4" opacity="0.24" stroke="#8f98a0" strokeWidth="1" />
        </g>
        <polygon points="70,174 260,174 282,198 48,198" fill="#223648" stroke="#66c0f4" strokeWidth="1.1" opacity="0.85" />
        <line x1="90" y1="184" x2="210" y2="184" stroke="#66c0f4" strokeWidth="1" opacity="0.55" />
        <g transform="translate(310, 118)" stroke="#66c0f4" strokeWidth="1.5" opacity="0.6" fill="none" strokeLinecap="round">
          <line x1="12" y1="40" x2="12" y2="4" />
          <path d="M 12 24 L 4 24 L 4 14" />
          <path d="M 12 18 L 20 18 L 20 10" />
        </g>
      </svg>
    );
  }

  // 3: Lakeside Boathouse & Wooden Dock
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
            <stop offset="0%" stopColor="#101822" />
            <stop offset="100%" stopColor="#1b3044" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-3-${dealId})`} />
        <circle cx="95" cy="48" r="18" fill="none" stroke="#66c0f4" strokeWidth="1" opacity="0.35" />
        <circle cx="95" cy="48" r="8" fill="#66c0f4" opacity="0.18" />
        <circle cx="290" cy="36" r="1.2" fill="#c7d5e0" />
        <circle cx="330" cy="54" r="1" fill="#66c0f4" />
        {/* Far Forest Ridge */}
        <path d="M 0 132 L 35 112 L 68 128 L 112 102 L 160 130 L 210 108 L 270 132 L 335 104 L 400 128 L 400 144 L 0 144 Z" fill="#162231" stroke="#2a475e" strokeWidth="1" />
        {/* Calm Lake */}
        <rect x="0" y="144" width="400" height="76" fill="#152333" />
        <line x1="0" y1="144" x2="400" y2="144" stroke="#3d6382" strokeWidth="1" />
        {/* Boathouse Lodge */}
        <g transform="translate(210, 82)">
          <rect x="8" y="24" width="112" height="38" fill="#171a21" stroke="#c7d5e0" strokeWidth="1.4" />
          <polygon points="0,24 64,0 128,24" fill="#223648" stroke="#c7d5e0" strokeWidth="1.4" />
          <rect x="22" y="32" width="26" height="22" fill="#66c0f4" opacity="0.26" stroke="#66c0f4" strokeWidth="1" />
          <rect x="60" y="30" width="44" height="32" fill="#111923" stroke="#8f98a0" strokeWidth="1.2" />
          <rect x="68" y="38" width="28" height="14" fill="#66c0f4" opacity="0.3" stroke="#c7d5e0" strokeWidth="1" />
        </g>
        {/* Wooden Pier / Dock */}
        <g stroke="#8f98a0" strokeWidth="1.4">
          <line x1="48" y1="164" x2="220" y2="164" stroke="#c7d5e0" strokeWidth="2" />
          <line x1="70" y1="164" x2="70" y2="192" />
          <line x1="120" y1="164" x2="120" y2="192" />
          <line x1="170" y1="164" x2="170" y2="192" />
          <line x1="210" y1="164" x2="210" y2="192" />
        </g>
        {/* Moored Rowboat */}
        <path d="M 74 176 L 126 176 L 116 186 L 84 186 Z" fill="#171a21" stroke="#66c0f4" strokeWidth="1.2" />
        <line x1="160" y1="196" x2="310" y2="196" stroke="#66c0f4" strokeWidth="1" opacity="0.35" />
      </svg>
    );
  }

  // 4: Ski Chalet & Alpine Lift Peaks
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
            <stop offset="0%" stopColor="#111822" />
            <stop offset="100%" stopColor="#1c2f44" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#sky-4-${dealId})`} />
        {/* Sharp Alpine Peaks */}
        <polygon points="0,175 95,48 190,152 285,36 400,148 400,190 0,190" fill="#162231" stroke="#3d6382" strokeWidth="1.2" />
        {/* Snow Cap Lines */}
        <polyline points="72,78 95,48 118,78 102,72 95,82 86,70" fill="none" stroke="#c7d5e0" strokeWidth="1.2" opacity="0.6" />
        <polyline points="260,68 285,36 312,68 296,62 285,74 274,60" fill="none" stroke="#c7d5e0" strokeWidth="1.2" opacity="0.6" />
        {/* Ski Lift Cable & Gondola */}
        <line x1="150" y1="110" x2="390" y2="54" stroke="#66c0f4" strokeWidth="1" opacity="0.45" />
        <line x1="255" y1="85" x2="255" y2="132" stroke="#3d6382" strokeWidth="1.6" />
        <rect x="318" y="68" width="14" height="12" rx="1" fill="#171a21" stroke="#66c0f4" strokeWidth="1" />
        {/* Foreground Snow Slope */}
        <path d="M 0 156 Q 160 140 400 170 L 400 220 L 0 220 Z" fill="#1a2a3c" stroke="#2a475e" strokeWidth="1" />
        {/* Timber Ski Chalet */}
        <g transform="translate(76, 98)">
          <rect x="14" y="26" width="110" height="44" fill="#171a21" stroke="#c7d5e0" strokeWidth="1.4" />
          <polygon points="0,26 69,0 138,26" fill="#223648" stroke="#c7d5e0" strokeWidth="1.4" />
          {/* Wraparound Balcony */}
          <line x1="8" y1="46" x2="130" y2="46" stroke="#66c0f4" strokeWidth="1.3" />
          <rect x="28" y="30" width="24" height="14" fill="#66c0f4" opacity="0.32" stroke="#66c0f4" strokeWidth="1" />
          <rect x="64" y="30" width="38" height="14" fill="#66c0f4" opacity="0.24" stroke="#c7d5e0" strokeWidth="1" />
          <rect x="44" y="50" width="22" height="20" fill="#66c0f4" opacity="0.22" stroke="#8f98a0" strokeWidth="1" />
        </g>
      </svg>
    );
  }

  // 5: Secluded Forest Glass Pavilion
  return (
    <svg
      viewBox="0 0 400 220"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full block select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-5-${dealId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f1720" />
          <stop offset="100%" stopColor="#1b2d3e" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill={`url(#sky-5-${dealId})`} />
      {/* Subtle Aurora / Starlight Arc */}
      <path d="M 40 52 Q 160 18 320 48" fill="none" stroke="#66c0f4" strokeWidth="1.2" opacity="0.3" />
      <circle cx="110" cy="34" r="1.4" fill="#66c0f4" opacity="0.7" />
      <circle cx="275" cy="28" r="1.2" fill="#c7d5e0" opacity="0.6" />
      <circle cx="342" cy="52" r="1.5" fill="#66c0f4" opacity="0.5" />
      {/* Layered Forest Pines */}
      <g fill="#141e2b" stroke="#2a475e" strokeWidth="1">
        <polygon points="24,168 48,76 72,168" />
        <polygon points="56,168 78,94 100,168" />
        <polygon points="296,168 322,68 348,168" />
        <polygon points="332,168 356,88 380,168" />
      </g>
      {/* Forest Ground */}
      <rect x="0" y="168" width="400" height="52" fill="#121c27" />
      <line x1="0" y1="168" x2="400" y2="168" stroke="#3d6382" strokeWidth="1" />
      {/* Modern Glass-and-Timber Pavilion */}
      <g transform="translate(116, 98)">
        <rect x="0" y="14" width="168" height="5" fill="#c7d5e0" />
        <rect x="12" y="19" width="144" height="51" fill="#171a21" stroke="#8f98a0" strokeWidth="1.3" />
        {/* Floor-to-ceiling glass bays */}
        <rect x="22" y="25" width="38" height="40" fill="#66c0f4" opacity="0.24" stroke="#66c0f4" strokeWidth="1" />
        <rect x="68" y="25" width="38" height="40" fill="#66c0f4" opacity="0.34" stroke="#c7d5e0" strokeWidth="1" />
        <rect x="114" y="25" width="32" height="40" fill="#66c0f4" opacity="0.2" stroke="#8f98a0" strokeWidth="1" />
      </g>
      {/* Firepit Glow Ring */}
      <ellipse cx="300" cy="186" rx="18" ry="5" fill="#223648" stroke="#66c0f4" strokeWidth="1" opacity="0.75" />
      <circle cx="300" cy="184" r="3" fill="#e5c07b" opacity="0.8" />
    </svg>
  );
}
