import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { X } from 'lucide-react';
import type { SpinWheelSection } from '../../types/loyalty';
import { WheelFace, WheelIcon, pickWeightedIndex, shade } from '../ui/WheelFace';

const SPIN_MS = 4800;
const WHEEL = 268;
const PEGS = 12;

const isNoWin = (label: string) => /better luck|next time|try again|sorry|oops|no (win|prize)/i.test(label);

/**
 * Customer spin-the-wheel game, opened from the card page header when the shop
 * owner enables it. Spins to a slice chosen by the configured probabilities and
 * shows the result. One spin per device per business (localStorage).
 */
export const SpinWheelModal: React.FC<{
  onClose: () => void;
  businessId: string;
  sections: SpinWheelSection[];
  accent: string;
}> = ({ onClose, businessId, sections, accent }) => {
  const storageKey = `spin_result_${businessId}`;

  const [result, setResult] = useState<SpinWheelSection | null>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw) as { id?: string; label?: string };
        return sections.find((s) => s.id === saved.id) || (saved.label ? { id: 'saved', label: saved.label, probability: 0, color: accent } : null);
      }
    } catch {
      // storage unavailable
    }
    return null;
  });
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const done = result !== null;

  const celebrate = () => {
    try {
      const base = { spread: 70, startVelocity: 42, ticks: 160, zIndex: 60, colors: [accent, shade(accent, 0.4), '#FFFFFF', '#FFD75E'] };
      confetti({ ...base, particleCount: 70, origin: { x: 0.5, y: 0.42 } });
      setTimeout(() => confetti({ ...base, particleCount: 40, angle: 60, origin: { x: 0, y: 0.6 } }), 120);
      setTimeout(() => confetti({ ...base, particleCount: 40, angle: 120, origin: { x: 1, y: 0.6 } }), 120);
    } catch {
      // confetti unavailable — no-op
    }
  };

  const spin = () => {
    if (spinning || done) return;
    setSpinning(true);
    const n = sections.length;
    const slice = 360 / n;
    const idx = pickWeightedIndex(sections);
    const center = idx * slice + slice / 2;
    const landing = (360 - center + 360) % 360;
    const curMod = ((rotation % 360) + 360) % 360;
    const delta = (((landing - curMod) % 360) + 360) % 360;
    const jitter = (Math.random() - 0.5) * slice * 0.55;
    setRotation(rotation + 360 * 6 + delta + jitter);
    window.setTimeout(() => {
      const won = sections[idx];
      setResult(won);
      setSpinning(false);
      if (!isNoWin(won.label)) celebrate();
      try {
        localStorage.setItem(storageKey, JSON.stringify({ id: won.id, label: won.label, at: Date.now() }));
      } catch {
        // ignore
      }
    }, SPIN_MS);
  };

  const rim = `conic-gradient(from 90deg, ${shade(accent, 0.5)}, ${shade(accent, -0.35)}, ${shade(accent, 0.5)}, ${shade(accent, -0.35)}, ${shade(accent, 0.5)})`;
  const pegR = WHEEL / 2 - 7;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full sm:max-w-sm bg-card border border-border rounded-t-[28px] sm:rounded-[28px] shadow-2xl z-10 max-h-[94vh] overflow-y-auto px-6 pt-7 pb-6 text-center animate-in fade-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div
          className="mx-auto w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md"
          style={{ background: `linear-gradient(145deg, ${shade(accent, 0.25)}, ${shade(accent, -0.2)})` }}
        >
          <WheelIcon className="w-6 h-6" />
        </div>
        <h3 className="mt-3 font-heading font-black text-[22px] text-foreground tracking-tight">
          {done ? 'Here’s your prize' : 'Spin & Win'}
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          {done ? 'Show this screen at the counter to claim.' : 'One spin, one prize — good luck!'}
        </p>

        {/* Wheel */}
        <div className="relative mx-auto mt-6" style={{ width: WHEEL, height: WHEEL }}>
          {/* pointer */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-2 z-30" aria-hidden="true">
            <svg width="40" height="46" viewBox="0 0 40 46" style={{ filter: 'drop-shadow(0 4px 5px rgba(0,0,0,0.3))' }}>
              <defs>
                <linearGradient id="ptr-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={shade(accent, 0.45)} />
                  <stop offset="100%" stopColor={shade(accent, -0.15)} />
                </linearGradient>
              </defs>
              <path d="M20 44 L6 16 C6 7 14 3 20 3 C26 3 34 7 34 16 Z" fill="url(#ptr-grad)" stroke="#FFFFFF" strokeWidth="2.5" />
              <circle cx="20" cy="15" r="4" fill="#FFFFFF" opacity="0.9" />
            </svg>
          </div>

          {/* metallic rim */}
          <div className="absolute inset-0 rounded-full shadow-[0_22px_45px_-14px_rgba(0,0,0,0.55)]" style={{ background: rim, padding: 11 }}>
            <div className="w-full h-full rounded-full p-[3px] bg-white/70">
              <div className="w-full h-full rounded-full overflow-hidden bg-white relative">
                <WheelFace sections={sections} size={WHEEL - 28} rotation={rotation} transitionMs={spinning ? SPIN_MS : 0} />
                {/* fixed top-left gloss (does not rotate) */}
                <div
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{ background: 'radial-gradient(120% 90% at 30% 18%, rgba(255,255,255,0.45), rgba(255,255,255,0) 55%)' }}
                />
              </div>
            </div>
          </div>

          {/* rim pegs (fixed) */}
          <svg className="absolute inset-0 pointer-events-none" viewBox={`0 0 ${WHEEL} ${WHEEL}`} aria-hidden="true">
            {Array.from({ length: PEGS }).map((_, i) => {
              const a = (i / PEGS) * Math.PI * 2;
              return (
                <circle
                  key={i}
                  cx={WHEEL / 2 + pegR * Math.cos(a)}
                  cy={WHEEL / 2 + pegR * Math.sin(a)}
                  r={3.3}
                  fill="#FFFFFF"
                  stroke="rgba(0,0,0,0.12)"
                  strokeWidth={1}
                />
              );
            })}
          </svg>

          {/* centre hub cap (fixed) */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center shadow-[0_3px_8px_rgba(0,0,0,0.25)]"
            style={{ width: 54, height: 54, background: 'radial-gradient(circle at 35% 30%, #ffffff, #e9e7e0)' }}
          >
            <div
              className="rounded-full flex items-center justify-center text-white"
              style={{ width: 38, height: 38, background: `linear-gradient(145deg, ${shade(accent, 0.3)}, ${shade(accent, -0.2)})` }}
            >
              <WheelIcon className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Result */}
        {done && result && (
          <div
            className="mt-6 rounded-2xl px-4 py-3.5 text-white shadow-lg animate-in fade-in zoom-in-95 duration-200"
            style={{ background: `linear-gradient(145deg, ${shade(accent, 0.18)}, ${shade(accent, -0.18)})` }}
          >
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] opacity-90">You landed on</div>
            <div className="font-heading font-black text-2xl leading-tight mt-0.5">{result.label}</div>
          </div>
        )}

        {!done ? (
          <button
            type="button"
            onClick={spin}
            disabled={spinning}
            className="mt-6 w-full py-4 rounded-2xl text-white font-heading font-black text-lg tracking-wide shadow-lg disabled:opacity-80 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 transition-transform"
            style={{ background: `linear-gradient(145deg, ${shade(accent, 0.22)}, ${shade(accent, -0.18)})` }}
          >
            {spinning ? 'Spinning…' : 'SPIN'}
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full py-3.5 rounded-2xl border border-border font-bold text-foreground hover:bg-muted cursor-pointer"
          >
            Done
          </button>
        )}
      </div>
    </div>
  );
};
