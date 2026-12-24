# Credit Rupya website content folder

Collected on 24 December 2026 from creditrupya.com, IDFC FIRST Bank and public company directories.

**Start with TO-CONFIRM.md.** Nothing here is approved for publishing yet.

| Folder | What is inside | Copy to (Astro) |
|---|---|---|
| data/ | Site details, offers, banks, numbers, awards, FAQs, reviews | src/data/ |
| content/ | Homepage and About text, blog list, legal checklist | Use while writing pages |
| public/ | Images and old-to-new page redirects | public/ |

## How it maps to the build steps
1. **Collect:** done where public; the rest is in TO-CONFIRM.md
2. **Design the homepage:** content/homepage.md and public/images/logo/
3. **Build shared parts and homepage:** data/site.json, offers.json, banks.json, faqs.json
4. **Add other pages:** content/about.md, blog-topics.md, legal-pages.md
5. **Test and launch:** public/_redirects and the link checks in data/offers.json

## Safety switches
- Offers have readyToPublish: false
- Banks have showOnSite: false
- Numbers have approvedValue: null
Change these only after confirming, and have the site show only approved items.

## Image quality
Logos and photos were captured from the live site. They work for design and testing. Replace the Credit Rupya logo with the original vector file, and get bank logos from each bank's partner kit.

## Current site style
Logo: black. Fonts: Poppins and Montserrat style. Accent: blue. Navigation bar: dark grey.
