import React, { useState } from 'react';
import { QualityTier } from '../types';

interface CakeVisualProps {
  imageUrl: string;
  name: string;
  tier: QualityTier;
  className?: string;
}

interface CakePalette {
  bg: string;
  sponge: string;
  frosting: string;
  drip: string;
  accent: string;
  tiers: 1 | 2 | 3;
  isCupcake?: boolean;
}

const PALETTES: Record<string, CakePalette> = {
  'svg:birthday-confetti': {
    bg: 'from-[#FFF3E0] via-[#FCE4EC] to-[#F3E5F5]',
    sponge: '#F7D7A8',
    frosting: '#FFF9F4',
    drip: '#E91E63',
    accent: '#FFD54F',
    tiers: 2,
  },
  'svg:chocolate-mocha': {
    bg: 'from-[#EFEBE9] via-[#FBE9E7] to-[#FFF8F0]',
    sponge: '#4E342E',
    frosting: '#6D4C41',
    drip: '#3E2723',
    accent: '#FFD54F',
    tiers: 2,
  },
  'svg:fruit-pineapple': {
    bg: 'from-[#FFFDE7] via-[#FFF8E1] to-[#E0FBF4]',
    sponge: '#FFE082',
    frosting: '#FFFDF5',
    drip: '#FFD54F',
    accent: '#64FFDA',
    tiers: 1,
  },
  'svg:anniversary-redvelvet': {
    bg: 'from-[#FCE4EC] via-[#FFF8F0] to-[#F3E5F5]',
    sponge: '#B71C1C',
    frosting: '#FFF8F2',
    drip: '#E91E63',
    accent: '#B388FF',
    tiers: 2,
  },
  'svg:cupcakes-sunny': {
    bg: 'from-[#FFFDE7] via-[#FCE4EC] to-[#FFF8F0]',
    sponge: '#F5C77E',
    frosting: '#FFD54F',
    drip: '#E91E63',
    accent: '#64FFDA',
    tiers: 1,
    isCupcake: true,
  },
  'svg:vegan-banana': {
    bg: 'from-[#E8F5E9] via-[#FFF8F0] to-[#E0FBF4]',
    sponge: '#D7A86E',
    frosting: '#F4EFE6',
    drip: '#8D6E63',
    accent: '#64FFDA',
    tiers: 1,
  },
  'svg:birthday-caramel': {
    bg: 'from-[#FFF3E0] via-[#FFF8E1] to-[#FCE4EC]',
    sponge: '#D99B52',
    frosting: '#F5DEC4',
    drip: '#C67D30',
    accent: '#FFD54F',
    tiers: 2,
  },
  'svg:chocolate-raspberry': {
    bg: 'from-[#FCE4EC] via-[#F3E5F5] to-[#EFEBE9]',
    sponge: '#3E2723',
    frosting: '#5D4037',
    drip: '#E91E63',
    accent: '#FFD54F',
    tiers: 2,
  },
  'svg:fruit-mango': {
    bg: 'from-[#FFF8E1] via-[#FFE0B2] to-[#FFF8F0]',
    sponge: '#FFCA28',
    frosting: '#FFFDF7',
    drip: '#FFA000',
    accent: '#E91E63',
    tiers: 2,
  },
  'svg:anniversary-lavender': {
    bg: 'from-[#F3E5F5] via-[#EDE7F6] to-[#FFF8F0]',
    sponge: '#E8D5FF',
    frosting: '#FAF5FF',
    drip: '#B388FF',
    accent: '#FFD54F',
    tiers: 2,
  },
  'svg:custom-safari': {
    bg: 'from-[#E0FBF4] via-[#FFF8E1] to-[#EFEBE9]',
    sponge: '#E6B87D',
    frosting: '#F7E7CE',
    drip: '#64FFDA',
    accent: '#FFD54F',
    tiers: 2,
  },
  'svg:vegan-matcha': {
    bg: 'from-[#E0FBF4] via-[#E8F5E9] to-[#FFF8F0]',
    sponge: '#81C784',
    frosting: '#E8F5E9',
    drip: '#4CAF50',
    accent: '#64FFDA',
    tiers: 2,
  },
  'svg:custom-galaxy': {
    bg: 'from-[#EDE7F6] via-[#E1BEE7] to-[#FCE4EC]',
    sponge: '#4A148C',
    frosting: '#B388FF',
    drip: '#64FFDA',
    accent: '#FFD54F',
    tiers: 3,
  },
  'svg:wedding-royal': {
    bg: 'from-[#FFF8F0] via-[#FFF3E0] to-[#FCE4EC]',
    sponge: '#FFFDF9',
    frosting: '#FFFDF9',
    drip: '#FFD54F',
    accent: '#E91E63',
    tiers: 3,
  },
  'svg:chocolate-ferrero': {
    bg: 'from-[#EFEBE9] via-[#FFF3E0] to-[#FFF8F0]',
    sponge: '#3E2723',
    frosting: '#6D4C41',
    drip: '#4E342E',
    accent: '#FFD54F',
    tiers: 3,
  },
  'svg:cupcakes-tower': {
    bg: 'from-[#FCE4EC] via-[#F3E5F5] to-[#E0FBF4]',
    sponge: '#F7D7A8',
    frosting: '#E91E63',
    drip: '#B388FF',
    accent: '#64FFDA',
    tiers: 2,
    isCupcake: true,
  },
  'svg:custom-couture': {
    bg: 'from-[#FCE4EC] via-[#FFF8F0] to-[#F3E5F5]',
    sponge: '#C2185B',
    frosting: '#F8BBD0',
    drip: '#E91E63',
    accent: '#FFD54F',
    tiers: 2,
  },
  'svg:vegan-berry': {
    bg: 'from-[#FCE4EC] via-[#E0FBF4] to-[#FFF8F0]',
    sponge: '#3E2723',
    frosting: '#4E342E',
    drip: '#E91E63',
    accent: '#64FFDA',
    tiers: 3,
  },
};

const CakeVisual: React.FC<CakeVisualProps> = ({ imageUrl, name, tier, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const isSvg = imageUrl.startsWith('svg:') || imgError;
  const paletteKey = imageUrl.startsWith('svg:')
    ? imageUrl
    : tier === 'Deluxe'
    ? 'svg:wedding-royal'
    : tier === 'Premium'
    ? 'svg:birthday-confetti'
    : 'svg:fruit-pineapple';

  const palette = PALETTES[paletteKey] || PALETTES['svg:birthday-confetti'];

  if (!isSvg) {
    return (
      <div className={`relative overflow-hidden bg-[#F7EDE2] ${className}`}>
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${palette.bg} ${className}`}
      role="img"
      aria-label={name}
    >
      <svg
        viewBox="0 0 320 240"
        className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="pedestalGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="160" cy="115" r="95" fill="url(#pedestalGlow)" />

        {/* Ceramic Pedestal */}
        <ellipse cx="160" cy="198" rx="92" ry="12" fill="#E8DCCF" />
        <rect x="148" y="198" width="24" height="18" rx="4" fill="#D7C5B3" />
        <ellipse cx="160" cy="218" rx="46" ry="7" fill="#C9B39E" />

        {palette.isCupcake ? (
          <g>
            {/* Trio of gourmet cupcakes */}
            {[95, 160, 225].map((cx, idx) => (
              <g key={cx} transform={idx === 1 ? 'translate(0,-12)' : ''}>
                <polygon points={`${cx - 22},192 ${cx + 22},192 ${cx + 28},158 ${cx - 28},158`} fill="#F3D1B0" stroke="#3E2723" strokeWidth="1.5" />
                <line x1={cx - 12} y1="158" x2={cx - 9} y2="192" stroke="#D7A87E" strokeWidth="1.5" />
                <line x1={cx} y1="158" x2={cx} y2="192" stroke="#D7A87E" strokeWidth="1.5" />
                <line x1={cx + 12} y1="158" x2={cx + 9} y2="192" stroke="#D7A87E" strokeWidth="1.5" />
                <path
                  d={`M${cx - 30},158 C${cx - 30},140 ${cx - 10},135 ${cx},135 C${cx + 10},135 ${cx + 30},140 ${cx + 30},158 Z`}
                  fill={idx === 0 ? palette.frosting : idx === 1 ? palette.drip : palette.accent}
                  stroke="#3E2723"
                  strokeWidth="1.5"
                />
                <path
                  d={`M${cx - 20},142 C${cx - 20},126 ${cx - 5},120 ${cx},118 C${cx + 5},120 ${cx + 20},126 ${cx + 20},142 Z`}
                  fill={idx === 0 ? palette.frosting : idx === 1 ? palette.drip : palette.accent}
                  stroke="#3E2723"
                  strokeWidth="1.5"
                />
                <circle cx={cx} cy="112" r="7" fill="#E91E63" stroke="#3E2723" strokeWidth="1.5" />
              </g>
            ))}
          </g>
        ) : (
          <g>
            {/* Base Tier */}
            <rect x="86" y="142" width="148" height="52" rx="10" fill={palette.sponge} stroke="#3E2723" strokeWidth="1.8" />
            <rect x="86" y="142" width="148" height="22" rx="8" fill={palette.frosting} stroke="#3E2723" strokeWidth="1.5" />
            <path
              d="M86,154 Q98,170 110,154 T134,156 T158,155 T182,158 T206,154 T234,154 L234,142 L86,142 Z"
              fill={palette.drip}
            />

            {/* Second Tier */}
            {palette.tiers >= 2 && (
              <g>
                <rect x="108" y="96" width="104" height="46" rx="9" fill={palette.frosting} stroke="#3E2723" strokeWidth="1.8" />
                <path
                  d="M108,108 Q119,122 130,108 T152,110 T174,108 T196,112 T212,106 L212,96 L108,96 Z"
                  fill={palette.drip}
                />
                <circle cx="132" cy="126" r="4" fill={palette.accent} />
                <circle cx="160" cy="128" r="4" fill={palette.accent} />
                <circle cx="188" cy="126" r="4" fill={palette.accent} />
              </g>
            )}

            {/* Third Tier */}
            {palette.tiers >= 3 && (
              <g>
                <rect x="128" y="56" width="64" height="40" rx="8" fill={palette.frosting} stroke="#3E2723" strokeWidth="1.8" />
                <path
                  d="M128,66 Q138,76 148,66 T168,68 T192,66 L192,56 L128,56 Z"
                  fill={palette.accent}
                />
              </g>
            )}

            {/* Top Garnish: Berries / Macaron / Candle */}
            {(() => {
              const topY = palette.tiers === 3 ? 56 : palette.tiers === 2 ? 96 : 142;
              return (
                <g>
                  <circle cx="144" cy={topY - 6} r="7" fill="#E91E63" stroke="#3E2723" strokeWidth="1.5" />
                  <circle cx="160" cy={topY - 9} r="8" fill={palette.accent} stroke="#3E2723" strokeWidth="1.5" />
                  <circle cx="176" cy={topY - 6} r="7" fill="#B388FF" stroke="#3E2723" strokeWidth="1.5" />
                  <path d={`M158,${topY - 17} L160,${topY - 29} L164,${topY - 17} Z`} fill="#64FFDA" stroke="#3E2723" strokeWidth="1.2" />
                </g>
              );
            })()}
          </g>
        )}
      </svg>
    </div>
  );
};

export default CakeVisual;
