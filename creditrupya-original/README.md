# Copy of the current creditrupya.com

Copied on 24 December 2026. The files in `site/` are plain HTML, CSS and JavaScript, with no build step.

Run these in the main project folder:

```sh
npm install    # first time only
npm run dev    # opens the site at http://localhost:8805
```

To publish it to Cloudflare, run `npx wrangler deploy` in this folder.

Differences from the live site:

- The footer details come from `site/assets/data/site-info.json`, not the old server.
- The contact form opens the visitor's email app with the message filled in, because a static site cannot receive it.
- An empty, invisible link to an unrelated GPS tracker shop was removed from the Contact page.
- Images in the page code load from this copy, not from creditrupya.com.
- The header is one row: logo, menu and phone number. The social icons were removed from the top. The number comes from `mobNumber` in `site-info.json`; the pages also hold a fallback copy.
- The header is a rounded bar, and the home page opens with an about card beside the offers slider, with the arrows and a progress line below it. The colours are at the top of that part of `site/assets/css/custom.css`.
- The footer was redesigned. Its address, phone, email, social links and company name come from `site/assets/data/site-info.json`. Its phone and email links now work; on the live site they do not.
- The address was corrected to "2nd Floor, A-43/A, Patel Nagar, Ghaziabad, Uttar Pradesh 201001" in the footer and on the Contact page.
- Images below the first screen load lazily, and the banners load just before they are needed.
- The header menu and the review dots grow under the mouse, like the Mac Dock. The sizes and reach are at the top of `site/assets/js/cust/header-dock.js`.
- The client reviews move on every 4 seconds and loop. Moving the mouse along the dots shows each dot's review. The timing is under "Testimonial Slider" in `site/assets/js/main.js`.

Every push to `main` publishes `site/` to GitHub Pages (`.github/workflows/pages.yml`). Links in the pages have no leading `/`, so they also work under `/creditrupiya/`. Keep new links the same way.
