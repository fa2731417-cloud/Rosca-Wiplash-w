import { useState, type MouseEvent } from 'react';
import { MEMBER_MAP, type SliceItem } from '../data/members';
import { roscaAudio } from '../audio/roscaAudio';

interface RoscaBoardProps {
  slices: SliceItem[];
  cuttingIndex: number | null;
  bakeKey: number;
  onSliceClick: (slice: SliceItem, clientX: number, clientY: number) => void;
}

const CX = 310;
const CY = 260;
const OUTER_RX = 236;
const OUTER_RY = 186;
const INNER_RX = 92;
const INNER_RY = 68;
const TOTAL_SLICES = 8;

function polarPoint(angleRad: number, rx: number, ry: number): { x: number; y: number } {
  return {
    x: CX + Math.cos(angleRad) * rx,
    y: CY + Math.sin(angleRad) * ry,
  };
}

function buildSlicePath(index: number): string {
  const step = (Math.PI * 2) / TOTAL_SLICES;
  const gap = 0.018;
  const start = index * step - Math.PI / 2 + gap;
  const end = (index + 1) * step - Math.PI / 2 - gap;

  const p1 = polarPoint(start, OUTER_RX, OUTER_RY);
  const p2 = polarPoint(end, OUTER_RX, OUTER_RY);
  const p3 = polarPoint(end, INNER_RX, INNER_RY);
  const p4 = polarPoint(start, INNER_RX, INNER_RY);

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${OUTER_RX} ${OUTER_RY} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${INNER_RX} ${INNER_RY} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function getSliceMid(index: number) {
  const step = (Math.PI * 2) / TOTAL_SLICES;
  const mid = (index + 0.5) * step - Math.PI / 2;
  const rx = (OUTER_RX + INNER_RX) * 0.5;
  const ry = (OUTER_RY + INNER_RY) * 0.5;
  return {
    angle: mid,
    deg: (mid * 180) / Math.PI + 90,
    x: CX + Math.cos(mid) * rx,
    y: CY + Math.sin(mid) * ry,
    ux: Math.cos(mid),
    uy: Math.sin(mid),
  };
}

// Alternating traditional decorations (costras de azúcar, ate strips, higo, cereza)
const SLICE_DECOR = [
  { type: 'costra-vanilla' as const, ateColor: '#c83c4c', secondAte: '#2b8a67' },
  { type: 'ate-duo' as const, ateColor: '#2b8a67', secondAte: '#e39a2d' },
  { type: 'costra-cocoa' as const, ateColor: '#c83c4c', secondAte: '#e39a2d' },
  { type: 'fig-special' as const, ateColor: '#2b8a67', secondAte: '#c83c4c' },
  { type: 'costra-vanilla' as const, ateColor: '#e39a2d', secondAte: '#2b8a67' },
  { type: 'ate-duo' as const, ateColor: '#c83c4c', secondAte: '#2b8a67' },
  { type: 'costra-cocoa' as const, ateColor: '#2b8a67', secondAte: '#e39a2d' },
  { type: 'fig-special' as const, ateColor: '#c83c4c', secondAte: '#e39a2d' },
];

export function RoscaBoard({ slices, cuttingIndex, bakeKey, onSliceClick }: RoscaBoardProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const handleClick = (e: MouseEvent<SVGGElement>, slice: SliceItem) => {
    onSliceClick(slice, e.clientX, e.clientY);
  };

  return (
    <div className="relative mx-auto w-full max-w-[680px] select-none">
      {/* Subtle golden glow beneath the ceramic platter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 bottom-6 top-10 rounded-full bg-[#e8ae48]/14 blur-3xl"
      />

      {/* Rising warm steam wisps when a fresh Rosca is baked */}
      <div
        key={`steam-${bakeKey}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-16 overflow-hidden"
      >
        <div className="animate-steam-rise h-16 w-12 rounded-full bg-[#f5ede0]/20 blur-xl" />
        <div
          className="animate-steam-rise h-20 w-16 rounded-full bg-[#f6cf7f]/20 blur-2xl"
          style={{ animationDelay: '0.18s' }}
        />
        <div
          className="animate-steam-rise h-14 w-10 rounded-full bg-[#f5ede0]/18 blur-xl"
          style={{ animationDelay: '0.32s' }}
        />
      </div>

      <svg
        viewBox="0 0 620 520"
        className="relative z-10 h-auto w-full drop-shadow-[0_28px_46px_rgba(0,0,0,0.62)]"
        role="group"
        aria-label="Rosca de Reyes interactiva con 8 rebanadas"
      >
        <defs>
          {/* Talavera midnight ceramic platter */}
          <radialGradient id="platterBase" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#2e2336" />
            <stop offset="72%" stopColor="#201726" />
            <stop offset="94%" stopColor="#16101b" />
            <stop offset="100%" stopColor="#0f0b12" />
          </radialGradient>

          <linearGradient id="platterRimGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f7d78d" />
            <stop offset="35%" stopColor="#b98126" />
            <stop offset="68%" stopColor="#f2c66d" />
            <stop offset="100%" stopColor="#7a4e13" />
          </linearGradient>

          {/* Baked brioche dough radial shading */}
          <radialGradient id="roscaDough" cx="48%" cy="42%" r="58%">
            <stop offset="28%" stopColor="#a1551c" />
            <stop offset="52%" stopColor="#d98c38" />
            <stop offset="72%" stopColor="#c47126" />
            <stop offset="88%" stopColor="#8d4616" />
            <stop offset="100%" stopColor="#5e2c0d" />
          </radialGradient>

          <radialGradient id="roscaHighlight" cx="40%" cy="32%" r="52%">
            <stop offset="0%" stopColor="rgba(255, 232, 184, 0.38)" />
            <stop offset="55%" stopColor="rgba(255, 210, 128, 0.08)" />
            <stop offset="100%" stopColor="rgba(255, 210, 128, 0)" />
          </radialGradient>

          {/* Sugar crust (costra) gradients */}
          <linearGradient id="costraVanilla" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff8ea" />
            <stop offset="55%" stopColor="#f1dfb8" />
            <stop offset="100%" stopColor="#d9be8a" />
          </linearGradient>

          <linearGradient id="costraCocoa" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d6a979" />
            <stop offset="55%" stopColor="#b37b4b" />
            <stop offset="100%" stopColor="#8f5932" />
          </linearGradient>

          {/* Warm golden hole shadow */}
          <radialGradient id="holeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2c2033" />
            <stop offset="68%" stopColor="#1b1320" />
            <stop offset="100%" stopColor="rgba(16, 10, 19, 0.92)" />
          </radialGradient>

          {/* Knife flash gradient */}
          <linearGradient id="knifeSlash" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="48%" stopColor="rgba(255,244,214,0.98)" />
            <stop offset="100%" stopColor="rgba(232,174,72,0)" />
          </linearGradient>

          {/* Clip paths for miniature revealed member portraits sitting in cut gaps */}
          {slices.map((s) => {
            const mid = getSliceMid(s.index);
            return (
              <clipPath key={`clip-${s.index}`} id={`member-clip-${s.index}`}>
                <circle cx={mid.x} cy={mid.y} r="28" />
              </clipPath>
            );
          })}
        </defs>

        {/* Platter outer gilded rim */}
        <ellipse cx={CX} cy={CY + 14} rx="292" ry="236" fill="#0d0910" opacity="0.65" />
        <ellipse
          cx={CX}
          cy={CY}
          rx="288"
          ry="230"
          fill="url(#platterBase)"
          stroke="url(#platterRimGold)"
          strokeWidth="4.5"
        />

        {/* Delicate Talavera-inspired geometric inner ring dots */}
        <ellipse
          cx={CX}
          cy={CY}
          rx="268"
          ry="212"
          fill="none"
          stroke="rgba(232, 174, 72, 0.3)"
          strokeWidth="1.2"
          strokeDasharray="3 8"
        />
        <ellipse
          cx={CX}
          cy={CY}
          rx="258"
          ry="203"
          fill="none"
          stroke="rgba(245, 237, 224, 0.08)"
          strokeWidth="1"
        />

        {/* Center hollow / platter center medallion */}
        <ellipse cx={CX} cy={CY} rx={INNER_RX + 4} ry={INNER_RY + 4} fill="url(#holeGlow)" />
        <ellipse
          cx={CX}
          cy={CY}
          rx={INNER_RX - 14}
          ry={INNER_RY - 12}
          fill="none"
          stroke="rgba(232, 174, 72, 0.24)"
          strokeWidth="1"
          strokeDasharray="2 5"
        />
        {/* Subtle decorative emblem in the hollow center */}
        <g opacity="0.88">
          <text
            x={CX}
            y={CY - 8}
            textAnchor="middle"
            fill="#f6cf7f"
            fontSize="11"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="600"
            letterSpacing="0.18em"
          >
            EDICIÓN
          </text>
          <text
            x={CX}
            y={CY + 14}
            textAnchor="middle"
            fill="#f5ede0"
            fontSize="21"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="600"
          >
            Wiplash
          </text>
        </g>

        {/* Soft baked-dough drop shadow underneath the ring */}
        <ellipse cx={CX} cy={CY + 10} rx={OUTER_RX + 2} ry={OUTER_RY + 2} fill="#110906" opacity="0.48" />

        {/* Empty/cut slots: render miniature glowing portrait peeking from the platter */}
        {slices.map((slice) => {
          if (!slice.cutAt) return null;
          const mid = getSliceMid(slice.index);
          const member = MEMBER_MAP[slice.memberId];
          return (
            <g
              key={`revealed-${slice.index}`}
              onClick={(e) => handleClick(e, slice)}
              className="cursor-pointer transition-opacity duration-200 hover:opacity-100"
              role="button"
              tabIndex={0}
              aria-label={`Ver recuerdo de ${member.name} en rebanada ${slice.index + 1}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSliceClick(slice, window.innerWidth / 2, window.innerHeight / 2);
                }
              }}
            >
              <circle
                cx={mid.x}
                cy={mid.y}
                r="34"
                fill={member.accentSoft}
                opacity="0.7"
              />
              <image
                href={member.image}
                x={mid.x - 28}
                y={mid.y - 28}
                width="56"
                height="56"
                preserveAspectRatio="xMidYMin slice"
                clipPath={`url(#member-clip-${slice.index})`}
              />
              <circle
                cx={mid.x}
                cy={mid.y}
                r="28.5"
                fill="none"
                stroke={slice.isTamales ? '#e8ae48' : member.accent}
                strokeWidth="2.5"
              />
              <circle
                cx={mid.x}
                cy={mid.y}
                r="32"
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1"
              />
            </g>
          );
        })}

        {/* Active uncut Rosca slices */}
        {slices.map((slice) => {
          const isCut = Boolean(slice.cutAt);
          const isCutting = cuttingIndex === slice.index;
          const isHovered = hoveredIndex === slice.index && !isCut && !isCutting;
          const mid = getSliceMid(slice.index);
          const decor = SLICE_DECOR[slice.index % SLICE_DECOR.length];
          const path = buildSlicePath(slice.index);

          if (isCut && !isCutting) return null;

          const liftX = isCutting ? mid.ux * 54 : isHovered ? mid.ux * 8 : 0;
          const liftY = isCutting ? mid.uy * 54 : isHovered ? mid.uy * 8 : 0;

          return (
            <g
              key={`slice-${bakeKey}-${slice.index}`}
              transform={`translate(${liftX.toFixed(1)}, ${liftY.toFixed(1)})`}
              style={{
                transition: isCutting
                  ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease-out'
                  : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), filter 180ms ease',
                opacity: isCutting ? 0 : 1,
                filter: isHovered
                  ? 'brightness(1.1) drop-shadow(0 6px 14px rgba(232,174,72,0.34))'
                  : 'none',
              }}
              className="cursor-pointer outline-none focus-visible:brightness-125"
              role="button"
              tabIndex={0}
              aria-label={`Partir rebanada ${slice.index + 1} de la rosca`}
              onMouseEnter={() => {
                setHoveredIndex(slice.index);
                if (!isCut) roscaAudio.playHoverTick();
              }}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={(e) => handleClick(e, slice)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSliceClick(slice, window.innerWidth / 2, window.innerHeight / 2);
                }
              }}
            >
              {/* Main dough wedge */}
              <path
                d={path}
                fill="url(#roscaDough)"
                stroke={isHovered ? '#f6cf7f' : '#6e3711'}
                strokeWidth={isHovered ? 2.4 : 1.4}
              />

              {/* Baked egg-wash highlight overlay */}
              <path d={path} fill="url(#roscaHighlight)" pointerEvents="none" />

              {/* Decorative hand-piped toppings rotated along slice angle */}
              <g
                transform={`translate(${mid.x.toFixed(1)}, ${mid.y.toFixed(1)}) rotate(${mid.deg.toFixed(1)})`}
                pointerEvents="none"
              >
                {decor.type === 'costra-vanilla' && (
                  <>
                    <rect
                      x="-18"
                      y="-44"
                      width="36"
                      height="88"
                      rx="14"
                      fill="url(#costraVanilla)"
                      opacity="0.96"
                    />
                    <path
                      d="M -11 -26 Q 0 -20 11 -28 M -12 0 Q 2 8 11 -4 M -9 24 Q 1 18 10 26"
                      fill="none"
                      stroke="#cfb079"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      opacity="0.6"
                    />
                    {/* Sugar crystals */}
                    <circle cx="-6" cy="-16" r="1.4" fill="#ffffff" opacity="0.9" />
                    <circle cx="5" cy="11" r="1.5" fill="#ffffff" opacity="0.85" />
                    <circle cx="-4" cy="28" r="1.2" fill="#ffffff" opacity="0.9" />
                    <circle cx="7" cy="-29" r="1.2" fill="#ffffff" opacity="0.8" />
                  </>
                )}

                {decor.type === 'costra-cocoa' && (
                  <>
                    <rect
                      x="-17"
                      y="-43"
                      width="34"
                      height="86"
                      rx="14"
                      fill="url(#costraCocoa)"
                      opacity="0.95"
                    />
                    <path
                      d="M -10 -22 Q 0 -14 10 -24 M -11 6 Q 1 -2 10 8 M -8 28 Q 2 22 9 29"
                      fill="none"
                      stroke="#633a1e"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      opacity="0.55"
                    />
                    <circle cx="-5" cy="-12" r="1.4" fill="#f5e3c6" opacity="0.7" />
                    <circle cx="6" cy="16" r="1.3" fill="#f5e3c6" opacity="0.7" />
                  </>
                )}

                {decor.type === 'ate-duo' && (
                  <>
                    <rect
                      x="-20"
                      y="-36"
                      width="15"
                      height="70"
                      rx="6"
                      transform="rotate(-9)"
                      fill={decor.ateColor}
                      opacity="0.92"
                    />
                    <rect
                      x="-13"
                      y="-24"
                      width="4"
                      height="44"
                      rx="2"
                      transform="rotate(-9)"
                      fill="#ffffff"
                      opacity="0.28"
                    />
                    <rect
                      x="5"
                      y="-32"
                      width="14"
                      height="64"
                      rx="6"
                      transform="rotate(8)"
                      fill={decor.secondAte}
                      opacity="0.9"
                    />
                    <rect
                      x="9"
                      y="-20"
                      width="3.5"
                      height="38"
                      rx="2"
                      transform="rotate(8)"
                      fill="#ffffff"
                      opacity="0.26"
                    />
                  </>
                )}

                {decor.type === 'fig-special' && (
                  <>
                    <rect
                      x="-18"
                      y="-34"
                      width="13"
                      height="68"
                      rx="6"
                      transform="rotate(-11)"
                      fill={decor.ateColor}
                      opacity="0.9"
                    />
                    {/* Caramelized dark fig half */}
                    <ellipse cx="9" cy="-12" rx="12" ry="15" fill="#4b2c2a" />
                    <ellipse cx="9" cy="-12" rx="8.5" ry="10.5" fill="#7c3d3f" />
                    <circle cx="7" cy="-14" r="1.3" fill="#f2cf94" />
                    <circle cx="11" cy="-9" r="1.2" fill="#f2cf94" />
                    <circle cx="10" cy="-16" r="1.1" fill="#f2cf94" />
                    {/* Candied cherry accent */}
                    <circle cx="6" cy="22" r="8.5" fill="#b82438" />
                    <circle cx="3.5" cy="19.5" r="2.6" fill="#ff9aa8" opacity="0.72" />
                  </>
                )}

                {/* Tiny toasted almond / sesame crumbs */}
                <ellipse cx="-26" cy="12" rx="3" ry="1.8" fill="#f5dfb3" opacity="0.65" />
                <ellipse cx="26" cy="-18" rx="2.8" ry="1.6" fill="#f5dfb3" opacity="0.6" />
              </g>

              {/* Subtle hover slice indicator */}
              {isHovered && (
                <text
                  x={mid.x}
                  y={mid.y + 5}
                  textAnchor="middle"
                  fill="#161019"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  style={{ paintOrder: 'stroke', stroke: '#f6cf7f', strokeWidth: 5, strokeLinejoin: 'round' }}
                >
                  Partir
                </text>
              )}
            </g>
          );
        })}

        {/* Dramatic silver knife slash flash when a slice is cut */}
        {cuttingIndex !== null && (() => {
          const mid = getSliceMid(cuttingIndex);
          return (
            <g className="animate-slice-flash pointer-events-none" style={{ transformOrigin: `${mid.x}px ${mid.y}px` }}>
              <line
                x1={CX + Math.cos(mid.angle - 0.38) * (INNER_RX - 10)}
                y1={CY + Math.sin(mid.angle - 0.38) * (INNER_RY - 10)}
                x2={CX + Math.cos(mid.angle + 0.38) * (OUTER_RX + 24)}
                y2={CY + Math.sin(mid.angle + 0.38) * (OUTER_RY + 24)}
                stroke="url(#knifeSlash)"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
