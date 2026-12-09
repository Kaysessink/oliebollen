# Kay's Oliebollen — Deployment Guide

**Repository:** `kaysessink/oliebollen`
**Live URL:** `https://kaysessink.github.io/oliebollen/`
**Admin URL:** `https://kaysessink.github.io/oliebollen/admin.html`

---

## 🚀 First-Time Setup (One Time Only)

### 1. Create GitHub Repository
```bash
# On GitHub.com: New repository
# Name: oliebollen
# Public (required for free GitHub Pages)
# No README, no .gitignore, no license
```

### 2. Clone & Add Files
```bash
git clone https://github.com/kaysessink/oliebollen.git
cd oliebollen

# Copy these files into the folder:
# - index.html
# - admin.html
# - qr-config.json
# (Optional) Create a simple README.md

git add .
git commit -m "Initial commit: oliebollen payment system"
git push origin main
```

### 3. Enable GitHub Pages
1. Go to **Settings** → **Pages** (left sidebar)
2. **Source**: Deploy from a branch
3. **Branch**: `main` / `(root)`
4. Click **Save**
5. Wait 1–2 minutes → Green checkmark appears
6. Your site is live at: `https://kaysessink.github.io/oliebollen/`

### 4. Test the System
| Test | How |
|------|-----|
| **Customer page** | Open `https://kaysessink.github.io/oliebollen/` on phone |
| **Quantity buttons** | Tap 1, 2, 3... → Total updates |
| **Custom amount** | Type number → Total updates |
| **Pay button** | Tap → Should open your banking app (ING, Rabo, ABN, Bunq, Revolut, etc.) |
| **Admin page** | Open `.../admin.html` → Enter PIN `Plornpl1` → Change price → Save |
| **Price sync** | After admin save, open customer page → New price shows |

### 5. Generate & Print QR Code
**Option A: Online (easiest)**
1. Go to `https://www.qr-code-generator.com/` → "URL"
2. Paste: `https://kaysessink.github.io/oliebollen/`
3. Set: Error Correction **High (H)**, Size **1200px**, Margin **4**
4. Download **PNG** (not JPG)
5. Print using the SVG templates below

**Option B: Command line (if you have `qrencode`)**
```bash
qrencode -l H -s 10 -m 4 -o qr.png "https://kaysessink.github.io/oliebollen/"
```

---

## 💰 Changing the Price (Daily Operation)

### Method 1: Admin Page + Git Commit (Permanent)
1. Open `https://kaysessink.github.io/oliebollen/admin.html` on your phone
2. Enter PIN: `Plornpl1`
3. Enter new price (e.g., `1.10` or `1.20`)
4. Tap **Opslaan & Deploy Instructies**
5. Follow the shown git commands:
   ```bash
   git add index.html
   git commit -m "Prijs update: €1,10"
   git push
   ```
6. Wait ~30 seconds → Live on GitHub Pages

### Method 2: Local Test Only (Instant, No Deploy)
1. Open admin page → Change price → Save
2. Open `index.html` directly on your phone (file:// or local server)
3. New price works immediately via `localStorage`
4. **Do this for quick tests during market day**
5. **Still do Method 1 before next market** to make it permanent

---

## 🖨️ Printing Materials

### Required Prints
| Item | Size | Material | Qty |
|------|------|----------|-----|
| Stall Sign | A5 (148×210mm) | 200g paper + **matte laminate** | 1 |
| Lanyard Card | 85×55mm (credit card) | Plastic card or laminated paper | 1–2 |
| Cheat Sheet | A6 (105×148mm) | Plain paper, double-sided | 1 |

### Print Files (in this folder)
- `stall-sign-a5.svg` → Convert to PDF → Print A5
- `lanyard-card.svg` → Convert to PDF → Print 85×55mm
- `cheat-sheet-a6.svg` → Convert to PDF → Print A6 double-sided

**Conversion:** Open SVG in browser → Print → Save as PDF (100% scale, no margins)

### Print Checklist
- [ ] QR code ≥ 60×60mm on A5 sign
- [ ] Matte laminate (no glare in sun)
- [ ] Lanyard card on your body (primary reference)
- [ ] Cheat sheet in apron pocket

---

## 🔒 Security Checklist

### Before First Market
- [ ] **2FA enabled on GitHub** (Authenticator app, not SMS)
- [ ] Repository is **Public** (required for free Pages)
- [ ] Only **you** have write access to repo
- [ ] Admin PIN is **8+ chars** (`Plornpl1` ✓)
- [ ] IBAN hardcoded in JS (not in URL params)
- [ ] No analytics, no tracking, no external scripts

### Each Market Day
- [ ] Check stall sign QR not covered/tampered
- [ ] Lanyard card on you
- [ ] Test payment with 1 oliebol (your own phone)
- [ ] Cash float: €1, €2, €5 coins for non-app customers

### If Something Goes Wrong
| Problem | Fix |
|---------|-----|
| GitHub Pages down | Use local `index.html` on phone (localStorage price works) |
| Customer can't scan | Clean camera lens, better light, hold steady |
| Banking app doesn't open | Tap "Betaal" → wait 2 sec → fallback opens in browser |
| Wrong price shown | Admin page → Save → Git commit → Push |
| PIN forgotten | No recovery — recreate admin.html with new PIN |

---

## 🛠️ Troubleshooting

### "Betaal" button does nothing
- Check: JavaScript enabled? (yes by default)
- Check: HTTPS? (GitHub Pages enforces)
- Try: Refresh page, try again

### Banking app opens but wrong amount
- Check: Admin price saved? (localStorage + git push)
- Check: `index.html` has correct price in localStorage
- Fix: Admin → Save → Git push

### QR code doesn't scan
- Print larger (≥60mm)
- Matte laminate (not glossy)
- Good lighting, no shadows
- Test with 3 phones before market

### "Pagina niet gevonden" on GitHub Pages
- Wait 2 min after push
- Check: Settings → Pages shows green checkmark
- Check: `index.html` exists in repo root (not in subfolder)

---

## 📱 Supported Banks (Deep Links)

| Bank | Scheme | Tested |
|------|--------|--------|
| ING | `intent://` (Android) / Universal | ✅ |
| Rabobank | `rabobank://` | ✅ |
| ABN AMRO | `abnamro://` | ✅ |
| Bunq | `bunq://` | ✅ |
| Revolut | `revolut://` | ✅ |
| Knab | `knab://` | ✅ |
| SNS Bank | `snsbank://` | ✅ |
| RegioBank | `regiobank://` | ✅ |
| ASN Bank | `asnbank://` | ✅ |
| Triodos | `triodos://` | ✅ |
| **Any other** | `https://betaal.link/...` (fallback) | ✅ |

---

## 📞 Support

**No external support** — this is your self-hosted system.
- Code is in your GitHub repo
- You control everything
- No subscriptions, no fees, no vendor lock-in

**Backup plan:** Always carry cash change and a written IBAN card.

---

## 📝 File Reference

```
oliebollen-payment/
├── index.html          # Customer page (main)
├── admin.html          # Admin page (price changes)
├── qr-config.json      # QR generation settings
├── deploy-instructions.md  # This file
├── qr-svg.svg          # QR code (vector)
├── stall-sign-a5.svg   # A5 stall sign
├── lanyard-card.svg    # Credit card size
├── cheat-sheet-a6.svg  # A6 cheat sheet
└── sw.js               # Service worker (optional, for offline)
```

**All files are self-contained. No build step. No dependencies.**