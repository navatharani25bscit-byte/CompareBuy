export const LEGAL_RIGHTS_TOPICS = [
  {
    id: 'warranty-vs-guarantee',
    category: 'Warranties & Defects',
    title: 'Statutory Warranty vs. Extended Protection Plans',
    summary:
      'Retailers often push paid extended warranties even when goods are already protected by statutory implied warranties of merchantability.',
    keyPoints: [
      'Implied warranties require products to work as expected for a reasonable lifespan—even if a store posts "No Warranty".',
      'Sellers generally cannot void a manufacturer warranty merely because you used compatible third-party parts or an independent repair shop.',
      'Always check what an extended plan excludes (accidental damage, battery wear, shipping costs) before paying extra.',
    ],
    redFlags: [
      '"Warranty void if seal broken" stickers or mandatory brand-only consumables',
      'Pre-selected protection plans added automatically in the shopping cart',
    ],
    actionStep:
      'Save your invoice and product serial number; cite statutory defect rights in writing if a seller refuses repair within a reasonable period.',
  },
  {
    id: 'drip-pricing-hidden-fees',
    category: 'Pricing Transparency',
    title: 'Drip Pricing & Hidden Checkout Surcharges',
    summary:
      'Drip pricing advertises an attractive headline price and reveals mandatory processing, platform, or handling fees only at the final checkout step.',
    keyPoints: [
      'Compare the "all-in effective price" (base price + mandatory fees + shipping + taxes), not the banner price.',
      'Mandatory fees that cannot be opted out of should be disclosed upfront in transparent pricing rules.',
      'Screenshot the initial cart price and the final checkout breakdown if unexpected fees appear.',
    ],
    redFlags: [
      'Vague "convenience", "admin", or "regulatory recovery" fees added on the payment screen',
      'Countdown timers pressuring you to pay before reading the total breakdown',
    ],
    actionStep:
      'Use CompareBuy’s True Total Cost view to rank offers by total payable amount rather than headline discounts.',
  },
  {
    id: 'dark-patterns-subscriptions',
    category: 'Digital Contracts',
    title: 'Dark Patterns & Subscription Cancellation Traps',
    summary:
      'Manipulative UI designs trick buyers into recurring billing, sneak add-ons into carts, or make cancelling vastly harder than signing up.',
    keyPoints: [
      'Click-to-cancel principles hold that cancelling a subscription should be as simple as subscribing.',
      'Free trials that auto-convert into annual charges require clear pre-billing disclosure of renewal date and amount.',
      'Pre-checked boxes for add-on services or newsletters are a classic deceptive consent pattern.',
    ],
    redFlags: [
      'Requiring a phone call or mailed letter to cancel an online-only subscription',
      'Confirm-shaming buttons (e.g., "No thanks, I prefer paying full price")',
    ],
    actionStep:
      'Use virtual cards or calendar reminders 7 days before trial end, and keep screenshots of cancellation confirmations.',
  },
  {
    id: 'returns-refunds',
    category: 'Returns & Refunds',
    title: 'Return Windows, Restocking Fees & Store Credit',
    summary:
      'While voluntary return policies vary by store, defective or misrepresented goods carry stronger legal remedies than simple change-of-mind returns.',
    keyPoints: [
      'Distinguish between "change of mind" returns (governed by store policy) and "defective / not as described" returns (governed by consumer law).',
      'A "Final Sale" or "Store Credit Only" tag typically does not waive your right to a refund for damaged, counterfeit, or materially misdescribed items.',
      'High restocking fees (10–25%) can erase any apparent discount from a cheaper third-party marketplace seller.',
    ],
    redFlags: [
      'Restocking fees exceeding 10% on unopened or defective goods',
      'Return shipping cost borne by the buyer even when the seller sent the wrong item',
    ],
    actionStep:
      'Inspect deliveries immediately, document unboxing flaws with photos, and submit written return requests within the window.',
  },
  {
    id: 'arbitration-disputes',
    category: 'Dispute Resolution',
    title: 'Mandatory Arbitration, Chargebacks & Consumer Forums',
    summary:
      'Fine-print terms often include binding arbitration clauses and class-action waivers that restrict how disputes are heard in court.',
    keyPoints: [
      'Look for an arbitration opt-out clause—many contracts allow written opt-out within 30 days of purchase.',
      'If a seller fails to deliver or charges unauthorized fees, credit card chargebacks provide strong time-bound buyer protection.',
      'Consumer protection portals and small-claims tribunals offer low-cost escalation without hiring a lawyer.',
    ],
    redFlags: [
      'Unilateral "we may change these terms at any time without notice" clauses',
      'Short 7-day contractual limits attempting to bar legitimate defect claims',
    ],
    actionStep:
      'Send a concise written notice to customer support first; if unresolved in 14 days, escalate to your payment provider or consumer protection agency.',
  },
  {
    id: 'data-privacy-iot',
    category: 'Data & Privacy',
    title: 'Connected Devices & Mandatory Account Terms',
    summary:
      'Smart appliances and apps increasingly require accounts, telemetry consent, and broad data-sharing rights just to operate basic hardware.',
    keyPoints: [
      'Check whether basic physical features work offline if the vendor shuts down its cloud servers.',
      'Review whether the privacy policy permits selling or sharing usage data with third-party brokers.',
      'Prefer products offering clear data deletion and local-only operation modes.',
    ],
    redFlags: [
      'Requiring location, contacts, or continuous telemetry for an offline appliance',
      'Broad "commercial affiliate sharing" with no opt-out toggle',
    ],
    actionStep:
      'Opt out of personalized ad sharing during setup and check product lifecycle software-support commitments.',
  },
];

export const LEGAL_DISCLAIMER =
  'Educational Notice: All consumer rights summaries, complaint guidance, fairness scores, and policy scans on CompareBuy – Legal Awareness are provided strictly for general consumer education and informational awareness. They do not constitute formal legal advice. For specific legal disputes or representation, consult a qualified advocate, legal aid clinic, or official consumer dispute redressal commission.';

export const INDIA_CONSUMER_RIGHTS = [
  {
    id: 'right-to-safety',
    number: '01',
    title: 'Right to Safety',
    actRef: 'Consumer Protection Act, 2019 · Section 2(9)(i)',
    simpleSummary:
      'You have the right to be protected against goods and services that are hazardous to life, health, or property.',
    everydayExample:
      'Electrical appliances, helmets, pressure cookers, and packaged foods should carry valid quality certifications (such as ISI, BIS, or FSSAI marks) and clear safety instructions.',
    whatToCheck: [
      'Check BIS / ISI / FSSAI certification marks and expiry dates before purchasing.',
      'Avoid unsealed, damaged, or unlabelled electrical and food products.',
    ],
  },
  {
    id: 'right-to-information',
    number: '02',
    title: 'Right to Information',
    actRef: 'Consumer Protection Act, 2019 · Section 2(9)(ii)',
    simpleSummary:
      'You have the right to know the exact quality, quantity, potency, purity, standard, and total price of goods or services before you buy.',
    everydayExample:
      'Sellers must clearly show MRP, net weight/quantity, GST breakdown, warranty terms, and cancellation rules—without hiding mandatory fees until checkout.',
    whatToCheck: [
      'Compare total payable amount (unit price + GST - discount) and net quantity.',
      'Demand a proper tax invoice showing seller name, bill number, and itemized charges.',
    ],
  },
  {
    id: 'right-to-choice',
    number: '03',
    title: 'Right to Choice',
    actRef: 'Consumer Protection Act, 2019 · Section 2(9)(iii)',
    simpleSummary:
      'You have the right to access a variety of goods and services at fair, competitive prices without forced bundling or pressure tactics.',
    everydayExample:
      'A retailer cannot force you to buy an expensive extended warranty, cover, or filter subscription just to purchase the main product at its normal price.',
    whatToCheck: [
      'Watch out for pre-ticked add-ons or "mandatory" accessories in online carts.',
      'Compare unit prices across multiple shops using CompareBuy before deciding.',
    ],
  },
  {
    id: 'right-to-be-heard',
    number: '04',
    title: 'Right to Be Heard',
    actRef: 'Consumer Protection Act, 2019 · Section 2(9)(iv)',
    simpleSummary:
      'You have the right to voice complaints about defective goods, poor services, or unfair billing—and be assured your grievance will be considered seriously.',
    everydayExample:
      'Companies, marketplaces, and service providers must provide responsive grievance redressal channels and acknowledge written complaints with a ticket or reference number.',
    whatToCheck: [
      'Save written emails, chat transcripts, and grievance ticket IDs.',
      'Escalate unresolved seller complaints to the National Consumer Helpline (1915).',
    ],
  },
  {
    id: 'right-to-seek-redressal',
    number: '05',
    title: 'Right to Seek Redressal',
    actRef: 'Consumer Protection Act, 2019 · Section 2(9)(v)',
    simpleSummary:
      'You have the right to seek fair settlement against unfair trade practices, overcharging, or defective products—including repair, replacement, refund, or compensation.',
    everydayExample:
      'If a shop refuses to refund or replace a genuinely defective product within warranty, you can seek redressal through District, State, or National Consumer Commissions online via e-Jagriti.',
    whatToCheck: [
      'Keep your original bill, receipt image, warranty card, and defect photos safe in My Records.',
      'Send a clear written notice to the seller stating the remedy you seek.',
    ],
  },
  {
    id: 'right-to-education',
    number: '06',
    title: 'Right to Consumer Education',
    actRef: 'Consumer Protection Act, 2019 · Section 2(9)(vi)',
    simpleSummary:
      'You have the right to acquire the knowledge and skills needed to be an informed, alert shopper throughout your life.',
    everydayExample:
      'Knowing how to spot dark patterns, verify GST bills, check MRP rules, and verify statutory warranties helps prevent disputes before money is spent.',
    whatToCheck: [
      'Review CompareBuy’s pre-buy checklist and fine-print scanner before major purchases.',
      'Follow official awareness campaigns such as Jago Grahak Jago.',
    ],
  },
];

export const COMPLAINT_GUIDANCE_PROBLEMS = [
  {
    id: 'overcharging',
    category: 'Pricing Violation',
    title: 'Overcharging & Hidden Checkout Fees',
    description:
      'Charging more than the printed Maximum Retail Price (MRP), adding undisclosed service/handling fees at the final billing step, or refusing advertised discounts.',
    lawfulSteps: [
      'Point out the printed MRP or advertised offer price politely and request a corrected bill immediately.',
      'If paid via card or UPI under protest, preserve the itemized bill showing the excess charge.',
      'Submit a written grievance to the store/platform customer support requesting refund of the overcharged difference.',
      'If unresolved, lodge a complaint on the National Consumer Helpline (1915 / consumerhelpline.gov.in) or Legal Metrology / Consumer Commission.',
    ],
    requiredDocuments: [
      'Original bill / tax invoice showing the charged price',
      'Photo of printed MRP label or screenshot of advertised price',
      'UPI / card payment receipt or bank statement',
      'Copy of written email/chat complaint to the seller',
    ],
  },
  {
    id: 'defective-products',
    category: 'Product Quality',
    title: 'Defective or Substandard Products',
    description:
      'Receiving damaged, non-working, counterfeit, or unsafe goods—or facing repeated failures during the warranty period where the seller delays repair or replacement.',
    lawfulSteps: [
      'Stop using the defective item if it poses a safety hazard and photograph/video the defect right away.',
      'Notify the seller or authorized service centre in writing within the return or warranty window, requesting repair, replacement, or refund.',
      'Record every job sheet, service ticket number, and repair attempt date.',
      'If the seller refuses lawful remedy, escalate via National Consumer Helpline or file an online consumer complaint on e-Jagriti (e-jagriti.gov.in).',
    ],
    requiredDocuments: [
      'Purchase bill / invoice with serial or model number',
      'Warranty card or terms PDF saved at purchase',
      'Clear photos/videos of the defect and packaging',
      'Service centre job sheets and email/chat refusal screenshots',
    ],
  },
  {
    id: 'misleading-ads',
    category: 'Unfair Trade Practice',
    title: 'Misleading Advertisements & Dark Patterns',
    description:
      'False claims about product specifications, fake "original" prices, bait-and-switch offers, pre-checked cart add-ons, or subscription traps that make cancellation difficult.',
    lawfulSteps: [
      'Capture dated screenshots or screen recordings of the advertisement, product specification page, and checkout flow.',
      'Cancel any unwanted recurring mandate directly through your bank/UPI autopay settings if the seller hides the cancel button.',
      'Send a written refund/cancellation notice citing the misleading representation.',
      'Report deceptive ads or dark patterns to the Central Consumer Protection Authority (CCPA) via the National Consumer Helpline.',
    ],
    requiredDocuments: [
      'Screenshots/recordings of the misleading ad or product claim',
      'Order confirmation email and checkout price breakdown',
      'Evidence comparing advertised claim vs actual product delivered',
      'Cancellation request logs and payment deduction alerts',
    ],
  },
  {
    id: 'incorrect-billing',
    category: 'Billing & Tax Integrity',
    title: 'Incorrect Billing, Wrong GST, or Bill Refusal',
    description:
      'Billing for unpurchased items, applying incorrect GST rates, charging GST without a valid GSTIN, or refusing to issue an itemized bill or receipt.',
    lawfulSteps: [
      'Verify quantity, unit price, discount, GST amount, and final total at the counter before leaving (or log them in CompareBuy).',
      'Insist on a printed or digital itemized invoice with the seller’s name, bill number, and tax breakup.',
      'Ask the seller in writing to issue a revised credit note / corrected invoice if calculation or GST errors exist.',
      'If the seller refuses a bill or over-collects tax, keep payment proof and report the issue via National Consumer Helpline or GST grievance channels.',
    ],
    requiredDocuments: [
      'Copy of the disputed bill or provisional slip',
      'UPI / card / wallet transaction reference showing exact amount debited',
      'Itemized price tags or shelf pricing evidence',
      'Seller details (shop name, address, GSTIN if printed)',
    ],
  },
];

export const LEGAL_RESOURCES = [
  {
    id: 'nch-portal',
    badge: 'Toll-Free 1915 · Official Helpline',
    title: 'National Consumer Helpline (NCH)',
    organization: 'Department of Consumer Affairs, Government of India',
    description:
      'Primary national portal and toll-free helpline (1915 or 1800-11-4000) to register consumer grievances before formal litigation, track complaint status, and get guidance.',
    url: 'https://consumerhelpline.gov.in/',
    highlights: [
      'Online grievance registration & real-time docket tracking',
      'Pre-litigation mediation with thousands of convergence partner companies',
      'Toll-free helpline: 1915 (available across India)',
    ],
  },
  {
    id: 'cpa-2019',
    badge: 'Statutory Law · India Code',
    title: 'Consumer Protection Act, 2019',
    organization: 'Ministry of Law and Justice / India Code',
    description:
      'Official repository hosting the full text of the Consumer Protection Act, 2019—defining consumer rights, unfair trade practices, e-commerce rules, product liability, and Consumer Commissions.',
    url: 'https://www.indiacode.nic.in/handle/123456789/15256',
    highlights: [
      'Covers both offline retail and online e-commerce purchases',
      'Establishes District, State, and National Consumer Commissions',
      'Introduces product liability and Central Consumer Protection Authority (CCPA)',
    ],
  },
  {
    id: 'ejagriti-portal',
    badge: 'Online Consumer Complaint Portal',
    title: 'e-Jagriti Consumer Complaint & Commission Portal',
    organization: 'Department of Consumer Affairs / NIC',
    description:
      'Official unified online portal (successor to e-Daakhil / CONFONET) enabling consumers to file complaints digitally, pay fees, track notices, and attend virtual hearings before District, State, and National Consumer Commissions.',
    url: 'https://e-jagriti.gov.in/',
    highlights: [
      'Paperless online filing of consumer complaints and supporting bills',
      'Case status tracking, electronic notices, and virtual hearings',
      'Connects District, State, and National Consumer Commissions across India',
    ],
  },
  {
    id: 'jagograhakjago-portal',
    badge: 'Consumer Awareness Campaign',
    title: 'Jago Grahak Jago Portal',
    organization: 'Department of Consumer Affairs, Government of India',
    description:
      'Official public consumer awareness portal publishing practical advisories on MRP rules, misleading advertisements, dark patterns, e-commerce rights, and safe purchasing practices.',
    url: 'https://jagograhakjago.gov.in/',
    highlights: [
      'Easy-to-read advisories and alerts on common marketplace frauds',
      'Guidance on helpline channels and consumer rights awareness',
      'Covers e-commerce, telecom, banking, and retail disputes',
    ],
  },
  {
    id: 'doca-india',
    badge: 'Ministry Portal & Rules',
    title: 'Department of Consumer Affairs (DoCA)',
    organization: 'Ministry of Consumer Affairs, Food & Public Distribution',
    description:
      'Official government portal publishing Consumer Protection Rules, E-Commerce Guidelines, Dark Patterns prevention guidelines, and Legal Metrology (MRP) notifications.',
    url: 'https://consumeraffairs.gov.in/',
    highlights: [
      'Publishes guidelines on misleading ads and dark patterns',
      'Provides Legal Metrology (packaged commodities / MRP) notices',
      'Links to official consumer commissions and awareness advisories',
    ],
  },
  {
    id: 'ncdrc-india',
    badge: 'Apex Commission',
    title: 'National Consumer Disputes Redressal Commission (NCDRC)',
    organization: 'Government of India · Consumer Adjudication',
    description:
      'Official portal for the apex consumer commission in India, offering cause lists, judgments, fee schedules, and links to State and District Commissions.',
    url: 'https://ncdrc.nic.in/',
    highlights: [
      'Browse consumer commission judgments and precedents',
      'Check pecuniary jurisdiction and filing fee rules',
      'Directory of State and District Consumer Commissions',
    ],
  },
];
