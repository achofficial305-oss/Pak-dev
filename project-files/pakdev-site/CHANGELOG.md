# PAK DEV CHANGELOG

# Final completion pass (current)
Baseline: pakdev-site-phase4-revised.zip (unchanged files not listed). Internal backup of the baseline was taken before any change.

## Files changed
- index.html: Organization plus WebSite JSON-LD (confirmed facts only); "one accountable team" now "one accountable person"; "Fast, responsive" now "Responsive" (unsupported speed claim removed); "Search Engine Optimization" card renamed "SEO" (matches the confirmed service list); hero image gets fetchpriority="high"; form gets method="post" (a no-JavaScript fallback can no longer put form data in the URL); Verify markers added to industry labels, four unconfirmed FAQ answers and the founder paragraph; Verify marker removed from the now-approved tagline; floating WhatsApp link wrapped in an aside landmark; LinkedIn URL normalised to the supplied form.
- 404.html: WhatsApp link wrapped in an aside landmark.
- services.html: card renamed "SEO" to match the homepage.
- services/website-development.html, services/shopify-ecommerce.html, services/digital-marketing.html: Service and BreadcrumbList JSON-LD; "launched quickly" removed from the Startups row (unsupported claim).
- about.html: Person and BreadcrumbList JSON-LD; LinkedIn URL normalised.
- work.html, contact.html: BreadcrumbList JSON-LD; contact form gets method="post"; WhatsApp aside landmark.
- privacy-policy.html, terms.html, disclaimer.html, cookie-policy.html: robots set to noindex while they are drafts; BreadcrumbList JSON-LD; WhatsApp aside landmark. Wording and placeholders unchanged.
- js/pakdev.js: contact form rewritten for usability, same endpoint and same FormData. Inline field errors with aria-describedby and aria-invalid, whitespace-only and email checks, focus moves to the first error, duplicate-submission guard with aria-busy, separate timeout and failure messages.
- css/pakdev.css: styles for inline form errors; merged a duplicate .more rule.
- _headers: CSP extended with object-src 'none'; Permissions-Policy extended (payment, usb, browsing-topics); Cross-Origin-Opener-Policy added. Same allowed sources as before (self and the Web3Forms endpoint).
- sitemap.xml: now the 8 indexable pages (legal drafts removed while noindex).
- README.md: accurate preview instructions (clean URLs need `npx serve .`), go-live notes.
- VERIFY-CHECKLIST.md: replaced by the owner approval checklist content.

## Files added
None to the website. (Reports are delivered alongside the package.)

## Files NOT changed
Brand assets, fonts, images, icons, Web3Forms access key and hidden fields, honeypot, contact details, _redirects, robots.txt, all legacy files, the original backup.

## Configuration changes required outside the project
See OWNER-APPROVAL-CHECKLIST.md section 4 (Web3Forms domain restriction, Cloudflare build settings, final domain replacement).

---- Earlier history ----

# PAK DEV Phase 3 change log
Original project backed up as BACKUP-original-abdullah-site.zip (untouched).

## Added
- css/pakdev.css, js/pakdev.js: new design system (brand tokens verbatim from 03-Colour-System and 04-Typography).
- assets/fonts: Montserrat and Inter variable fonts (latin), self-hosted (SIL OFL, via npm @fontsource-variable).
- assets/brand, assets/icons: approved logos, favicon set and 8 service icons, copied unchanged from the brand pack.
- assets/img: WebP versions of project screenshots (resized and compressed only), founder portrait (resized and compressed only; no retouching), og-cover.jpg (logo on Ink, no photo).
- 404.html, _headers (security headers, CSP on the homepage, caching), _redirects (/results to /#work, interim).
## Replaced
- index.html rebuilt for PAK DEV. Fixes the missing <body> tag, adds one real <h1>, Organization JSON-LD, canonical, Open Graph, alt text, image dimensions, lazy loading.
- robots.txt now points to sitemap.xml; sitemap.xml updated (legal pages + home).
## Removed from the homepage (files still present, to be deleted in Phase 6)
- Cursor particle trail, glyph cloud, parallax, count-up stats, fake chat thread, services tabs, old gradients and orange hero.
## Preserved
- Web3Forms integration (same access key, same endpoint), honeypot, WhatsApp/email links.
## Not yet done (later phases)
- Services hub and 3 service pages, /work, /about, rewritten legal pages, Cloudflare Analytics token, Web3Forms domain restriction.
- Legacy pages (results.html, privacy-policy.html, terms.html, disclaimer.html, cookie-policy.html) still use the OLD style.css and old wording until rewritten.


# PAK DEV Phase 4 change log (remaining pages)
Baseline: Phase 3 source with the approved homepage refinements. The original backup was not touched.

## Created
- services.html (/services), services/website-development.html, services/shopify-ecommerce.html, services/digital-marketing.html
- work.html (/work), about.html (/about), contact.html (/contact)
- All pages use root-absolute asset paths and Cloudflare Pages clean URLs (no .html in links).

## Rewritten (old PAK-less personal-portfolio wording replaced; originals remain in the backup ZIP)
- privacy-policy.html, terms.html, disclaimer.html, cookie-policy.html: PAK DEV wording, based on what the source actually contains (Web3Forms, Cloudflare Pages, no analytics or cookies in code). Placeholders in [SQUARE BRACKETS].

## Modified
- css/pakdev.css: appended a "Phase 4" block (page header, tiles, rows, steps variants, callout, tree, work rows, legal). Existing homepage rules untouched.
- js/pakdev.js: form fields now get aria-invalid on failed validation (and clear when fixed). Web3Forms request code, endpoint and key untouched.
- index.html: nav, footer and legal links now point to the new pages; "See all services" and "See the work page" links added. No layout or content changes.
- 404.html: nav, footer and legal links updated to the new pages.
- _redirects: /results and /results.html now redirect (301) to /work. (Was /#work.)
- _headers: Content-Security-Policy moved to /* so it covers every page (same policy as before).
- sitemap.xml: lists all 12 pages with clean URLs.

## Not changed / kept
- results.html, style.css, script.js, contact.js, cursor.js, glyph-cloud.js remain in the folder (no deletions). results.html is no longer reachable because of the redirect.
- Web3Forms access key, endpoint and hidden fields: identical to the homepage on /contact.
- No deployment, no Cloudflare or DNS changes.

# PAK DEV Phase 4 revision (owner corrections)
## Changed
- index.html: services regrouped to Build (Website Development, Web Applications, Custom Software, UI/UX Design), Launch (Shopify and E-commerce, Brand Identity), Grow (Digital Marketing, SEO, AI Integration and Automation). Layout, markup and styling of the cards are unchanged. The separate "Paid Advertising" card was folded into Digital Marketing ("including Meta and TikTok advertising"); "Brand Identity and Digital Transformation" renamed "Brand Identity" with the same description as /services.
- index.html work cards: approved project descriptions; Bahoo link now https://bahodesifoods.com; "Verify" markers removed from the three confirmed project titles.
- work.html: exact approved descriptions for Bahoo Desi Foods, StudyBit Consultancy and DeskNest; unconfirmed extras (industry labels, extra descriptive sentences) removed; DeskNest keeps its "Self-initiated concept, not a client project" label; external links open in a new tab with rel="noopener noreferrer".
- VERIFY-CHECKLIST.md: rewritten into Confirmed and Still unconfirmed lists.
## Unchanged
- Legal pages (still drafts with placeholders), contact details, Web3Forms integration, legacy files, original backup. No deployment, no Cloudflare or DNS changes.

# Final consistency correction
- services.html: "AI Integration" and "Automation" cards combined into one "AI Integration and Automation" card under Grow, using the homepage title, description and icon. The heading "Ten services" now reads "Nine services" to match. No other page or service changed.
