# University of Kamalia (UKM) – Demo Website

A frontend-only, fictional demonstration website for the **University of Kamalia (UKM)**. It is built to look and behave like a credible university website so an independently hosted AI chatbot widget can be tested before integrating it into the university's actual site.

- **Frontend-only:** No backend, authentication system, database, or build step.
- **No chatbot included:** No chatbot button or window is present; the bottom-right corner is completely clear for a floating widget.
- **Fictional demonstration content:** Programs, departments, admission dates, news items, emails, phone numbers, and portals are placeholders.

## Project Structure

```text
university-of-kamalia/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   └── images/
│       ├── campus-hero.svg
│       ├── campus-about.svg
│       ├── research-lab.svg
│       └── ukm-favicon.svg
└── README.md
```

## Running Locally

No installation or build tools are required. Any static file server works:

```powershell
cd "C:\Users\asadk\Desktop\dummy website"
python -m http.server 8000
```

Then open `http://localhost:8000` in Chrome, Edge, or a mobile browser.

## Deploying as a Static Site

### Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, click **Add New → Project** and import the repository.
3. Set **Framework Preset** to `Other`, leave **Build Command** empty, and leave **Output Directory** empty (root `.`).
4. Click **Deploy**.

### Render

1. Push this folder to a GitHub repository.
2. In Render, click **New → Static Site** and connect the repository.
3. Leave **Build Command** empty and set **Publish Directory** to `.`.
4. Click **Create Static Site**.

## Adding the Chatbot Widget Later

When your external AI chatbot widget is ready, add its script tag before `</body>` in `index.html`:

```html
<script src="https://YOUR-CHATBOT-DOMAIN/chatbot-widget.js" defer></script>
```

### Integration Notes

- **Bottom-right corner free:** No fixed-position elements occupy the bottom-right area (transient demo toasts appear bottom-left, and detail modals are centered).
- **No restrictive CSP:** No Content Security Policy blocks external JavaScript widgets.
- **Widget-safe CSS:** All component styles and CSS custom properties (`--ukm-*`) are scoped under `.ukm-site`, preventing global selector or variable collisions with an externally injected chatbot widget.

## Placeholder Details

- Fictional email: `info@demo-ukm.example`
- Fictional phone: `+92 00 0000000`
- Location label: `Kamalia, Punjab, Pakistan`
