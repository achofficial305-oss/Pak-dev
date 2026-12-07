# PAK DEV website (static, Cloudflare Pages)

Stack: HTML, CSS, vanilla JavaScript. No build step, no dependencies. Status: final review, NOT deployed.

## Preview locally
Pages use Cloudflare Pages "clean URLs" (`/services`, not `/services.html`), so use a static server that supports them:

    npx serve .

Open http://localhost:3000/ and add `?review` to any URL to show the "Verify" markers. A plain `python3 -m http.server` serves the homepage but cannot resolve `/services`, `/work`, `/about`, `/contact` or the legal pages, because it does not support clean URLs.

## Structure
- `index.html`, `services.html`, `services/*.html`, `work.html`, `about.html`, `contact.html`, legal pages, `404.html`
- `css/pakdev.css`, `js/pakdev.js` (the only CSS and JavaScript the site uses)
- `assets/` brand logos, icons, fonts (self-hosted), optimised images
- `_headers`, `_redirects`, `sitemap.xml`, `robots.txt` (Cloudflare Pages and SEO)
- Legacy files from the original portfolio are still present and unused. See the cleanup report delivered with this package.

## Before go-live
See OWNER-APPROVAL-CHECKLIST.md (delivered with this package; `VERIFY-CHECKLIST.md` in this folder is the same list).
- Domain: canonical, Open Graph, sitemap, robots.txt and JSON-LD use https://abdullahch.pages.dev. Find and replace when a PAK DEV domain exists.
- Web3Forms: the access key in the form is public by design. Restrict it to your domain in the Web3Forms dashboard.
- Legal pages are drafts (noindex, not in the sitemap) until approved.
