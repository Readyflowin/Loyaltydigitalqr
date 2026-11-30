import React, { useState } from 'react';
import { ArrowRight, TrendingUp } from 'lucide-react';
import type { ThemeMode } from '../../types';

interface ValueCalculatorSectionProps {
  theme?: ThemeMode;
  onOpenCardBuilder?: () => void;
}

/**
 * "What's one more visit worth?" — an interactive ROI calculator. The maths is
 * deliberately simple and transparent: regulars × extra visits × average sale,
 * so a merchant can see at a glance what a single repeat visit a month is worth.
 */
export const ValueCalculatorSection: React.FC<ValueCalculatorSectionProps> = ({ onOpenCardBuilder }) => {
  const [customers, setCustomers] = useState(60);
  const [extraVisits, setExtraVisits] = useState(1);
  const [avgSale, setAvgSale] = useState(180);
  const [currency, setCurrency] = useState<'$' | '₹'>('$');

  const monthly = Math.round(customers * extraVisits * avgSale);
  const yearly = monthly * 12;
  const money = (n: number) => `${currency}${n.toLocaleString('en-US')}`;

  const rows: Array<{
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    display: string;
    set: (n: number) => void;
  }> = [
    { label: 'Regular customers', value: customers, min: 10, max: 500, step: 5, display: String(customers), set: setCustomers },
    { label: 'Extra visits each / month', value: extraVisits, min: 1, max: 8, step: 1, display: String(extraVisits), set: setExtraVisits },
    { label: 'Average sale', value: avgSale, min: 5, max: 1000, step: 5, display: money(avgSale), set: setAvgSale },
  ];

  return (
    <section className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE8E1] dark:bg-[#2D2D2D] border border-[#DDD9CE] dark:border-[rgba(228,193,116,0.3)]">
            <span className="text-xs font-bold tracking-wider text-[#111318] dark:text-[#E4C174] uppercase">Your numbers</span>
          </div>
          <h2 className="mt-4 text-3xl sm:text-4xl font-heading font-black tracking-tight text-foreground">
            What's one more visit worth?
          </h2>
          <p className="mt-3 text-base sm:text-lg text-muted-foreground">
            Most customers visit once. Give them a reason to come back and the maths adds up fast. Move the sliders to see your numbers.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
          {/* Inputs */}
          <div className="lg:col-span-3 rounded-3xl bg-card border border-border shadow-sm p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Your business</span>
              <div className="inline-flex rounded-xl border border-border overflow-hidden text-sm font-bold">
                {(['$', '₹'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`px-3 py-1 cursor-pointer transition-colors ${
                      currency === c
                        ? 'bg-[#3027F5] text-white dark:bg-[#E4C174] dark:text-[#11100D]'
                        : 'text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-7">
              {rows.map((r) => (
                <div key={r.label}>
                  <div className="flex items-baseline justify-between mb-2">
                    <label className="text-sm font-semibold text-foreground">{r.label}</label>
                    <span className="font-heading font-black text-lg text-[#3027F5] dark:text-[#E4C174] tabular-nums">{r.display}</span>
                  </div>
                  <input
                    type="range"
                    min={r.min}
                    max={r.max}
                    step={r.step}
                    value={r.value}
                    onChange={(e) => r.set(Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer bg-muted accent-[#3027F5] dark:accent-[#E4C174]"
                    aria-label={r.label}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Result */}
          <div className="lg:col-span-2 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col justify-between bg-[#3027F5] dark:bg-[#E4C174] dark:text-[#11100D]">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-90">
                <TrendingUp className="w-4 h-4" /> Extra sales
              </div>
              <div className="mt-3 font-heading font-black tracking-tight leading-none text-5xl sm:text-6xl tabular-nums">
                +{money(monthly)}
              </div>
              <div className="mt-1 text-sm font-semibold opacity-90">per month</div>
              <div className="mt-5 pt-5 border-t border-white/25 dark:border-black/15">
                <div className="font-heading font-black text-2xl sm:text-3xl tabular-nums">+{money(yearly)}</div>
                <div className="text-sm font-semibold opacity-90">a year</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCardBuilder}
              className="mt-6 inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white text-[#3027F5] dark:bg-[#11100D] dark:text-[#E4C174] font-bold shadow-md hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <span>Start free today</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs text-subtle-foreground">Illustrative estimate based on your inputs. Actual results vary by business.</p>
      </div>
    </section>
  );
};
