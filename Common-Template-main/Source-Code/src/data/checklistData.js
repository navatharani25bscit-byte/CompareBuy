// Checklist data for CompareBuy
export const SAMPLE_CLAUSES = [
  {
    id: 'risky-sub',
    label: 'Load Risky Subscription Clause',
    text:
      'By starting your trial, you agree to automatic annual renewal at the standard rate. ' +
      'To cancel, you must call our customer retention line between 9am and 4pm EST at least 30 days prior to renewal. ' +
      'All payments are non-refundable and subject to a $35 early termination fee. ' +
      'Any dispute shall be resolved exclusively by binding arbitration, and you waive class action rights. ' +
      'We reserve the right to modify these terms at any time without prior notice.',
  },
  {
    id: 'risky-market',
    label: 'Load Marketplace Return Clause',
    text:
      'Discounted items are sold as-is with no implied warranty. Opened electronics incur a 15% restocking fee ' +
      'and store credit only. Buyer pays all return shipping even for carrier issues. ' +
      'By completing checkout you consent to sharing contact details with our third-party marketing partners.',
  },
  {
    id: 'fair-store',
    label: 'Load Consumer-Friendly Policy',
    text:
      'Transparent pricing with zero hidden handling fees. You may return any item within 30 days for a full refund ' +
      'to your original payment method with no restocking fee. Subscriptions can be cancelled online in one click anytime. ' +
      'Covered by a 24-month manufacturer and statutory warranty.',
  },
];

export const CLAUSE_RULES = [
  {
    id: 'binding-arbitration',
    severity: 'high',
    title: 'Binding Arbitration / Class-Action Waiver',
    patterns: ['binding arbitration', 'arbitration', 'waive class action', 'class action'],
    explanation:
      'Limits your right to take disputes to public small-claims or civil courts and often prevents joining group lawsuits.',
    tip: 'Check if the agreement offers a 30-day written opt-out address or consider a seller with standard court remedies.',
  },
  {
    id: 'auto-renewal-trap',
    severity: 'high',
    title: 'Auto-Renewal / Phone-Only Cancellation Hurdle',
    patterns: ['automatic', 'auto-renew', 'auto renew', 'call our', 'retention line', '30 days prior'],
    explanation:
      'Combines recurring billing with friction-heavy cancellation hurdles—a classic subscription dark pattern.',
    tip: 'Prefer services with one-click online cancellation and clear pre-renewal email reminders.',
  },
  {
    id: 'non-refundable-exit-fee',
    severity: 'high',
    title: 'Non-Refundable Terms or Early Exit Penalty',
    patterns: ['non-refundable', 'nonrefundable', 'early termination fee', 'early exit', 'store credit only'],
    explanation:
      'Restricts cash refunds and adds financial penalties if a service fails to meet expectations.',
    tip: 'Verify statutory defect exceptions and avoid long lock-in contracts without a cooling-off window.',
  },
  {
    id: 'restocking-as-is',
    severity: 'medium',
    title: 'Restocking Fee or "As-Is" Warranty Disclaimer',
    patterns: ['restocking fee', 'as-is', 'no implied warranty', 'void warranty', 'third-party'],
    explanation:
      'Shifts inspection and defect risk onto the buyer through percentage deductions or broad warranty exclusions.',
    tip: 'Factor potential restocking fees into your comparison cost and know that statutory rights often override "as-is" disclaimers.',
  },
  {
    id: 'unilateral-changes',
    severity: 'medium',
    title: 'Unilateral Term Modification Without Notice',
    patterns: ['without prior notice', 'without notice', 'modify these terms at any time', 'sole discretion'],
    explanation:
      'Allows the seller to change pricing, policies, or service limits after you have already committed.',
    tip: 'Look for providers that commit to advance notice and penalty-free exit when material terms change.',
  },
  {
    id: 'data-sharing',
    severity: 'medium',
    title: 'Third-Party Data Sharing / Resale',
    patterns: ['marketing partners', 'third-party', 'data resale', 'sell your data'],
    explanation:
      'Authorizes sharing your personal purchase or usage data with outside advertisers or brokers.',
    tip: 'Check privacy settings for an opt-out toggle before completing account registration.',
  },
];

export const POSITIVE_SIGNALS = [
  {
    id: 'full-refund',
    title: 'Clear Refund & Return Protection',
    patterns: ['full refund', 'no restocking fee', 'original payment method'],
  },
  {
    id: 'easy-cancel',
    title: 'Frictionless Online Cancellation',
    patterns: ['one click', 'one-click', 'cancel online', 'anytime'],
  },
  {
    id: 'explicit-warranty',
    title: 'Explicit Multi-Month Warranty Coverage',
    patterns: ['24-month', 'statutory warranty', 'manufacturer', 'zero hidden'],
  },
];

export const PRE_BUY_CHECKLIST = [
  {
    id: 'total-cost',
    category: 'Pricing',
    label: 'Calculated true total cost (base price + mandatory fees + shipping + tax)',
    detail: 'Do not compare headline prices alone—check the final payment screen before confirming.',
  },
  {
    id: 'return-window',
    category: 'Returns',
    label: 'Verified return window, return shipping responsibility, and restocking fees',
    detail: 'Confirm whether refunds go to your original payment method or store credit.',
  },
  {
    id: 'warranty-terms',
    category: 'Warranty',
    label: 'Confirmed manufacturer + statutory warranty duration and exclusions',
    detail: 'Ensure the seller is an authorized retailer if brand warranty depends on it.',
  },
  {
    id: 'cancel-path',
    category: 'Subscriptions',
    label: 'Tested or located the exact cancellation path for any recurring plan',
    detail: 'Avoid trials that require phone calls or mailed notices to stop billing.',
  },
  {
    id: 'dispute-rights',
    category: 'Disputes',
    label: 'Checked for mandatory arbitration clauses and kept payment protection',
    detail: 'Pay with a method that supports dispute/chargeback protection for non-delivery.',
  },
  {
    id: 'privacy-check',
    category: 'Privacy',
    label: 'Reviewed account requirement and third-party data-sharing permissions',
    detail: 'Opt out of unnecessary marketing sharing during checkout.',
  },
  {
    id: 'evidence-saved',
    category: 'Records',
    label: 'Saved screenshots of product specs, checkout total, and advertised promises',
    detail: 'Dated screenshots are essential evidence if a seller alters a listing later.',
  },
];
