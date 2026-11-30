import React from 'react';
import type { SpinWheelSection } from '../../types/loyalty';

/** Readable text colour (dark/white) for a label laid over `hex`. */
function onColor(hex: string): string {
  const m = hex.replace('#', '');
  if (m.length < 6) return '#fff';
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62 ? '#17130F' : '#FFFFFF';
}

/** Lighten (amt > 0) or darken (amt < 0) a hex colour, amt in -1..1. */
export function shade(hex: string, amt: number): string {
  const m = hex.replace('#', '');
  if (m.length < 6) return hex;
  const ch = [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16));
  const f = (c: number) => (amt >= 0 ? c + (255 - c) * amt : c * (1 + amt));
  return (
    '#' +
    ch
      .map((c) => Math.max(0, Math.min(255, Math.round(f(c)))).toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * The spin-wheel face as an SVG. Slice 0 starts at the top (12 o'clock) and they
 * run clockwise, so a pointer at the top maps to a predictable slice index.
 * `rotation` (degrees) + `transitionMs` drive the spin animation from the caller.
 * Each slice carries a radial gradient (lighter at the centre) for depth, plus a
 * centre-weighted gloss that is rotation-invariant.
 */
export const WheelFace: React.FC<{
  sections: SpinWheelSection[];
  size?: number;
  rotation?: number;
  transitionMs?: number;
}> = ({ sections, size = 300, rotation = 0, transitionMs = 0 }) => {
  const n = Math.max(1, sections.length);
  const slice = 360 / n;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2;
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');

  const polar = (deg: number, radius: number): [number, number] => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
  };
  const truncate = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full h-full"
      style={{
        transform: `rotate(${rotation}deg)`,
        transition: transitionMs ? `transform ${transitionMs}ms cubic-bezier(0.17, 0.72, 0.09, 1)` : undefined,
      }}
      aria-hidden="true"
    >
      <defs>
        {sections.map((s, i) => (
          <radialGradient key={s.id} id={`slice-${uid}-${i}`} cx="50%" cy="50%" r="72%">
            <stop offset="0%" stopColor={shade(s.color, 0.28)} />
            <stop offset="62%" stopColor={s.color} />
            <stop offset="100%" stopColor={shade(s.color, -0.16)} />
          </radialGradient>
        ))}
        <radialGradient id={`gloss-${uid}`} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0.08)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>

      {sections.map((s, i) => {
        const start = i * slice;
        const end = (i + 1) * slice;
        const [x1, y1] = polar(start, r);
        const [x2, y2] = polar(end, r);
        const large = slice > 180 ? 1 : 0;
        const d =
          n === 1
            ? `M${cx},${cy} m${-r},0 a${r},${r} 0 1,0 ${r * 2},0 a${r},${r} 0 1,0 ${-r * 2},0`
            : `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z`;
        const mid = start + slice / 2;
        const [lx, ly] = polar(mid, r * 0.64);
        const ink = onColor(s.color);
        return (
          <g key={s.id}>
            <path d={d} fill={`url(#slice-${uid}-${i})`} stroke="rgba(255,255,255,0.65)" strokeWidth={1.5} />
            <text
              x={lx}
              y={ly}
              fill={ink}
              fontSize={Math.max(9, Math.min(13.5, size / 21))}
              fontWeight={800}
              letterSpacing="0.2"
              textAnchor="middle"
              dominantBaseline="middle"
              transform={`rotate(${mid}, ${lx}, ${ly})`}
              style={{ textShadow: ink === '#FFFFFF' ? '0 1px 1.5px rgba(0,0,0,0.35)' : 'none' }}
            >
              {truncate(s.label, 16)}
            </text>
          </g>
        );
      })}

      {/* Rotation-invariant centre gloss for a domed, glassy finish. */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#gloss-${uid})`} />
    </svg>
  );
};

/**
 * Weighted random slice index, honouring each slice's probability. Falls back to
 * an equal chance when every probability is zero.
 */
export function pickWeightedIndex(sections: SpinWheelSection[]): number {
  const weights = sections.map((s) => Math.max(0, s.probability || 0));
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return Math.floor(Math.random() * sections.length);
  let r = Math.random() * total;
  for (let i = 0; i < sections.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return sections.length - 1;
}

/** Small segmented "prize wheel" glyph for buttons and headers (uses currentColor). */
export const WheelIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6L6 18" />
    <circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" />
  </svg>
);
