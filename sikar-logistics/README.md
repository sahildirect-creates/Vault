# Sachin Transport — Sikar Logistics Website

A fast, mobile-first, **SEO-optimized** one-page website for Sachin's full truck load (FTL)
goods transport business in Sikar, Rajasthan. No build step, no framework — just plain
HTML/CSS/JS so it loads instantly (which Google rewards) and runs on free hosting.

```
sikar-logistics/
├── index.html              ← the website (content + SEO tags + structured data)
├── styles.css              ← styling (no external fonts/CDN = fast)
├── script.js               ← call / WhatsApp buttons + quote form
├── robots.txt              ← lets search engines crawl everything
├── sitemap.xml             ← helps Google index the site
├── manifest.webmanifest    ← installable "app" metadata
└── assets/                 ← favicon + social-share image
```

---

## ✅ Step 1 — Put in Sachin's real details (2 minutes)

Open **`index.html`** and edit these two places (search for the word `REPLACE`):

1. The **`CONFIG`** block near the bottom — phone number, WhatsApp number, address.
   This single block powers every "Call" and "WhatsApp" button on the site.
2. The **JSON-LD** block in the `<head>` — update `telephone` and `address` so the
   correct info shows up in Google search results.

Nothing else needs changing to go live.

> The site currently uses placeholder number `+91 90000 00000` and a placeholder
> address. **Replace these before sharing the link** or the buttons won't reach Sachin.

---

## ✅ Step 2 — Publish it free on GitHub Pages

1. Push this branch to GitHub (already done by Claude).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy-logistics.yml`) publishes the site
   automatically. Within a minute it's live at:
   **`https://sahildirect-creates.github.io/vault/`**

To use a nicer domain later (e.g. `sachintransportsikar.com`):
- Buy the domain, add a `CNAME` file to `sikar-logistics/` containing the domain,
  and point the domain's DNS to GitHub Pages. Then update the `canonical`, `og:url`,
  `robots.txt`, and `sitemap.xml` URLs to the new domain.

---

## 🔍 Step 3 — Getting to the TOP of search (this is the important part)

A website alone does **not** put you at the top for *"transport service in Sikar"*.
For **local** searches, Google ranks the **Google Business Profile / Google Maps**
listings first. Do these, in order of impact:

1. **Create a free Google Business Profile** → https://business.google.com
   - Business name: *Sachin Transport* (or the exact registered name)
   - Category: *Trucking company* / *Transportation service* / *Logistics service*
   - Add the Sikar address, phone, hours, and **this website's link**.
   - Get it **verified** (Google mails/calls a code). This is the single biggest lever.
2. **Add photos** — trucks, loading, the office. Profiles with photos get far more calls.
3. **Ask every happy customer for a Google review.** Reviews + recency = higher ranking.
   Even 10–15 genuine reviews make a big difference in a town like Sikar.
4. **List the business** on JustDial, IndiaMART, Sulekha, and local transport directories,
   using the **exact same** name, address, and phone everywhere (consistency matters).
5. **Submit the site to Google Search Console** → https://search.google.com/search-console
   - Verify ownership, then submit `sitemap.xml`. This gets the site indexed faster.

Do all five and Sachin will start showing up for people in and around Sikar searching for
trucks and transport.

---

## What's already optimized for SEO

- Keyword-rich `<title>`, meta description, and headings targeting Sikar + FTL + routes.
- **Structured data** (`MovingCompany` + `FAQ` schema) for rich results in Google.
- Local signals: geo meta tags, address, service-area cities, opening hours.
- Fast load: no external fonts/CDNs, small footprint → good Core Web Vitals.
- Mobile-first with a sticky Call / WhatsApp bar (most customers search on phones).
- Bilingual English + Hindi copy for local customers.
- `sitemap.xml`, `robots.txt`, canonical URL, Open Graph share preview.
