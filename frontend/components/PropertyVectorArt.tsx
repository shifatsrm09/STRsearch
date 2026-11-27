"use client";

import React from "react";

interface PropertyVectorArtProps {
  setting: string;
  dealId: string;
  highlights?: string[];
  turnkey?: boolean;
}

export function PropertyVectorArt({
  setting,
  dealId,
  highlights = [],
  turnkey = false,
}: PropertyVectorArtProps) {
  const normalized = setting.toLowerCase();
  const hasWater = highlights.some((h) =>
    /lake|water|dock|ocean|beach|pool|river/i.test(h)
  );

  if (normalized.includes("beach") || normalized.includes("coastal")) {
    return (
      <svg
        viewBox="0 0 400 220"
        className="w-full h-full object-cover select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sky-coastal-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#141415" />
            <stop offset="100%" stopColor="#222226" />
          </linearGradient>
          <linearGradient id={`water-coastal-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#252529" />
            <stop offset="100%" stopColor="#18181b" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect width="400" height="220" fill={`url(#sky-coastal-${dealId})`} />

        {/* Architectural Sun / Horizon Arc */}
        <circle cx="290" cy="78" r="34" fill="none" stroke="#d2cec5" strokeWidth="1.2" opacity="0.45" />
        <circle cx="290" cy="78" r="22" fill="#d2cec5" opacity="0.12" />

        {/* Distant Coastal Horizon */}
        <line x1="0" y1="138" x2="400" y2="138" stroke="#343437" strokeWidth="1" />

        {/* Ocean Water & Wave Lines */}
        <rect x="0" y="138" width="400" height="82" fill={`url(#water-coastal-${dealId})`} />
        <path
          d="M 20 156 Q 60 150 100 156 T 180 156 T 260 156 T 340 156"
          fill="none"
          stroke="#55555a"
          strokeWidth="1.2"
        />
        <path
          d="M 45 174 Q 90 168 135 174 T 225 174 T 315 174 T 390 174"
          fill="none"
          stroke="#343437"
          strokeWidth="1.2"
        />
        <path
          d="M 10 194 Q 55 188 100 194 T 190 194 T 280 194"
          fill="none"
          stroke="#343437"
          strokeWidth="1"
        />

        {/* Shoreline Dune */}
        <path d="M 0 165 Q 85 135 190 168 L 190 220 L 0 220 Z" fill="#1c1c1e" stroke="#343437" strokeWidth="1" />

        {/* Modern Coastal Villa */}
        <g transform="translate(56, 86)">
          {/* Stilts */}
          <line x1="16" y1="48" x2="16" y2="66" stroke="#55555a" strokeWidth="2" />
          <line x1="54" y1="48" x2="54" y2="66" stroke="#55555a" strokeWidth="2" />
          <line x1="94" y1="48" x2="94" y2="66" stroke="#55555a" strokeWidth="2" />
          {/* Main Structure */}
          <rect x="8" y="18" width="96" height="30" fill="#141415" stroke="#eeede9" strokeWidth="1.4" />
          {/* Slanted Roof */}
          <polygon points="0,18 62,2 114,18" fill="#252527" stroke="#eeede9" strokeWidth="1.4" />
          {/* Panoramic Glass Windows */}
          <rect x="18" y="24" width="32" height="18" fill="#d2cec5" opacity="0.22" stroke="#b5b5ba" strokeWidth="1" />
          <rect x="58" y="24" width="36" height="18" fill="#d2cec5" opacity="0.32" stroke="#eeede9" strokeWidth="1" />
          {/* Deck Rail */}
          <line x1="4" y1="48" x2="108" y2="48" stroke="#b5b5ba" strokeWidth="1.2" />
        </g>

        {/* Minimalist Palm Silhouette */}
        <g transform="translate(328, 74)" stroke="#939399" strokeWidth="1.3" fill="none">
          <path d="M 10 92 Q 16 54 6 20" strokeWidth="1.8" />
          <path d="M 6 20 Q -14 10 -24 22" />
          <path d="M 6 20 Q -8 2 -22 6" />
          <path d="M 6 20 Q 18 2 32 10" />
          <path d="M 6 20 Q 24 16 32 28" />
          <path d="M 6 20 Q 10 34 22 40" />
        </g>

        {/* Turnkey / Pool Subtle Geometry */}
        {turnkey && (
          <circle cx="38" cy="38" r="4" fill="#eeede9" opacity="0.6" />
        )}
      </svg>
    );
  }

  if (normalized.includes("urban") || normalized.includes("hybrid")) {
    return (
      <svg
        viewBox="0 0 400 220"
        className="w-full h-full object-cover select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sky-urban-${dealId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#141415" />
            <stop offset="100%" stopColor="#202024" />
          </linearGradient>
        </defs>

        <rect width="400" height="220" fill={`url(#sky-urban-${dealId})`} />

        {/* Architectural Grid Lines */}
        <line x1="0" y1="158" x2="400" y2="158" stroke="#343437" strokeWidth="1" />
        <line x1="280" y1="24" x2="280" y2="158" stroke="#252527" strokeWidth="1" strokeDasharray="3 3" />

        {/* Distant Desert Mesas / Skyline */}
        <path
          d="M 0 140 L 45 140 L 65 114 L 125 114 L 145 140 L 230 140 L 250 96 L 315 96 L 340 140 L 400 140 L 400 158 L 0 158 Z"
          fill="#1b1b1e"
          stroke="#343437"
          strokeWidth="1"
        />

        {/* Sun / Geometric Halo */}
        <circle cx="315" cy="58" r="24" fill="none" stroke="#d2cec5" strokeWidth="1.2" opacity="0.4" />
        <circle cx="315" cy="58" r="12" fill="#d2cec5" opacity="0.14" />

        {/* Mid-Century Modern Residence */}
        <g transform="translate(64, 96)">
          {/* Flat Cantilever Roof */}
          <rect x="0" y="14" width="168" height="6" fill="#eeede9" opacity="0.9" />
          {/* Upper Volume */}
          <rect x="16" y="20" width="94" height="42" fill="#141415" stroke="#b5b5ba" strokeWidth="1.3" />
          {/* Lower Wing */}
          <rect x="110" y="30" width="46" height="32" fill="#1c1c1e" stroke="#b5b5ba" strokeWidth="1.3" />
          {/* Warm Lit Windows */}
          <rect x="26" y="28" width="42" height="26" fill="#d2cec5" opacity="0.28" stroke="#eeede9" strokeWidth="1" />
          <rect x="76" y="28" width="24" height="26" fill="#d2cec5" opacity="0.18" stroke="#b5b5ba" strokeWidth="1" />
          <rect x="120" y="38" width="26" height="16" fill="#d2cec5" opacity="0.24" stroke="#b5b5ba" strokeWidth="1" />
        </g>

        {/* Courtyard Pool Reflection */}
        <polygon
          points="70,174 260,174 282,198 48,198"
          fill="#252527"
          stroke="#55555a"
          strokeWidth="1.2"
        />
        <line x1="90" y1="184" x2="210" y2="184" stroke="#939399" strokeWidth="1" opacity="0.5" />
        <line x1="120" y1="191" x2="240" y2="191" stroke="#55555a" strokeWidth="1" opacity="0.6" />

        {/* Architectural Cactus / Courtyard Accent */}
        <g transform="translate(310, 118)" stroke="#939399" strokeWidth="1.5" fill="none" strokeLinecap="round">
          <line x1="12" y1="40" x2="12" y2="4" />
          <path d="M 12 24 L 4 24 L 4 14" />
          <path d="M 12 18 L 20 18 L 20 10" />
        </g>
      </svg>
    );
  }

  // Default: lake_mountain
  return (
    <svg
      viewBox="0 0 400 220"
      className="w-full h-full object-cover select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-mtn-${dealId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#121213" />
          <stop offset="100%" stopColor="#1e1e22" />
        </linearGradient>
        <linearGradient id={`lake-mtn-${dealId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#202024" />
          <stop offset="100%" stopColor="#141415" />
        </linearGradient>
      </defs>

      {/* Night / Dusk Sky */}
      <rect width="400" height="220" fill={`url(#sky-mtn-${dealId})`} />

      {/* Crescent Moon & Stars */}
      <path
        d="M 320 42 A 14 14 0 1 0 336 58 A 11 11 0 1 1 320 42 Z"
        fill="#d2cec5"
        opacity="0.7"
      />
      <circle cx="84" cy="40" r="1.2" fill="#939399" />
      <circle cx="152" cy="28" r="1" fill="#939399" />
      <circle cx="246" cy="46" r="1.4" fill="#d2cec5" opacity="0.6" />

      {/* Back Mountain Range */}
      <polygon
        points="0,145 78,66 156,128 242,54 338,124 400,88 400,152 0,152"
        fill="#19191c"
        stroke="#343437"
        strokeWidth="1.2"
      />

      {/* Mid Mountain Ridge */}
      <polygon
        points="0,152 45,104 128,144 210,92 298,148 368,112 400,136 400,156 0,156"
        fill="#222226"
        stroke="#55555a"
        strokeWidth="1"
      />

      {/* Lake Water */}
      <rect x="0" y="152" width="400" height="68" fill={`url(#lake-mtn-${dealId})`} />
      <line x1="0" y1="152" x2="400" y2="152" stroke="#55555a" strokeWidth="1" />

      {/* Water Ripples */}
      {hasWater ? (
        <>
          <line x1="40" y1="168" x2="145" y2="168" stroke="#b5b5ba" strokeWidth="1.1" opacity="0.45" />
          <line x1="185" y1="178" x2="310" y2="178" stroke="#939399" strokeWidth="1" opacity="0.4" />
          <line x1="80" y1="192" x2="220" y2="192" stroke="#55555a" strokeWidth="1" />
        </>
      ) : (
        <>
          <line x1="70" y1="172" x2="160" y2="172" stroke="#55555a" strokeWidth="1" opacity="0.6" />
          <line x1="210" y1="186" x2="295" y2="186" stroke="#343437" strokeWidth="1" />
        </>
      )}

      {/* Timber A-Frame Cabin */}
      <g transform="translate(120, 86)">
        {/* A-Frame Body */}
        <polygon
          points="44,0 88,66 0,66"
          fill="#141415"
          stroke="#eeede9"
          strokeWidth="1.5"
        />
        {/* Side Wing */}
        <rect x="72" y="34" width="38" height="32" fill="#1c1c1e" stroke="#b5b5ba" strokeWidth="1.2" />
        {/* Warm Triangle Loft Window */}
        <polygon points="44,14 58,36 30,36" fill="#d2cec5" opacity="0.34" stroke="#eeede9" strokeWidth="1" />
        {/* Lower Glass Door */}
        <rect x="33" y="42" width="22" height="24" fill="#d2cec5" opacity="0.24" stroke="#eeede9" strokeWidth="1" />
        {/* Wing Window */}
        <rect x="82" y="42" width="18" height="14" fill="#d2cec5" opacity="0.22" stroke="#b5b5ba" strokeWidth="1" />
        {/* Chimney */}
        <line x1="60" y1="14" x2="60" y2="4" stroke="#b5b5ba" strokeWidth="2.5" />
      </g>

      {/* Pine Tree Silhouettes */}
      <g fill="#141415" stroke="#55555a" strokeWidth="1">
        <polygon points="44,152 56,112 68,152" />
        <polygon points="64,152 74,122 84,152" />
        <polygon points="318,152 332,108 346,152" />
        <polygon points="342,152 354,120 366,152" />
      </g>
    </svg>
  );
}
