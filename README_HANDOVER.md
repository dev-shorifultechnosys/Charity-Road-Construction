# Masarat Al Khair — Charity Road Construction Website

## Files included
- `index.html` — Arabic-first bilingual landing page
- `admin.html` — demo admin dashboard for donation analytics and CSV export
- `styles.css` — responsive, retina-ready styling
- `script.js` — language toggle, donation demo, receipt modal, local dashboard data, CSV export
- `brand-logo.svg` — local logo file used in header/footer

## What is included
- Arabic-first design with English toggle
- Clean modern NGO/charity visual style
- Responsive layout for desktop, tablet, and mobile
- Retina-ready logo and high-resolution project images
- Donation amount selector
- Monthly donation option
- Project selector
- Demo receipt modal
- Demo receipt download
- Demo admin dashboard
- Donation analytics cards
- Donation table
- CSV export for auditors
- Campaign editor demo
- SEO meta tags and basic NGO schema
- Accessible skip link, semantic sections, alt text, and keyboard-friendly controls
- Image fallback if any external image fails to load

## Important payment note
This is a static HTML/CSS/JavaScript website. It does **not** process real payments. Real payments must be handled through a secure backend.

For production donation payments, use one of these options:
- Stripe
- PayTabs
- Tap Payments
- HyperPay
- Local bank gateway

Production payment requirements:
1. Store secret keys on the server only.
2. Confirm successful payments through webhooks.
3. Generate official receipts only after payment confirmation.
4. Store donations in a secure database.
5. Add login, roles, audit logs, backups, and SSL.

## Deployment steps
1. Rename or keep the files exactly as provided.
2. Upload all files to your hosting folder, usually `public_html`.
3. Make sure `index.html`, `admin.html`, `styles.css`, `script.js`, and `brand-logo.svg` stay in the same folder.
4. Enable SSL from your hosting panel.
5. Open the website and test:
   - Arabic/English language toggle
   - Mobile menu
   - Donation demo
   - Receipt download
   - Admin dashboard
   - CSV export

## Editing content
Most text is stored using:

```html
data-ar="Arabic text"
data-en="English text"
```

Edit both values to keep the bilingual system working.

## Image notes
Current images are high-resolution public road/community photos from Unsplash CDN. They are relevant to road construction, public roads, and community impact. Each image has alt text, width/height, and lazy loading where appropriate. A built-in SVG fallback appears if any external image fails.

## Suggested production stack
For simple charity management:
- WordPress + GiveWP/Charitable + Stripe/PayTabs

For custom dashboard and audit reporting:
- Laravel + MySQL + Stripe/PayTabs/Tap/HyperPay + queued receipt emails

