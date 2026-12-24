# Credit Rupya website

A static website built with Astro and Tailwind CSS. There is no backend, database or CMS: you edit files, then build.

**Before launch, read [LAUNCH-BLOCKERS.md](LAUNCH-BLOCKERS.md).**

## Run it

You need Node.js 22.23.4 or newer.

```sh
npm install
npm run dev           # what visitors see
npm run dev:drafts    # the same site with unapproved items, labelled "Draft"
```

Open http://localhost:4321.

| Command | What it does |
|---|---|
| `npm run build` | Production build in `dist/` |
| `npm run build:drafts` | Drafts build in `dist-drafts/`, for review only |
| `npm run verify` | Type check, EMI tests, production build and site checks. Run this before every deploy |
| `npm run check:site` | Checks `dist/` for broken links, changed application links, draft text and missing SEO tags |

## How approval works

`PUBLIC_SHOW_DRAFTS` controls what shows. It is `false` unless you set it, so unapproved items stay hidden in production. `npm run dev:drafts` and `npm run build:drafts` set it to `true`.

All content is in `src/data/`. A mistake in one of these files stops the build and names the field to fix.

| To publish | Edit | Change |
|---|---|---|
| A credit card or loan | `offers.json` | `readyToPublish` to `true` |
| A bank logo | `banks.json` | `showOnSite` to `true` |
| An award | `awards.json` | `showOnSite` to `true` |
| A number | `stats.json` | `approvedValue` to the exact text to show, such as `"Over 1 lakh customers"` |
| The company story or a founder's bio | `about.json` | `approved` to `true` |
| "Free for customers" | `homepage.json` | Replace the text in [brackets] |
| An FAQ | `faqs.json` | Replace any text in [brackets]. Set `status` to `"approved"` to remove its Draft label |
| The registered company name and CIN | `site.json` | Correct `legalName`, then set `legalNameNote` to `null` |
| The disclaimer | `site.json` | Set `footerDisclaimerStatus` to `"approved"` to remove its Draft label |

Text containing `CONFIRM` or [brackets] never shows in production. Sections with nothing to show disappear. Pages with nothing to show become a placeholder, are hidden from search engines and leave the sitemap. They return by themselves once something is approved.

**FAQs and the disclaimer already show in production** even though their status is still "draft". To hide an FAQ, delete it.

### WhatsApp and grievance contact

Both are `null` in `site.json`. Add them in this form, and the WhatsApp buttons appear across the site:

```json
"whatsapp": { "display": "+91 XXXXX XXXXX", "href": "https://wa.me/91XXXXXXXXXX" },
"grievanceOfficer": { "name": "…", "email": "…", "phone": "+91 …" }
```

### Customer reviews

Add reviews to `reviews.json`. Each needs written consent:

```json
[{ "name": "…", "text": "…", "consent": true, "showOnSite": true }]
```

## Edit offers

Cards and loans are in `src/data/offers.json`.

- Copy `applyUrl` exactly as the bank gives it, including every `utm` part.
- Update `checkedOn` each time you check the details with the bank. Visitors see this date.
- Set `needsFixedDeposit` to `true` when the card needs a fixed deposit.
- `filters` sets the filter buttons on the Credit Cards page. Reuse the same words to group cards.
- Use up to 3 `benefits`.
- `bank` must match an `id` in `banks.json`.
- Choose the homepage cards with `featuredIds` in `homepage.json`.
- A loan needs `bank`, `interestRate`, `processingFee`, `applyUrl` and `checkedOn` before it can be published.

`npm run check:site` compares application links with the original files in `creditrupya-content/`. If a bank gives you a new link, update it in both places.

## Add a blog post

1. Create a file in `src/content/blog/`. The file name becomes the address, so `my-post.md` is `/blog/my-post`. Files for the eight existing topics are already there, without their text.
2. Start it like this:

   ```md
   ---
   title: "What is a Credit Card?"
   description: "One sentence for search results."
   publishedOn: 2027-01-15
   approved: true
   ---

   Write the article here. Use ## for headings.
   ```

3. Leave `approved: false` until the facts have been checked.

## Add the legal pages

Paste the lawyer-approved text into `privacy.md`, `terms.md` and `terms-of-use.md` in `src/content/legal/`. Then add `effectiveFrom: 2027-01-15` and set `approved: true`.

The Become a Partner page has no content yet. Its text is in `src/pages/become-a-partner.astro`. Remove `noindex` there when it is ready.

## Images

Images are in `src/assets/images/` and are resized during the build. To replace one, keep its file name, or update its path in the data file. `public/og-image.png` (1200 × 630) appears when a page is shared.

## Deploy to Cloudflare

**From GitHub or GitLab:** in the Cloudflare dashboard, create a Worker from the repository. Use `npm run verify` as the build command and `npx wrangler deploy` as the deploy command.

**From your computer:**

```sh
npm run verify
npx wrangler login    # first time only
npx wrangler deploy
```

Then add `www.creditrupya.com` as a custom domain on the Worker, and redirect `creditrupya.com` to it. Do not set `PUBLIC_SHOW_DRAFTS` on the production site.

- `public/_redirects` sends the old page addresses to the new ones.
- `public/_headers` holds the security rules. They block all third-party scripts, so any future analytics or chat tool needs a change there.
