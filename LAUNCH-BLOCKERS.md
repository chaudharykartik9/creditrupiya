# Still blocked before launch

Based on `creditrupya-content/TO-CONFIRM.md`, 24 December 2026. The README explains how to make each change.

## Must have

| What is needed | Effect on the live site until then |
|---|---|
| Approve each card's details and test its link. Links not yet verified: FIRST SWYP, FIRST Power+, Ashva and Mayura | No cards show. Credit Cards is a placeholder |
| Which card the HPCL link opens: FIRST Power or FIRST Power+ | FIRST Power+ must stay hidden |
| Whether new customers can use the Ashva and Mayura links, which say "upgrade" | Both must stay hidden |
| Whether IDFC FIRST Bank wants its new `idfcfirst.bank.in` address in links | Links are kept exactly as supplied |
| Which of the 11 banks are current partners, with permission to show each logo | The banks section is hidden |
| Customer number, with proof: 5 lakh or 1 lakh | No numbers show |
| Exact legal name from the incorporation certificate | Legal name and CIN are hidden |
| WhatsApp number | WhatsApp buttons are hidden. Call and Email are used |
| Grievance contact: name, email and phone | Not shown |
| Whether the service is free for customers | The FAQ and the homepage point are hidden |
| Whether you earn commission from banks | **The footer already says "We may earn a commission". Confirm it** |
| Lawyer-approved Privacy Policy, Terms and Conditions, and Terms of Use | All three are placeholders |

## Needed for full pages

| What is needed | Effect on the live site until then |
|---|---|
| Loan partners, rates, fees and links | All four loan pages are placeholders |
| How Parath Telecom is related | Three of the five awards are hidden |
| 3 to 5 real reviews with written consent | Reviews are hidden |
| Start year (2016 or 2017) and the number of offices | The company story is hidden |
| Approval of the founders' bios | Only their names and roles show |
| Text for the eight blog articles, fact-checked | The Blog is a placeholder |
| Text for Become a Partner | Placeholder |
| Original logo file (SVG, AI or PDF) and bank logos from partner kits | Logos captured from the old site are used |
| Original founder photos | No photos show |

## Please check these too

- **Seven FAQs already show on the live site with "draft" status.** Read them all. One promises that your team never asks for an OTP, PIN or CVV, and your notes ask you to confirm the team follows this.
- The BOSCO-UNHCR certificate, which is set to show, is made out to "Mr. **Amber** Gupta, HR of Square Ring Enterprises". Your files say "**Ambar**" and "Co-Founder".
- That certificate gives the PIN code as **201003**. `site.json` says **201001**. The website uses 201001.
- `generalApplyUrl` in `offers.json` is not used, because it is unverified and not tied to a card.
