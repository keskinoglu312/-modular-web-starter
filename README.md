# 🎨 Modular Web Starter Kit (CSS-First Storefront + Payment Ready)

[![Starter Kit Verification](https://github.com/keskinoglu312/modular-web-starter-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/keskinoglu312/modular-web-starter-kit/actions/workflows/ci.yml)
![Zero Dependencies](https://img.shields.io/badge/Backend-Zero%20Dependencies%20Node.js-green)
![CSS Variables](https://img.shields.io/badge/Styling-CSS--First%20Tokens-203653)
![Payments](https://img.shields.io/badge/Payments-Demo%20%7C%20Stripe%20%7C%20iyzico-3f72af)

A ready-to-use, modular website & storefront starter kit built so anyone can clone it and **completely redesign the entire site by editing a single CSS file (`public/styles/theme.css`)**, while getting a working product catalog, shopping cart, promo codes, and plug-and-play payment backend (**Demo**, **Stripe**, and **iyzico**) out of the box.

---

## ✨ Why This Template?

- **CSS-Only Redesign:** Every visual detail (colors, typography, border radius, shadows, gradients) is driven by CSS custom properties in `public/styles/theme.css`. Includes 3 live-switchable presets (`Corporate Navy`, `Midnight Neon`, `Warm Editorial`).
- **Centralized Content Config:** Edit brand name, hero text, currency, promo codes, and products in one file: `public/config/site.config.js`.
- **Payment Integration Ready:** Modular `PaymentService` (`server/payments/paymentService.js`) with adapters for:
  - `demo` — Instant sandbox checkout (works immediately with zero keys)
  - `stripe` — Stripe Checkout Sessions API adapter
  - `iyzico` — iyzico HMAC-SHA256 payment adapter
- **Zero-Dependency Server:** Runs cleanly on standard Node.js (`http`, `fs`, `crypto`, `fetch`) — no heavy `node_modules` required to test locally.

---

## 📁 Project Structure

```text
modular-web-starter-kit/
├── .github/workflows/
│   └── ci.yml                       # Automated syntax & API smoke check
├── public/
│   ├── config/
│   │   └── site.config.js           # Brand, currency, promo codes & products
│   ├── js/
│   │   └── app.js                   # Storefront, cart & Luhn checkout UI
│   ├── styles/
│   │   ├── base.css                 # Structural layout consuming CSS tokens
│   │   ├── theme.css                # 👈 Edit ONLY this file to restyle everything
│   │   └── themes/
│   │       ├── midnight-neon.css    # Dark neon preset
│   │       └── warm-editorial.css   # Warm serif preset
│   └── index.html
├── server/
│   ├── payments/
│   │   └── paymentService.js        # Demo / Stripe / iyzico payment adapters
│   └── index.js                     # Static server + /api/checkout endpoint
├── .env.example
└── package.json
```

---

## 🚀 Quick Start

```bash
git clone https://github.com/keskinoglu312/modular-web-starter-kit.git
cd modular-web-starter-kit

# Optional: configure Stripe or iyzico keys
cp .env.example .env

# Run locally (zero npm install required!)
npm start
# Open http://localhost:3000
```

### Verify Syntax & API
```bash
npm run check
```

---

## 🎨 How to Customize in 3 Steps

1. **Restyle via CSS Only:** Open `public/styles/theme.css` and change `--color-primary`, `--color-bg`, `--font-sans`, `--radius-md`, or `--hero-gradient`.
2. **Edit Products & Brand:** Update `window.SITE_CONFIG` inside `public/config/site.config.js`.
3. **Enable Live Payments:** Set `PAYMENT_PROVIDER=stripe` or `iyzico` and add your API keys in `.env`.

---

## 👤 Author
**Muhammet Ali KESKİNOĞLU**  
[GitHub](https://github.com/keskinoglu312) · [LinkedIn](https://www.linkedin.com/in/muhammet-ali-keskino%C4%9Flu-9543b02ba/)
