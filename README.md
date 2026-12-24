# IT Security Now (ITSN) — Website

Static marketing site for IT Security Now, live at **https://itsecuritynow.com/**.

A preview copy also runs on Vercel at https://itsecurity-five.vercel.app/. Its pages point search engines to itsecuritynow.com, so Google treats itsecuritynow.com as the real site.

- **Main site:** real pages, each with its own URL, title, description and canonical tag:
  `/` (Home), `/staff-augmentation/`, `/security/`, `/voice-data/`, `/about/`, `/contact/`, `/privacy/`,
  plus two security service pages linked from `/security/` and every footer: `/hipaa-risk-assessment/` and
  `/healthcare-managed-security-services/` (the service page; the blog guide of the same name lives under `/blog/` and links to it).
  Old one-page links such as `/#security` forward to the matching page (`ROUTES` in `script.js`).
- **Blog:** separate static pages under `/blog/`.

No build step and no dependencies (fonts load from Google Fonts).

## Files
| Path | What it is |
|---|---|
| `index.html` | Home page |
| `<service>/index.html` | One folder per service page (`about/`, `staff-augmentation/`, `security/`, `voice-data/`, `contact/`). Each repeats the header and footer, so a menu change must be made in every page, including the blog pages |
| `styles.css` | All styling and responsive rules (shared by the blog) |
| `script.js` | Old-link forwarding, mobile menu, contact form submission, Analytics events (used by the home and service pages) |
| `blog/index.html` | Blog listing page |
| `blog/<slug>/index.html` | One folder per article |
| `assets/logos/` | Official logo files (SVG + PNG) — see [assets/logos/README.md](assets/logos/README.md) |
| `sitemap.xml`, `robots.txt` | For search engines |
| `.htaccess` | Live-host settings: `www` redirect, old-address redirects and the security headers (ignored by Vercel). If you add an outside service such as a booking tool, chat widget or video, add its address to the `Content-Security-Policy` line or the browser will block it |

## Header menu
The menu is **Services ▾ · About · Blog · Contact · Start Assessment**, identical on every page.
- **Services** is a dropdown (hover or click on desktop; a tap-to-expand section in the phone menu). It lists each service as a bold name with a one-line description, and smaller sub-pages indented under their service (HIPAA Risk Assessment and Managed Security sit under Security).
- **To add a service page:** in every page's `<div class="nav-dd-panel">`, add
  `<a class="nav-dd-item" href="/new-page/"><strong>Name</strong><span>One-line description</span></a>`
  (or `<a class="nav-dd-sub" href="/new-page/">Name</a>` directly under its parent service). Also add it to the footer's Services list and `sitemap.xml`.
- **Current page:** the matching link gets `class="… active" aria-current="page"`, and the Services button gets `active` on any service page.

## Branding
- **Header:** teal linear logo (`itsn-logo-linear-teal.svg`)
- **Footer:** white linear logo (`itsn-logo-linear-white.svg`)
- **Browser tab icon:** `itsn-icon-teal.svg`; Apple touch icon `itsn-icon-square-teal-bg.png`
- **Brand teal:** `#13566f`
- **Privacy Policy:** `privacy/index.html` (`/privacy/`), linked in every footer under Company and in the footer notice. Update its effective date when the text changes.
- **Partner logos (home page strip):** `assets/partners/*.png` are light single-colour versions made for the dark background; the supplied full-colour files are in `assets/partners/original/`. To add or remove a partner, edit both copies of the list inside `.marquee-track` in `index.html` (the second copy keeps the scroll seamless).

## Contact forms
All forms (Home "Start Your Transformation", the Contact page, and the in-article forms in `healthcare-network-security-best-practices/` and `cybersecurity-services-for-healthcare/`) send submissions to **info@itsecuritynow.com** through [FormSubmit](https://formsubmit.co) — see `FORM_ENDPOINT` in `script.js`.

- **Spam check:** every form shows a Cloudflare Turnstile widget (site key `0x4AAAAAAGQ41gwK6dD5k2Ru`, in `index.html`, `contact/index.html` and the two articles). A visitor can't send until it passes. If Cloudflare's check fails to load or errors, the form still sends so no lead is lost. The widget's hostname list in Cloudflare must include `itsecuritynow.com` (and `itsecurity-five.vercel.app` to test the preview). The **secret key** must never go in this repository.
- The form is activated. If the destination email ever changes, the new address must be activated once: submit the form, then click **Activate Form** in the email FormSubmit sends.
- FormSubmit can be very slow (Dec 2026 test: about 90 seconds to accept a message). After 8 seconds the form tells the visitor to keep the page open; it gives up after 150 seconds. If sending fails, the form offers a ready-filled email link to info@itsecuritynow.com so the lead is not lost. Google Analytics events: `form_error` (with the reason) and `form_mailto_fallback`.
- Each email's subject names the form it came from, and pressing Reply answers the visitor.
- A hidden `_honey` field filters most spam bots.

## Free HIPAA checklist

`hipaa-security-risk-checklist/` is a free, ungated checklist (31 yes-or-no checks, including AI tools). Visitors can tick boxes online (saved in their own browser only) or download the PDF at `assets/downloads/itsn-hipaa-security-risk-checklist.pdf`. Linked from the HIPAA Risk Assessment page and every page footer. Analytics event: `checklist_download`.

- **The PDF is made from the web page.** If you change the checklist text, rebuild the PDF too: open the page in Chrome, press Ctrl+P, choose **Save as PDF**, turn on **Background graphics**, and save over the file above. The page has its own print layout, so the menu, footer and buttons are left out automatically.
- The item count (31) appears in the page title, description, intro and JSON-LD. Update them if items are added or removed.

## Blog
All articles are bylined to **Dan Drees** (Founder). His author page is `authors/dan-drees/index.html`; new articles need the same byline in the article header, the `author` meta tag and the BlogPosting data, and a card on the author page.

Current articles:
1. `cybersecurity-services-for-healthcare/` — September 2026 (Security)
2. `soc-2-vs-hipaa-compliance/` — October 2026 (Compliance)
3. `manufacturing-cybersecurity-production-downtime/` — October 2026 (Security)
4. `healthcare-network-security-best-practices/` — October 2026 (Security)
5. `healthcare-managed-security-services/` — November 2026 (Security)
6. `ai-in-healthcare-applications/` — November 2026 (AI). Add links to the shadow AI article in section 6 and the HIPAA FAQ once that article is live.
7. `healthcare-analytics-and-ai/` — November 2026 (AI). Hero/OG images are original graphics; the hero background is set in a small `<style>` block in the page head, not in `styles.css`.
8. `healthcare-digital-transformation/` — December 2026 (Leadership). Calendar slot M3 W4. Hero/OG images are original graphics; the hero background is set in a small `<style>` block in the page head, not in `styles.css`. Planned publish date 2026-12-03: if it goes live on another day, change the date in the page (meta, JSON-LD, byline), the blog/home/author cards and `sitemap.xml`.
9. `healthcare-workflow-automation/` — December 2026 (AI). Calendar slot M5 W2 (brought forward). Hero/OG images are original graphics; the hero background and a small callout style are set in a `<style>` block in the page head, not in `styles.css`. Planned publish date 2026-12-10: if it goes live on another day, change the date in the page (meta, JSON-LD), the blog/home/author cards and `sitemap.xml`. Linked from section 12 of `ai-in-healthcare-applications/`, step 4 of "Where to start" in `healthcare-digital-transformation/` and "Strengthening operational performance" in `healthcare-analytics-and-ai/`, so upload all four articles together.
10. `healthcare-cloud-services/` — December 2026 (Cloud). Calendar slot M4 W2. Hero/OG images are original graphics; the hero background and a small callout style are set in a `<style>` block in the page head, not in `styles.css`. Planned publish date 2026-12-22: if it goes live on another day, change the date in the page (meta, JSON-LD), the blog/home/author cards and `sitemap.xml`. Linked from the digital transformation article ("Healthcare doesn't need more projects"), the analytics article ("What this means for IT leaders") and the managed security blog guide ("You're Expanding Your Technology Environment"), so upload all four together.
11. `healthcare-network-security-risks/` — December 2026 (Security). Off-calendar executive companion to `healthcare-network-security-best-practices/`; targets "healthcare network security risks" so the two don't compete. Hero/OG images are original graphics; the hero background is set in a `<style>` block in the page head. Visible date is month only ("December 2026"); the hidden page date is 2026-12-22. Links to `healthcare-cloud-services/`, so that article must be live first. Linked from the best-practices, cybersecurity services and managed security articles.

### Adding a new article
1. Copy an existing article folder to `blog/<new-slug>/` and replace the content. Update:
   - `<title>`, meta description, canonical URL, Open Graph/Twitter tags
   - both JSON-LD blocks (`BlogPosting` and `FAQPage`)
   - the hero, date and read time
2. Add a card to the **top** of the grid in `blog/index.html` and in the "From the Blog" section of `index.html` (the home page shows the 3 newest — remove the oldest card there).
3. Add the URL to `sitemap.xml`.
4. Keep both `google-site-verification` meta tags in the `<head>`.
5. Link to the matching service page (e.g. `/security/`) in the article's "Where ITSN fits" section, and send calls to action to `/contact/`.
6. After it's live, request indexing in Google Search Console.

Article helpers in `styles.css`:
- `.article-callout` — highlighted stat box
- `.article-table-wrap` / `.article-table` — comparison tables; scroll sideways on phones
- `.faq` — click-to-open FAQ questions
- `.page-hero--<name>` — hero background images

## SEO and Search Console
- Google Search Console tracks **https://itsecuritynow.com/**, verified by the `google-site-verification` meta tag with content `79mfcSNk…` on every page. **Never remove it**, and make sure it's in every upload; if Google can't find it, verification is lost.
- The sitemap `https://itsecuritynow.com/sitemap.xml` is submitted in Search Console. Google re-reads it automatically after each upload.
- All canonical URLs, Open Graph tags, structured data, `sitemap.xml` and `robots.txt` use `https://itsecuritynow.com`.
- A second verification tag (`ad7PQXWM…`) is from the old vercel.app property. It's harmless and can be removed once that property is deleted from Search Console.
- Every page has a canonical URL, Open Graph and Twitter tags, and JSON-LD structured data.
- **Titles and descriptions:** keep titles to 60 characters or fewer with the search term first, and descriptions to 155 or fewer.
- **Structured data:** Organization + WebSite (home), Service + BreadcrumbList + FAQPage (service pages), BlogPosting + FAQPage + BreadcrumbList (articles). FAQs are written directly in each page's HTML; if you edit a question or answer, edit the matching FAQPage block in that page's `<head>` too.
- **Share image:** `assets/og/itsn-share.png` (1200×630) is the default `og:image`; articles use their own.
- **Internal links:** each service page ends with related services and three related articles; each article ends with two or three related articles (three fill one row; four or five leave a gap).
- **Headlines:** each service page's H1 names the service (the search term); the brand slogan sits directly beneath it as `.hero-slogan`.
- **Profiles:** the Organization data links the LinkedIn company page, and the footer links to it on every page.
- **Cache version:** the host tells browsers to keep `styles.css` and `script.js` for a year, so every page loads them as `styles.css?v=DATE`. After editing either file, change that `?v=` value in every page (for example to today's date) or phones keep showing the old styling.
- **Sitemap:** every URL has a `lastmod`; update it when that page changes.
- **Redirects:** `.htaccess` sends the old site's URLs (`/security-validation`, `/partners-&-vendors`, `sitemap.website.xml`) and the former VAR page and the removed Consulting page (`/healthcare-var/` and `/consulting/` now redirect to `/about/`) to current pages. Add any other old URLs found in Search Console's Pages report there.

## Analytics
Google Analytics 4 runs on every page (Measurement ID `G-4NRDP2X7Q0`, added directly in each page's `<head>`; new articles copied from an existing one inherit it).

- It only counts visits on itsecuritynow.com. The Vercel preview and local testing are switched off by the `ga-disable` line in the same snippet.
- `script.js` (loaded on every page, including the blog) sends these events through `track()`: `cta_click` (buttons), `phone_click` and `email_click` (any phone or email link, with where it was: header, page or footer), `form_start` (someone began typing in a form), `generate_lead` (a form sent successfully) and `form_error` (a form failed to send). `generate_lead` also carries `landing_page` and `came_from`: the first page of that visit and the site the visitor arrived from. Those two also appear in the lead email. Names, emails and messages are never sent to Analytics.
- **Security policy and Analytics:** Analytics reports to several Google addresses. If the `Content-Security-Policy` line in `.htaccess` is changed, check Analytics → Realtime afterwards; a blocked address means nothing is recorded.
- Every service is a real page, so Analytics counts each one as its own page view with no extra setup. `cta_click` now records the button's destination URL.

## Preview locally in VS Code
1. Open this folder in VS Code (**File → Open Folder**).
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server** (serves at `http://127.0.0.1:5500`).

Blog links use root-relative paths (`/blog/`), so preview through Live Server rather than opening the files directly.

## Deploying
There are two copies of the site.

**1. itsecuritynow.com (the real site) — manual upload.** It's on separate hosting and does **not** update when you push to GitHub. After every change:
1. Commit and push to GitHub as usual.
2. Build an upload zip of the current site:
   ```bash
   git archive --format=zip -o ../itsecuritynow-upload.zip HEAD
   ```
3. In the hosting control panel, open **File Manager**, go to the site's folder (usually `public_html`), upload the zip and **Extract** it, replacing existing files.
4. Turn on **Show hidden files** in File Manager to confirm `.htaccess` is there.
5. Check https://itsecuritynow.com with Ctrl+F5.

**2. Vercel preview — automatic.** Every push to `main` on GitHub (`Alloo4/itsecurity-`) deploys to https://itsecurity-five.vercel.app/ within about a minute. No `vercel.json` is needed.

## To-do
- Swap the three placeholder testimonials for real, attributed quotes.
- Consider pointing itsecuritynow.com's DNS to Vercel, so every GitHub push goes live automatically and the manual upload step goes away.
