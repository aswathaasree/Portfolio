# Aswathaa Sree A — Personal Portfolio

A minimalist, editorial, sage-and-cream personal portfolio built with **plain HTML, CSS, and JavaScript** — zero frameworks, zero build step, and ready for static hosting or Cloudflare Workers with static assets.

## Project Structure

```text
aswathaa-portfolio/
├── index.html                          # Main portfolio page
├── 404.html                            # Custom 404 page
├── favicon.svg                         # Custom ASA monogram SVG favicon
├── robots.txt                          # Search engine directives
├── sitemap.xml                         # Sitemap for homepage & project pages
├── _headers                            # Cloudflare static asset security & cache headers
├── wrangler.jsonc                      # Workers static-asset configuration
├── .assetsignore                       # Files excluded from the static asset upload
├── src/
│   ├── index.js                        # Worker entry: /api/contact + static assets
│   └── contact.js                      # Contact delivery (Resend or webhook)
├── css/
│   ├── variables.css                   # Light & dark sage/cream theme tokens
│   ├── global.css                      # Reset, typography, containers, scroll-reveal
│   ├── components.css                  # Navbar, Hero, Cards, Forms, Project Detail, 404
│   └── responsive.css                  # Breakpoints (1024px, 880px, 640px, 360px)
├── js/
│   ├── config.js                       # Centralized contact links, resume config & endpoint
│   └── main.js                         # Theme toggle, mobile nav, filters, scroll, validation
├── projects/
│   ├── bloom-and-blossom/index.html    # Bloom & Blossom project detail page
│   ├── framewell/index.html            # Framewell project detail page
│   └── arduino-fall-alert/index.html   # Arduino Fall Alert project detail page
├── images/                             # Place project screenshots & certificate images here
└── resume/                             # Place your resume PDF here
```

## How to Run Locally

Because this is pure HTML, CSS, and JavaScript, no build step or `npm install` is required:

1. **Quickest preview:** Open `index.html` directly in your browser, or use the **Live Server** extension in VS Code.
2. **Local HTTP server (recommended for testing root-relative paths like `/404.html`):**
   ```bash
   npx --yes serve .
   ```
   Then open the URL printed in the terminal.

## How to Update Content

1. **Contact links, resume PDF, and contact form endpoint:** Edit `js/config.js`.
   - **Resume PDF:** Place your PDF inside `resume/` (e.g., `resume/Aswathaa_Sree_A_Resume.pdf`), then set `available: true` and `filePath: 'resume/Aswathaa_Sree_A_Resume.pdf'` in `js/config.js`.
   - **Contact links:** Fill in `email`, `linkedinUrl`, and `githubUrl` in `js/config.js`.
2. **Homepage copy, skills, activities, certificates, and Creative Corner notes:** Edit the semantic sections directly inside `index.html`.
3. **Project details and screenshots:** Edit `projects/bloom-and-blossom/index.html`, `projects/framewell/index.html`, or `projects/arduino-fall-alert/index.html`, and save screenshots in `images/`.

## Contact Form Setup (Cloudflare Workers)

The contact form validates inputs on the client and never shows a false success message when delivery is not configured.

1. Deploy the project as a Worker (the `src/index.js` entry serves `/api/contact`).
2. In the Cloudflare dashboard, open **Workers & Pages -> your Worker -> Settings -> Variables and Secrets** and add:
   - `RESEND_API_KEY` + `CONTACT_TO_EMAIL` (and optional `CONTACT_FROM_EMAIL`), **or**
   - `CONTACT_WEBHOOK_URL`
3. In `js/config.js`, set `contact.formConfigured: true`.

*(Alternatively, set `contact.endpoint` to a Formspree URL and `contact.formConfigured: true`.)*

## Deploying to Cloudflare Workers

- **Build command:** *(leave empty)*
- **Deploy command:** `npx wrangler deploy`
- **Wrangler config:** `wrangler.jsonc`

`wrangler.jsonc` deploys the repository root as static assets with `src/index.js` as the Worker entry. Only `/api/*` runs the Worker; every other request is served from the static assets. `index.html`, `projects/*/index.html`, and the custom `404.html` are served automatically.

If you prefer Cloudflare Pages instead, use a Pages project (not a Worker) with an empty build command and `.` as the output directory, then move `src/contact.js` back to `functions/api/contact.js`.
