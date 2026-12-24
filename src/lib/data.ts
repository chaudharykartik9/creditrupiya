/**
 * The only place that reads src/data and decides what visitors may see.
 * Production hides unapproved items. Drafts mode shows them with `isDraft: true`.
 */
import { z } from 'astro/zod';
import aboutJson from '../data/about.json';
import awardsJson from '../data/awards.json';
import banksJson from '../data/banks.json';
import faqsJson from '../data/faqs.json';
import homepageJson from '../data/homepage.json';
import offersJson from '../data/offers.json';
import reviewsJson from '../data/reviews.json';
import siteJson from '../data/site.json';
import statsJson from '../data/stats.json';

export const showDrafts = import.meta.env.PUBLIC_SHOW_DRAFTS === 'true';

const link = z.object({ display: z.string(), href: z.string() });
const httpsUrl = z.string().regex(/^https:\/\/\S+$/, 'Must be a full https:// link');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the form YYYY-MM-DD');
const imagePath = z.string().startsWith('/src/assets/images/');

const siteSchema = z.object({
  brand: z.string(),
  domain: httpsUrl,
  legalName: z.string(),
  legalNameNote: z.string().nullable(),
  cin: z.string(),
  founders: z.array(z.string()),
  phone: link.extend({ href: z.string().startsWith('tel:') }),
  email: link.extend({ href: z.string().startsWith('mailto:') }),
  whatsapp: link.extend({ href: z.string().startsWith('https://wa.me/') }).nullable(),
  address: z.object({ line1: z.string(), city: z.string(), state: z.string(), pin: z.string() }),
  social: z.object({ facebook: httpsUrl, instagram: httpsUrl, x: httpsUrl }),
  grievanceOfficer: z.object({ name: z.string(), email: z.string(), phone: z.string() }).nullable(),
  navigation: z.array(z.object({ label: z.string(), href: z.string() })),
  footerDisclaimer: z.string(),
  footerDisclaimerStatus: z.string(),
});

const bankSchema = z.object({
  id: z.string(),
  name: z.string(),
  logo: imagePath,
  showOnSite: z.boolean(),
});

const cardSchema = z.object({
  id: z.string(),
  bank: z.string(),
  name: z.string(),
  bestFor: z.string(),
  filters: z.array(z.string()),
  joiningFee: z.string(),
  annualFee: z.string(),
  annualFeeWaiver: z.string().nullable(),
  needsFixedDeposit: z.boolean(),
  benefits: z.array(z.string()).max(3, 'Use up to 3 benefits'),
  applyUrl: httpsUrl,
  checkedOn: isoDate,
  readyToPublish: z.boolean(),
});

const loanSchema = z
  .object({
    id: z.string(),
    type: z.enum(['personal', 'home', 'business']),
    name: z.string(),
    bank: z.string().nullable(),
    interestRate: z.string().nullable(),
    processingFee: z.string().nullable(),
    loanAmount: z.string().nullable(),
    loanPeriod: z.string().nullable(),
    benefits: z.array(z.string()).max(3, 'Use up to 3 benefits'),
    applyUrl: httpsUrl.nullable(),
    checkedOn: isoDate.nullable(),
    readyToPublish: z.boolean(),
  })
  .refine((l) => !l.readyToPublish || (l.bank && l.applyUrl && l.checkedOn && l.interestRate && l.processingFee), {
    message: 'A loan that is ready to publish needs bank, interestRate, processingFee, applyUrl and checkedOn.',
  });

const approvable = { approved: z.boolean() };
const titled = z.object({ title: z.string(), text: z.string() });

const schemas = {
  about: z.object({
    intro: z.string(),
    history: z.array(z.object({ text: z.string(), ...approvable })),
    founders: z.array(z.object({ name: z.string(), role: z.string(), bio: z.string(), ...approvable })),
  }),
  awards: z.array(
    z.object({
      title: z.string(),
      givenBy: z.string(),
      awardedTo: z.string(),
      date: z.string().nullable(),
      image: imagePath,
      alt: z.string(),
      showOnSite: z.boolean(),
    }),
  ),
  faqs: z.array(z.object({ question: z.string(), answer: z.string(), status: z.string() })),
  homepage: z.object({
    hero: z.object({ headline: z.string(), text: z.string() }),
    banksHeading: z.string(),
    company: z.object({
      heading: z.string(),
      text: z.string(),
      products: z.array(titled.extend({ icon: z.enum(['card', 'person', 'home', 'business']), href: z.string().startsWith('/') })),
      roles: z.object({
        heading: z.string(),
        text: z.string(),
        groups: z.array(z.object({ title: z.string(), items: z.array(z.string()) })),
        safety: z.string(),
      }),
    }),
    offers: z.object({ heading: z.string(), text: z.string(), featuredIds: z.array(z.string()).max(4) }),
    steps: z.object({ heading: z.string(), items: z.array(titled) }),
    why: z.object({ heading: z.string(), items: z.array(titled) }),
    emi: z.object({ heading: z.string(), note: z.string() }),
    reviewsHeading: z.string(),
    awardsHeading: z.string(),
    faqHeading: z.string(),
    finalCta: z.object({ heading: z.string(), text: z.string() }),
  }),
  offers: z.object({ cards: z.array(cardSchema), loans: z.array(loanSchema) }),
  reviews: z.array(
    z.object({ name: z.string(), text: z.string(), consent: z.boolean(), showOnSite: z.boolean() }),
  ),
  stats: z.array(z.object({ id: z.string(), approvedValue: z.string().nullable(), claims: z.array(z.object({ value: z.string() })) })),
};

function parse<T extends z.ZodType>(file: string, schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Problem in src/data/${file}\n${problems}`);
  }
  return result.data;
}

export type Draftable<T> = T & { isDraft: boolean };
export type Bank = z.output<typeof bankSchema>;
export type Card = Draftable<z.output<typeof cardSchema> & { bankName: string }>;
export type Loan = Draftable<z.output<typeof loanSchema> & { bankName: string | null }>;

/** Text such as "[CONFIRM: …]" is an unanswered question, never public copy. */
const isPlaceholder = (text: string) => /\[[^\]]*\]|\bCONFIRM\b/.test(text);

function visible<T>(items: T[], isApproved: (item: T) => boolean, texts: (item: T) => string[] = () => []): Draftable<T>[] {
  return items
    .map((item) => ({ ...item, isDraft: !isApproved(item) || texts(item).some(isPlaceholder) }))
    .filter((item) => showDrafts || !item.isDraft);
}

export const site = parse('site.json', siteSchema, siteJson);
/** The registered name stays hidden until legalNameNote is cleared (set to null). */
export const legalNameIsDraft = site.legalNameNote !== null;
export const showLegalName = showDrafts || !legalNameIsDraft;
export const disclaimerIsDraft = /draft/i.test(site.footerDisclaimerStatus);
export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  [site.address.line1, site.address.city, site.address.state, site.address.pin].join(', '),
)}`;

const allBanks = parse('banks.json', z.array(bankSchema), banksJson);
const bankName = (id: string) => {
  const bank = allBanks.find((b) => b.id === id);
  if (!bank) throw new Error(`offers.json uses the bank "${id}", which is not in banks.json`);
  return bank.name;
};
export const banks = visible(allBanks, (b) => b.showOnSite);

const offers = parse('offers.json', schemas.offers, offersJson);
export const cards: Card[] = visible(
  offers.cards.map((c) => ({ ...c, bankName: bankName(c.bank) })),
  (c) => c.readyToPublish,
  (c) => [c.name, c.bestFor, c.joiningFee, c.annualFee, c.annualFeeWaiver ?? '', ...c.benefits],
);
export const loans: Loan[] = visible(
  offers.loans.map((l) => ({ ...l, bankName: l.bank ? bankName(l.bank) : null })),
  (l) => l.readyToPublish,
  (l) => [l.name, l.interestRate ?? '', l.processingFee ?? '', l.loanAmount ?? '', l.loanPeriod ?? '', ...l.benefits],
);

const home = parse('homepage.json', schemas.homepage, homepageJson);
export const homepage = {
  ...home,
  why: { ...home.why, items: visible(home.why.items, () => true, (i) => [i.title, i.text]) },
};
export const featuredCards = home.offers.featuredIds.flatMap((id) => cards.filter((c) => c.id === id));

export const faqs = visible(
  parse('faqs.json', schemas.faqs, faqsJson),
  // Brief: production hides FAQs with [CONFIRM] text. A draft status only adds the label in drafts mode.
  (f) => !showDrafts || f.status === 'approved',
  (f) => [f.question, f.answer],
);

export const awards = visible(parse('awards.json', schemas.awards, awardsJson), (a) => a.showOnSite);
export const reviews = visible(parse('reviews.json', schemas.reviews, reviewsJson), (r) => r.showOnSite && r.consent, (r) => [r.text]);

export const stats = parse('stats.json', schemas.stats, statsJson)
  .map((s) => ({
    id: s.id,
    isDraft: s.approvedValue === null,
    value: s.approvedValue ?? s.claims.map((c) => c.value).join(' / '),
  }))
  .filter((s) => showDrafts || (!s.isDraft && !isPlaceholder(s.value)));

const aboutData = parse('about.json', schemas.about, aboutJson);
export const about = {
  intro: aboutData.intro,
  history: visible(aboutData.history, (h) => h.approved, (h) => [h.text]),
  // Names come with no open question, so they always show. The bio waits for approval.
  founders: aboutData.founders.map((f) => ({
    ...f,
    isDraft: showDrafts && !f.approved,
    bio: showDrafts || (f.approved && !isPlaceholder(f.bio)) ? f.bio : '',
  })),
};
