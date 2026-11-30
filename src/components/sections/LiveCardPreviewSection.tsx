import React, { useState } from 'react';
import { Coffee, UtensilsCrossed, Scissors, ShoppingBag, Dumbbell, Car, Wrench, Check, ArrowRight } from 'lucide-react';
import type { ThemeMode } from '../../types';
import type { BusinessType } from '../../types/onboarding';
import { LoyaltyCard } from '../ui';

interface LiveCardPreviewSectionProps {
  theme?: ThemeMode;
  onOpenCardBuilder?: () => void;
}

type Preset = {
  type: BusinessType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  businessName: string;
  programName: string;
  rewardDescription: string;
  stampsRequired: number;
};

const PRESETS: Preset[] = [
  { type: 'cafe', label: 'Café', icon: Coffee, businessName: 'Café Aroma', programName: 'Coffee Club', rewardDescription: 'A free handcrafted drink', stampsRequired: 8 },
  { type: 'restaurant', label: 'Restaurant', icon: UtensilsCrossed, businessName: 'La Tavola', programName: 'Diners Rewards', rewardDescription: 'A dessert on the house', stampsRequired: 6 },
  { type: 'salon', label: 'Salon', icon: Scissors, businessName: 'Lumière Salon', programName: 'Style Society', rewardDescription: 'A complimentary blow-dry', stampsRequired: 6 },
  { type: 'retail', label: 'Retail', icon: ShoppingBag, businessName: 'Nord & Co.', programName: 'Member Rewards', rewardDescription: '15% off your next haul', stampsRequired: 10 },
  { type: 'gym', label: 'Gym', icon: Dumbbell, businessName: 'Peak Fitness', programName: 'Member Perks', rewardDescription: 'A free recovery shake', stampsRequired: 12 },
  { type: 'carwash', label: 'Car Wash', icon: Car, businessName: 'Shine Auto', programName: 'Wash Club', rewardDescription: 'A free premium wash', stampsRequired: 5 },
  { type: 'service', label: 'Services', icon: Wrench, businessName: 'Handy Pro', programName: 'Service Rewards', rewardDescription: '20% off your next visit', stampsRequired: 8 },
];

const COLORS = ['#3027F5', '#E4C174', '#E8426E', '#16A34A', '#0EA5E9', '#F97316', '#7C3AED', '#DC2626', '#0D9488'];

/**
 * "Your brand. In their pocket." — an actual live preview built from the real
 * LoyaltyCard component, so what a visitor designs here is exactly what their
 * customers would see. Pick a business type, a brand colour, and a name.
 */
export const LiveCardPreviewSection: React.FC<LiveCardPreviewSectionProps> = ({ onOpenCardBuilder }) => {
  const [preset, setPreset] = useState<Preset>(PRESETS[0]);
  const [accent, setAccent] = useState<string>(COLORS[0]);
  const [name, setName] = useState('');

  const businessName = name.trim() || preset.businessName;
  const currentStamps = Math.min(3, preset.stampsRequired);

  return (
    <section className="py-20 sm:py-28 relative bg-[#F4F2EB] dark:bg-[#0D0D0C] border-y border-[#E5E3DB] dark:border-[rgba(228,193,116,0.18)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE8E1] dark:bg-[#2D2D2D] border border-[#DDD9CE] dark:border-[rgba(228,193,116,0.3)]">
            <span className="text-xs font-bold tracking-wider text-[#111318] dark:text-[#E4C174] uppercase">Your card</span>
          </div>
          <h2 className="mt-4 text-3xl sm:text-4xl font-heading font-black tracking-tight text-foreground">
            Your brand. In their pocket.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-muted-foreground">
            A real, live preview — pick your type, colour and name and watch the card update instantly. This is exactly what your customers see.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Controls */}
          <div className="order-2 lg:order-1 space-y-7">
            {/* Business type */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Business type</span>
              <div className="mt-3 flex flex-wrap gap-2">
                {PRESETS.map((p) => {
                  const active = p.type === preset.type;
                  const Icon = p.icon;
                  return (
                    <button
                      key={p.type}
                      type="button"
                      onClick={() => setPreset(p)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold border transition-all cursor-pointer ${
                        active
                          ? 'bg-foreground text-background border-foreground'
                          : 'bg-card text-muted-foreground border-border hover:border-foreground/40'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Brand colour */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Brand colour</span>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccent(c)}
                    aria-label={`Use ${c}`}
                    className={`w-9 h-9 rounded-full cursor-pointer transition-transform hover:scale-110 flex items-center justify-center ring-offset-2 ring-offset-[#F4F2EB] dark:ring-offset-[#0D0D0C] ${
                      accent.toLowerCase() === c.toLowerCase() ? 'ring-2 ring-foreground' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  >
                    {accent.toLowerCase() === c.toLowerCase() && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                  </button>
                ))}
                <label
                  className="w-9 h-9 rounded-full cursor-pointer border-2 border-dashed border-border flex items-center justify-center relative overflow-hidden"
                  title="Custom colour"
                  style={{ backgroundColor: COLORS.includes(accent) ? 'transparent' : accent }}
                >
                  {COLORS.includes(accent) && <span className="text-xs font-bold text-muted-foreground">+</span>}
                  <input
                    type="color"
                    value={accent}
                    onChange={(e) => setAccent(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    aria-label="Pick a custom colour"
                  />
                </label>
              </div>
            </div>

            {/* Business name */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground" htmlFor="preview-name">
                Business name
              </label>
              <input
                id="preview-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={preset.businessName}
                maxLength={40}
                className="mt-3 w-full max-w-sm px-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#3027F5] dark:focus:ring-[#E4C174]"
              />
            </div>

            <button
              type="button"
              onClick={onOpenCardBuilder}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3027F5] hover:bg-[#2319D8] text-white dark:bg-[#E4C174] dark:hover:bg-[#EBD294] dark:text-[#11100D] font-bold shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <span>Build mine free</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          {/* Live preview */}
          <div className="order-1 lg:order-2 flex justify-center">
            <div className="w-full max-w-[420px]">
              <LoyaltyCard
                size="full"
                businessType={preset.type}
                businessName={businessName}
                programName={preset.programName}
                rewardDescription={preset.rewardDescription}
                rewardExpiry="Never expires"
                stampsRequired={preset.stampsRequired}
                currentStamps={currentStamps}
                accentColor={accent}
                memberCode="No. 014"
              />
              <p className="mt-3 text-center text-xs text-subtle-foreground">Live preview · updates as you choose</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
