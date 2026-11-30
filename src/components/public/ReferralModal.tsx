import React, { useState } from 'react';
import { UserPlus, Share2, Check, Copy, X, Gift } from 'lucide-react';

/**
 * Referral popup, opened from the share bar on a member's loyalty card. Shows
 * the member's personal link (/card/:slug?ref=:memberId) and the benefit — when
 * a friend joins through it and makes their first visit, both earn a bonus
 * stamp. Mounted only while open (so hooks run cleanly).
 */
export const ReferralModal: React.FC<{
  onClose: () => void;
  origin: string;
  slug: string;
  memberId: string;
  referralCount: number;
  accent: string;
  rewardWord?: string;
}> = ({ onClose, origin, slug, memberId, referralCount, accent, rewardWord = 'stamp' }) => {
  const link = `${origin}/card/${slug}?ref=${encodeURIComponent(memberId)}`;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked: the link stays visible for a manual copy
    }
  };

  const share = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'Join & earn rewards',
          text: 'Join this rewards card with me — we both get a bonus on your first visit!',
          url: link,
        });
        return;
      }
    } catch {
      // user cancelled — fall through to copy
    }
    void copy();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full sm:max-w-sm bg-card border border-border rounded-t-3xl sm:rounded-3xl shadow-2xl z-10 max-h-[90vh] overflow-y-auto p-6 animate-in fade-in slide-in-from-bottom-4 sm:zoom-in-95 duration-150 text-left">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-white"
          style={{ backgroundColor: accent }}
        >
          <UserPlus className="w-6 h-6" />
        </div>
        <h3 className="mt-3 font-heading font-black text-xl text-foreground">Refer a friend, earn a {rewardWord}</h3>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          Share your personal link. When a friend joins and makes their first visit, you <strong className="text-foreground">both</strong> get a bonus {rewardWord}.
          {referralCount > 0 && (
            <span className="block mt-1 font-semibold text-foreground">You've already brought in {referralCount} 🎉</span>
          )}
        </p>

        {/* Benefit chips */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-border p-3 flex items-start gap-2">
            <Gift className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: accent }} />
            <span className="text-xs font-semibold text-foreground leading-snug">You get a {rewardWord} on their first visit</span>
          </div>
          <div className="rounded-2xl border border-border p-3 flex items-start gap-2">
            <Gift className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: accent }} />
            <span className="text-xs font-semibold text-foreground leading-snug">Your friend gets a {rewardWord} too</span>
          </div>
        </div>

        {/* Link */}
        <div className="mt-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Your link</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={link}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 min-w-0 px-3 py-2.5 rounded-xl border border-border bg-muted text-foreground text-xs font-mono focus:outline-none"
            />
            <button
              type="button"
              onClick={copy}
              aria-label="Copy link"
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-border font-bold text-sm text-foreground hover:bg-muted cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={share}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold shadow-md hover:-translate-y-0.5 transition-transform cursor-pointer"
          style={{ backgroundColor: accent }}
        >
          <Share2 className="w-4 h-4" />
          <span>Share my link</span>
        </button>
      </div>
    </div>
  );
};
