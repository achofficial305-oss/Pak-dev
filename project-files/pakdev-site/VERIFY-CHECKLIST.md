# PAK DEV: Owner Approval Checklist

Status: ready for owner review. Nothing has been deployed. No Cloudflare, DNS or Web3Forms settings have been changed.

Tip: add `?review` to any page URL to show the amber "Verify" markers that sit next to unconfirmed content.

## 1. Confirmed information (applied to the site)

| Item | Where it appears |
|---|---|
| Brand name PAK DEV, founder-led technology and digital solutions studio | All pages |
| Headline "Build. Launch. Grow." | Homepage |
| Tagline "Built in Pakistan. Engineered for the world." | Homepage hero, footer (the "Verify" marker was removed) |
| Founder: Abdullah Chaudhary | Homepage, About, footer, structured data |
| Service structure: Build (Website Development, Web Applications, Custom Software, UI/UX Design); Launch (Shopify and E-commerce, Brand Identity); Grow (Digital Marketing, SEO, AI Integration and Automation) | Homepage and Services page, same names and groups on both |
| Bahoo Desi Foods: approved description, https://bahodesifoods.com, permission to display | Work page, homepage card |
| StudyBit Consultancy: approved description, https://studybitconsultancy.com, permission to display | Work page, homepage card |
| DeskNest: approved description, labelled "Self-initiated concept, not a client project" | Work page, homepage card |
| Email achofficial305@gmail.com, WhatsApp +92 311 6886044, LinkedIn https://www.linkedin.com/in/abdullah-ch305 | Contact page, footer, floating WhatsApp button, structured data |

## 2. Remaining owner decisions (still marked "Verify", not treated as approved)

1. **Advertising spend** being separate from PAK DEV fees (Digital Marketing page, "Honest about outcomes" box).
2. **Clients owning their advertising accounts** (Digital Marketing page FAQ).
3. **Founder biography wording** (homepage "The founder" section and About page), including "started building websites and Shopify stores early".
4. **Industry labels** on the three homepage project cards (Food and consumer goods; Education and student recruitment; E-commerce and workspace accessories).
5. **FAQ answers** on the homepage: worldwide clients, cost, timeline, and ownership ("Our aim is that you own what we build").
6. **Service-page FAQ answers** (cost, timeline, ownership, post-launch updates, Shopify account, reply expectations on Contact).
7. **Official company domain.** Canonical tags, Open Graph tags, sitemap, robots.txt and structured data all use the temporary `https://abdullahch.pages.dev`.
8. **Official company email.** The site uses the Gmail address above, including in the structured data and legal pages.
9. **Legal entity name and registered business address.** Footer shows `[LEGAL ENTITY NAME: TO BE CONFIRMED]`.
10. **Whether the four legal pages should be indexed.** See section 3.
11. **Founder's personal LinkedIn** being the only LinkedIn link (there is no company page link).

## 3. Legal review requirements

All four legal pages remain **drafts** with the visible "Draft for owner and legal review" notice and `[PLACEHOLDERS]`. They are set to `noindex` and left out of the sitemap so unfinished drafts are not indexed. When they are approved, remove `noindex` and add them to `sitemap.xml`.

Placeholders that need real answers, then legal review:
- Legal entity name and business address
- Applicable privacy law and jurisdiction
- Governing law and courts (Terms)
- Data retention period (Privacy)
- Payment terms (Terms)
- Liability wording (Terms)
- International transfer safeguards (Privacy)
- Owner confirmation that no analytics or tracking is enabled in the Cloudflare dashboard (Privacy and Cookie policies currently state the *source code* has none)

Wording a lawyer should specifically look at: the legal-basis paragraph (consent plus legitimate interest), the limitation of liability, the statement that client project images belong to the clients, and the list of third parties (Web3Forms, Cloudflare, Google mail, WhatsApp, LinkedIn).

## 4. Configuration needed outside the project files (not done by me)

**Web3Forms (dashboard)**
- The access key is visible in the page source. This is how Web3Forms client-side forms work, but anyone can copy it. Restrict it in the Web3Forms dashboard to the domains that will host the form (`abdullahch.pages.dev` now, the final domain later) if that option is available on your plan, and keep an eye on the submission volume.
- Consider enabling Web3Forms' own captcha option. That needs a new script and a CSP change, so it was not added without your approval.
- Send yourself one real test enquiry from the live site after deployment. I could not and did not send one.

**Cloudflare Pages**
- Build settings: no build command, output directory is the project root.
- Deploy only the website. The root also holds `README.md`, `CHANGELOG.md` and `VERIFY-CHECKLIST.md` (publicly readable if deployed) and about 6 MB of legacy files (see `CLEANUP-CANDIDATES.md`).
- Leave Web Analytics off unless you want it. If you switch it on, update the Privacy and Cookie policies and the CSP first.
- When a custom domain is connected, consider enabling HSTS at the Cloudflare zone level (not added to the project files).

## 5. Before go-live

- [ ] Resolve or accept each item in section 2
- [ ] Legal pages reviewed, placeholders filled, `noindex` removed, sitemap updated
- [ ] Final domain: replace `abdullahch.pages.dev` in canonical, Open Graph and Twitter tags, `sitemap.xml`, `robots.txt` and the JSON-LD on every page
- [ ] Web3Forms domain restriction set; one real test enquiry sent and received
- [ ] Confirm the two client URLs open (they could not be opened from my test environment)
