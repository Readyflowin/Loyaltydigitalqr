import React from 'react';
import { Quote, Star } from 'lucide-react';
import type { ThemeMode } from '../../types';

interface ReviewsSectionProps {
  theme?: ThemeMode;
}

interface Review {
  quote: string;
  name: string;
  location: string;
  tint: string;
}

const REVIEWS: Review[] = [
  { quote: 'A coffee reward in my Wallet would give me another reason to stop by my neighbourhood café.', name: 'Michael R.', location: 'Maryland', tint: '#3027F5' },
  { quote: 'A simple visit reward would make choosing our usual dinner spot even easier.', name: 'Jessica L.', location: 'Detroit, MI', tint: '#E8426E' },
  { quote: 'A post-workout coffee reward would fit right into my routine — the card is already in my Wallet.', name: 'Ashley B.', location: 'Florida', tint: '#16A34A' },
  { quote: 'Working toward a class reward would be a lovely little motivation to keep showing up for Pilates.', name: 'Emily C.', location: 'Connecticut', tint: '#F97316' },
  { quote: 'A referral reward we could share with friends would be a nice extra when we recommend a local spot.', name: 'Daniel M.', location: 'Connecticut', tint: '#7C3AED' },
  { quote: 'Seeing my progress in one place, with a reward to look forward to after each visit, feels thoughtful.', name: 'Sophia T.', location: 'New York', tint: '#0EA5E9' },
];

/**
 * "Why it works" — illustrative customer voices (not real reviews) on why a
 * small, visible reward brings regulars back. Clearly labelled as examples.
 */
export const ReviewsSection: React.FC<ReviewsSectionProps> = () => {
  return (
    <section className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE8E1] dark:bg-[#2D2D2D] border border-[#DDD9CE] dark:border-[rgba(228,193,116,0.3)]">
            <span className="text-xs font-bold tracking-wider text-[#111318] dark:text-[#E4C174] uppercase">Why it works</span>
          </div>
          <h2 className="mt-4 text-3xl sm:text-4xl font-heading font-black tracking-tight text-foreground">
            Small reward. Big reason to return.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-muted-foreground">
            The reward itself is modest. What matters is the nudge — a visible reason to come back to you instead of the shop down the street.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {REVIEWS.map((r, i) => (
            <figure
              key={i}
              className="rounded-3xl bg-card border border-border shadow-sm p-6 flex flex-col"
            >
              <div className="flex items-center justify-between">
                <Quote className="w-6 h-6" style={{ color: r.tint }} aria-hidden="true" />
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="w-3.5 h-3.5" style={{ color: r.tint }} fill={r.tint} />
                  ))}
                </div>
              </div>
              <blockquote className="mt-3 text-[15px] leading-relaxed text-foreground flex-1">
                "{r.quote}"
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center font-heading font-black text-white flex-shrink-0"
                  style={{ backgroundColor: r.tint }}
                >
                  {r.name.charAt(0)}
                </span>
                <span>
                  <span className="block text-sm font-bold text-foreground">{r.name}</span>
                  <span className="block text-xs text-muted-foreground">{r.location}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-6 text-xs text-subtle-foreground">Illustrative examples, not real customer reviews.</p>
      </div>
    </section>
  );
};
