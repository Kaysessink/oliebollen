# Kay's Oliebollen — Free Payment System

**Zero fees. Zero subscriptions. One QR code forever.**

## 🎯 What This Is

A self-hosted, static payment page for market stalls selling oliebollen (or anything €0.50–€10). Customers scan one QR code, pick quantity, tap "Pay" — their own banking app opens with amount pre-filled. **No fees, no terminal, no contract.**

## ✨ Features

| Feature | Details |
|---------|---------|
| **One QR code forever** | Points to `https://kaysessink.github.io/oliebollen/` |
| **Dynamic quantity** | Buttons 1–10 + custom input → instant total |
| **Works in ALL Dutch banks** | ING, Rabobank, ABN AMRO, Bunq, Revolut, Knab, SNS, RegioBank, ASN, Triodos + universal fallback |
| **Price change in 3 sec** | Admin page (`/admin.html`) + Git commit |
| **€0 fees forever** | Direct bank transfer (IBAN) — no middleman |
| **Offline capable** | Service Worker caches page after first load |
| **Accessible** | Large touch targets, high contrast, screen reader support |
| **Bilingual** | Dutch primary, English secondary |

## 🚀 Quick Start

```bash
# 1. Create GitHub repo: kaysessink/oliebollen (Public)
# 2. Clone & add files
git clone https://github.com/kaysessink/oliebollen.git
cd oliebollen
# Copy all files from this folder

# 3. Deploy
git add .
git commit -m "Initial deploy"
git push origin main

# 4. Enable GitHub Pages: Settings → Pages → main branch
# 5. Live at: https://kaysessink.github.io/oliebollen/
```

## 📁 Files

| File | Purpose |
|------|---------|
| `index.html` | Customer page (scan → pay) |
| `admin.html` | Price management (PIN protected) |
| `qr-config.json` | QR generation settings |
| `deploy-instructions.md` | Complete setup guide |
| `stall-sign-a5.svg` | A5 stall sign (print + laminate) |
| `lanyard-card.svg` | Credit-card size lanyard tag |
| `cheat-sheet-a6.svg` | Double-sided reference card |
| `sw.js` | Service Worker (offline support) |
| `README.md` | This file |

## 🔐 Security

- **IBAN hardcoded in JS** — not in URLs, not editable
- **Admin PIN: 8 chars** (`Plornpl1`) + 3-attempt/5-min lockout
- **No analytics, no tracking, no cookies** (except admin lockout)
- **CSP headers** — blocks injection
- **HTTPS only** — GitHub Pages enforces
- **No external dependencies** — fully self-contained

## 💰 Cost Breakdown

| Item | Cost |
|------|------|
| GitHub Pages | **€0** (free for public repos) |
| QR code generation | **€0** (online tools) |
| Printing (A5 + lanyard + cheat) | **~€3–5** (one-time) |
| **Per transaction** | **€0** (direct IBAN transfer) |
| **Monthly/yearly** | **€0** |

## 🖨️ Print Specs

| Item | Size | Material |
|------|------|----------|
| Stall sign | A5 (148×210mm) | 200g + **matte laminate** |
| Lanyard card | 85×55mm | Plastic card or laminated |
| Cheat sheet | A6 (105×148mm) | Plain paper, double-sided |

**QR code on sign: ≥60×60mm** — generate at High (H) error correction.

## 🏪 Market Day Flow

1. **Morning**: Check stall sign QR intact, lanyard on you, cheat sheet in apron
2. **Price change?** Admin page → new price → git push (30 sec to live)
3. **Customer pays**: Scan → tap quantity → tap "Betaal" → done
4. **No app?** Cash backup (coins ready)
5. **End of day**: Verify payments in bank app

## 🛠️ Customization

Edit `index.html` and `admin.html`:
- **IBAN**: Line 13 in both files (`CONFIG.iban`)
- **Name**: Line 14 (`CONFIG.name`)
- **Default price**: Line 16 (`CONFIG.pricePerItem`)
- **Admin PIN**: Line 13 in `admin.html` (`CORRECT_PIN`)

## 📱 Supported Banks (Deep Links)

ING, Rabobank, ABN AMRO, Bunq, Revolut, Knab, SNS Bank, RegioBank, ASN Bank, Triodos + universal `betaal.link` fallback.

## 📄 License

MIT — Use freely, modify, share. No attribution required.

---

**Built for Kay's Oliebollen** — Vers, warm, lekker, en gratis te betalen! 🍩