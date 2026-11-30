/**
 * Types for Loyalty Engine, QR Studio & Customer CRM.
 * Scoped to active business workspaces.
 */

export type LoyaltyProgramType = 'stamp_card' | 'visit_reward' | 'points_program';

export type LoyaltyProgramStatus = 'active' | 'paused';

/** Whether a contact field is collected on the self sign-up form, and if it is mandatory. */
export type EnrollmentFieldRule = 'required' | 'optional' | 'off';

/**
 * Which contact details the business owner asks customers for when they join
 * via the counter QR code. Name is always required. At least one of mobile or
 * email must be 'required' (enforced in the editor and on self sign-up).
 */
export interface EnrollmentConfig {
  mobile: EnrollmentFieldRule;
  email: EnrollmentFieldRule;
}

export const DEFAULT_ENROLLMENT: EnrollmentConfig = { mobile: 'required', email: 'optional' };

/** One slice of the optional "spin the wheel" game shown on the public card page. */
export interface SpinWheelSection {
  id: string;
  /** The reward on this slice, e.g. "10% off" or "Better luck next time". */
  label: string;
  /** Relative chance weight (0–100) the shop owner sets. Normalised across slices. */
  probability: number;
  /** Slice fill colour. */
  color: string;
}

/** Optional gamified reward wheel, configured per business by the shop owner. */
export interface SpinWheelConfig {
  enabled: boolean;
  /** 3 to 8 slices. */
  sections: SpinWheelSection[];
}

/** Palette used to colour new wheel slices. */
export const SPIN_WHEEL_COLORS = ['#3027F5', '#E8426E', '#16A34A', '#F97316', '#0EA5E9', '#7C3AED', '#E4C174', '#DC2626'];

/** The default wheel a shop starts from: three equal-chance slices. */
export const DEFAULT_SPIN_SECTIONS: SpinWheelSection[] = [
  { id: 'sec_a', label: '10% off', probability: 33, color: SPIN_WHEEL_COLORS[0] },
  { id: 'sec_b', label: 'Free add-on', probability: 33, color: SPIN_WHEEL_COLORS[1] },
  { id: 'sec_c', label: 'Better luck next time', probability: 34, color: SPIN_WHEEL_COLORS[2] },
];

export interface LoyaltyProgramConfig {
  id: string;
  businessId: string;
  name: string;
  type: LoyaltyProgramType;
  stampsRequired: number; // 5, 6, 8, 10, or 12
  rewardDescription: string;
  rewardExpiry?: string; // e.g. "Never expires"
  terms?: string;
  accentColor: string;
  status: LoyaltyProgramStatus;
  /** Contact fields the self sign-up form collects. Falls back to DEFAULT_ENROLLMENT. */
  enrollment?: EnrollmentConfig;
  /** Optional spin-the-wheel game. Absent/disabled means no game is shown. */
  spinWheel?: SpinWheelConfig;
  createdAt: string;
  updatedAt: string;
}

export type StampRequestStatus = 'pending' | 'approved' | 'declined';

/**
 * A customer standing at the counter asking for a stamp. Created (unauthenticated)
 * from the customer's live card page and resolved by a staff member in the dashboard.
 * Lives at businesses/{bizId}/stampRequests/{id}; the id is unguessable so the
 * customer can watch their own request without being able to list others'.
 */
export interface StampRequest {
  id: string;
  businessId: string;
  memberId: string; // the customer's id (also their memberCard id)
  customerName: string;
  status: StampRequestStatus;
  source: 'qr_scan' | 'button';
  requestedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  /** Set when approved: the stamp balance after the stamp landed, and whether it unlocked a reward. */
  resultBalance?: number;
  rewardUnlocked?: boolean;
}

export type CustomerStatus = 'active' | 'archived';

export interface CustomerReward {
  id: string;
  rewardDescription: string;
  unlockedAt: string;
  isRedeemed: boolean;
  redeemedAt?: string;
  redeemedByStaff?: string;
  voucherCode: string;
}

export interface CustomerRecord {
  id: string;
  businessId: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  enrolledAt: string;
  lastVisitAt?: string;
  totalVisits: number;
  currentStamps: number; // progress towards next reward (0 to stampsRequired - 1)
  lifetimeStamps: number;
  rewards: CustomerReward[];
  status: CustomerStatus;
  notes?: string;
  marketingConsent?: {
    email: boolean;
    sms: boolean;
    consentDate?: string;
  };
  /** Set when this member joined via another member's referral link (that member's id). */
  referredBy?: string;
  /** True once the referrer has been paid their one-time bonus for this member's first visit. */
  referralRewarded?: boolean;
  /** How many members this customer has successfully referred (earned a bonus for). */
  referralCount?: number;
}

export type LoyaltyEventType =
  | 'stamp_issued'
  | 'reward_unlocked'
  | 'reward_redeemed'
  | 'customer_enrolled'
  | 'referral_bonus'
  | 'program_updated';

export interface LoyaltyEvent {
  id: string;
  businessId: string;
  locationId?: string;
  customerId?: string;
  customerName?: string;
  programId?: string;
  type: LoyaltyEventType;
  timestamp: string;
  staffIdentifier: string; // e.g. "Counter PIN 4821" or "Alex Merchant"
  stampsIssued?: number;
  rewardDescription?: string;
  voucherCode?: string;
  idempotencyKey?: string;
  details: string;
}

export type QrDestinationType =
  | 'loyalty_enrollment' // e.g. Customer digital wallet enrollment page
  | 'business_landing'   // e.g. Storefront homepage or industry landing
  | 'counter_display';   // e.g. Counter QR standee / info sheet

export interface QrCodeDefinition {
  id: string;
  businessId: string;
  locationId?: string;
  name: string;
  displayLabel?: string;
  destinationType: QrDestinationType;
  targetUrl: string;
  previewUrl: string;
  status: 'active' | 'disabled';
  createdAt: string;
  updatedAt: string;
}
