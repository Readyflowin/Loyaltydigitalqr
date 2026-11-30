import React, { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import type { Business } from '../../../types/business';
import type { SpinWheelSection, SpinWheelConfig } from '../../../types/loyalty';
import { DEFAULT_SPIN_SECTIONS, SPIN_WHEEL_COLORS } from '../../../types/loyalty';
import { loyaltyService } from '../../../services/loyaltyService';
import { newId } from '../../../lib/ids';
import { WheelFace, WheelIcon } from '../../ui/WheelFace';

const MIN_SECTIONS = 3;
const MAX_SECTIONS = 8;

/**
 * Shop-owner controls for the optional "spin the wheel" game shown on the public
 * loyalty card page: enable/disable, 3–8 reward slices, and a 0–100 probability
 * weight per slice. Saved onto the (public) loyalty program config.
 */
export const SpinWheelSettings: React.FC<{ business: Business }> = ({ business }) => {
  const initial: SpinWheelConfig = loyaltyService.getProgram(business.id).spinWheel || {
    enabled: false,
    sections: DEFAULT_SPIN_SECTIONS.map((s) => ({ ...s })),
  };
  const [enabled, setEnabled] = useState(initial.enabled);
  const [sections, setSections] = useState<SpinWheelSection[]>(
    initial.sections.length >= MIN_SECTIONS ? initial.sections : DEFAULT_SPIN_SECTIONS.map((s) => ({ ...s }))
  );
  const [saved, setSaved] = useState(false);

  const total = sections.reduce((a, s) => a + Math.max(0, s.probability || 0), 0);
  const chance = (p: number) => (total > 0 ? Math.round((Math.max(0, p) / total) * 100) : Math.round(100 / sections.length));

  const update = (id: string, patch: Partial<SpinWheelSection>) =>
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const addSection = () => {
    if (sections.length >= MAX_SECTIONS) return;
    setSections((prev) => [
      ...prev,
      { id: `sec_${newId()}`, label: 'New reward', probability: 10, color: SPIN_WHEEL_COLORS[prev.length % SPIN_WHEEL_COLORS.length] },
    ]);
  };

  const removeSection = (id: string) => {
    if (sections.length <= MIN_SECTIONS) return;
    setSections((prev) => prev.filter((s) => s.id !== id));
  };

  const save = () => {
    const cleaned = sections.map((s) => ({
      ...s,
      label: s.label.trim() || 'Reward',
      probability: Math.max(0, Math.min(100, Math.round(s.probability || 0))),
    }));
    loyaltyService.saveProgram(business.id, { spinWheel: { enabled, sections: cleaned } });
    setSections(cleaned);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="rounded-3xl bg-card border border-border p-6 sm:p-8 shadow-xs">
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#3027F5]/10 dark:bg-[#E4C174]/15 text-[#3027F5] dark:text-[#E4C174] flex items-center justify-center flex-shrink-0">
            <WheelIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-black text-lg text-foreground">Spin the Wheel game</h3>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-md">
              Give customers a fun spin on the loyalty page. When on, a "Spin to win" button appears in the card header.
            </p>
          </div>
        </div>
        {/* Enable toggle */}
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={() => setEnabled((v) => !v)}
          className={`w-12 h-6.5 rounded-full transition-colors relative cursor-pointer p-0.5 flex-shrink-0 ${
            enabled ? 'bg-[#3027F5] dark:bg-[#E4C174]' : 'bg-muted-foreground/30'
          }`}
        >
          <span className={`block w-5.5 h-5.5 rounded-full bg-white shadow-xs transition-transform ${enabled ? 'translate-x-5.5' : 'translate-x-0'}`} />
        </button>
      </div>

      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6 ${enabled ? '' : 'opacity-50 pointer-events-none select-none'}`}>
        {/* Sections editor */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Slices ({sections.length}/{MAX_SECTIONS})</span>
            <button
              type="button"
              onClick={addSection}
              disabled={sections.length >= MAX_SECTIONS}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          {sections.map((s) => (
            <div key={s.id} className="flex items-center gap-2.5 p-2.5 rounded-xl border border-border">
              <label
                className="w-8 h-8 rounded-lg flex-shrink-0 cursor-pointer relative overflow-hidden ring-1 ring-black/10"
                style={{ backgroundColor: s.color }}
                title="Slice colour"
              >
                <input
                  type="color"
                  value={s.color}
                  onChange={(e) => update(s.id, { color: e.target.value })}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  aria-label="Slice colour"
                />
              </label>
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={s.label}
                  onChange={(e) => update(s.id, { label: e.target.value })}
                  maxLength={24}
                  placeholder="Reward label"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-muted text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#3027F5] dark:focus:ring-[#E4C174]"
                />
                <div className="flex items-center gap-2 mt-1.5">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={s.probability}
                    onChange={(e) => update(s.id, { probability: Number(e.target.value) })}
                    className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer bg-muted accent-[#3027F5] dark:accent-[#E4C174]"
                    aria-label={`${s.label} probability`}
                  />
                  <span className="text-xs font-mono font-bold text-foreground w-9 text-right">{s.probability}</span>
                  <span className="text-xs text-muted-foreground w-10 text-right">≈{chance(s.probability)}%</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeSection(s.id)}
                disabled={sections.length <= MIN_SECTIONS}
                aria-label="Remove slice"
                className="p-1.5 rounded-lg text-subtle-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 disabled:opacity-30 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          <p className="text-xs text-muted-foreground">
            Weights don't need to add up to 100 — the actual chance (shown as ≈%) is each slice's share of the total.
          </p>
        </div>

        {/* Live preview */}
        <div className="flex flex-col items-center justify-center">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Preview</span>
          <div className="w-[220px] h-[220px] rounded-full p-1.5 shadow-md bg-black/5 dark:bg-white/10">
            <div className="w-full h-full rounded-full overflow-hidden bg-white">
              <WheelFace sections={sections} size={220} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-6">
        <button
          type="button"
          onClick={save}
          className="px-5 py-2.5 rounded-xl bg-[#3027F5] dark:bg-[#E4C174] hover:bg-[#2319D8] dark:hover:bg-[#EBD294] text-white dark:text-[#11100D] font-bold text-sm shadow-md cursor-pointer inline-flex items-center gap-1.5"
        >
          {saved ? <Check className="w-4 h-4" /> : <WheelIcon className="w-4 h-4" />}
          <span>{saved ? 'Saved' : 'Save game settings'}</span>
        </button>
        <span className="text-xs text-muted-foreground">Changes apply to the live loyalty page.</span>
      </div>
    </div>
  );
};
