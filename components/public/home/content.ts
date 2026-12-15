/**
 * components/public/home/content.ts
 * The copy of the public home page, kept apart from the layout so it can be edited
 * (or translated) without touching components. Transcribed from the web
 * landing page screenshot, which was low resolution: proof-read it before
 * release, especially the pricing figures.
 */

export const HERO = {
  eyebrow: "E-invoicing for businesses registered for VAT in the UAE",
  title: "Issue your tax invoices the way the new UAE rules expect.",
  body: "Salina Tax Consultancy is where you write invoices and credit notes, send them as e-invoices, and see what happened to each one. It was made for owner-run firms and their accountants, so it does the few things you need and keeps out of the way.",
  cta: "Register for early access",
  secondary: "What setting up involves",
  /** Shown while GET /meta says the e-invoicing network is not live. */
  notice:
    "We are not connected to the e-invoicing network yet. You can register, add your company and customers and prepare invoices now; nothing is sent to the network or reported to the FTA until the connection is live.",
};

export const INVOICE_PREVIEW = {
  title: "Tax invoice",
  titleAr: "فاتورة ضريبية",
  number: "No. INV-2026-0042",
  date: "14 Dec 2026",
  from: {
    label: "Issuer",
    lines: ["Example Advisory Ltd", "Business Bay, Dubai", "TRN 100 0000 0000 003"],
  },
  to: {
    label: "To",
    lines: ["Vehicle Trading FZE", "Al Khan, Sharjah", "TRN 100 0000 0000 013"],
  },
  items: [
    { label: "Advisory services, December", amount: "4,000.00" },
    { label: "VAT return preparation", amount: "800.00" },
  ],
  totals: [
    { label: "Subtotal", value: "4,800.00" },
    { label: "VAT 5%", value: "240.00" },
  ],
  total: { label: "Total", value: "AED 5,040.00" },
};

export const FEATURES_TITLE = "What it does";
export const FEATURES = [
  {
    title: "Tax invoices and credit notes",
    body: "VAT is worked out line by line, in AED or a foreign currency, so the totals match what your customer sees. A credit note stays linked to the invoice it corrects.",
  },
  {
    title: "A clear status for every invoice",
    body: "Each invoice shows where it stands, from draft to delivered, and why when something is rejected. No guessing whether it went through.",
  },
  {
    title: "Invoices from your suppliers",
    body: "E-invoices addressed to your company arrive in one inbox, ready for you or your accountant to review.",
  },
  {
    title: "Room for your accountant",
    body: "Invite colleagues and your accountant, each with the access they need and no more.",
  },
  {
    title: "Your records stay yours",
    body: "Download your records whenever you like. Every change is kept in an audit log.",
  },
];

export const STEPS_TITLE = "Getting started";
export const STEPS_INTRO =
  "Have your VAT number and your business address to hand. Most people are done in a few minutes.";
export const STEPS = [
  {
    title: "Register your company",
    body: "Add your legal name, address and the TRN of your VAT registration.",
  },
  {
    title: "Appoint the accredited provider",
    body: "Our Accredited Service Provider partner sends your invoices to the network. We guide you through the appointment.",
  },
  {
    title: "Add your customers",
    body: "Save each customer's details once, then pick them whenever you issue an invoice.",
  },
  {
    title: "Issue and send",
    body: "Check the totals, send the invoice, and follow its status from your dashboard.",
  },
];

export const PRICING_TITLE = "Pricing";
export const PRICING_INTRO =
  "Pending, in AED and excluding VAT. You can change plans whenever your volume changes.";
export const PLANS = ["Free", "Starter"] as const;
export const PRICING_ROWS: { label: string; values: [string, string] }[] = [
  { label: "Per month", values: ["AED 0", "AED 149"] },
  { label: "Documents included", values: ["10 a month", "50 a month"] },
  { label: "Each extra document", values: ["—", "AED 2 each"] },
  { label: "Legal entities", values: ["1", "3"] },
  { label: "Users", values: ["up to 2", "up to 5"] },
];
export const PRICING_NOTE = "Every plan has the dashboard, auditing and data export.";
export const PRICING_CTA = "Register interest";

export const FAQ_TITLE = "Questions people ask us";
export const FAQ = [
  {
    q: "What is e-invoicing in the UAE?",
    a: "Under the UAE's e-invoicing programme, businesses exchange invoices as structured electronic data through accredited service providers instead of PDFs or paper, and invoice data is reported to the Federal Tax Authority. The Ministry of Finance publishes the official rules and timeline.",
  },
  {
    q: "Are you an Accredited Service Provider (ASP)?",
    a: "No. Salina Tax Consultancy is e-invoicing software. Your invoices are exchanged on the UAE e-invoicing network and reported to the FTA by our accredited partner, an ASP accredited by the UAE Ministry of Finance, which you appoint as your ASP. We guide you through the appointment when you set up your account. Our connection to the partner is not live yet, so for now nothing is sent to the network.",
  },
  {
    q: "Can I receive e-invoices from my suppliers?",
    a: "Yes. Invoices addressed to your company arrive in a separate inbox where you and your accountant can review them and mark them as checked.",
  },
  {
    q: "Does Salina replace my accounting software?",
    a: "No. It covers issuing and receiving e-invoices and keeping their records. You can export your data and keep your books where you keep them today.",
  },
  {
    q: "Can I get my data out?",
    a: "Yes. You can request a full export of your records at any time from the dashboard.",
  },
  {
    q: "How is my data protected?",
    a: "Access is by password, with optional two-factor authentication. You can review and end your sessions from your account, and every change to your records is written to an audit log.",
  },
];

export const CTA = {
  title:
    "Get your company and customers set up now, so you are ready when e-invoicing applies to you.",
  button: "Register for early access",
};
