// ====== CONFIGURATION ======
const CONFIG = {
  iban: 'NL41REVO5533240497',
  name: "Kay's Oliebollen",
  description: 'Oliebollen',
  pricePerItem: 1.20, // Will be overridden by localStorage if admin changed it
  minPrice: 0.50,
  maxPrice: 10.00,
  step: 0.05
};

// Load price from localStorage (set by admin page)
try {
  const storedPrice = localStorage.getItem('oliebollen_price');
  if (storedPrice) {
    const parsed = parseFloat(storedPrice);
    if (!isNaN(parsed) && parsed >= CONFIG.minPrice && parsed <= CONFIG.maxPrice) {
      CONFIG.pricePerItem = parsed;
    }
  }
} catch (e) { /* ignore localStorage errors */ }

// ====== STATE ======
let selectedQty = 1;

// ====== DOM ELEMENTS ======
const priceDisplay = document.getElementById('priceDisplay');
const totalDisplay = document.getElementById('totalDisplay');
const payBtn = document.getElementById('payBtn');
const payBtnText = document.getElementById('payBtnText');
const qtyButtons = document.querySelectorAll('.qty-btn[data-qty]');
const customQtyInput = document.getElementById('customQty');

// ====== INIT ======
function formatEuro(amount) {
  return '€' + amount.toFixed(2).replace('.', ',');
}

function updateDisplays() {
  priceDisplay.textContent = formatEuro(CONFIG.pricePerItem);
  const total = CONFIG.pricePerItem * selectedQty;
  totalDisplay.textContent = formatEuro(total);
  payBtnText.textContent = 'Betaal ' + formatEuro(total);
  payBtn.setAttribute('aria-label', 'Betaal ' + formatEuro(total) + ' met je bankapp');
}

function setQty(qty) {
  selectedQty = Math.max(1, Math.min(99, Math.floor(qty)));
  qtyButtons.forEach(btn => {
    const btnQty = parseInt(btn.dataset.qty, 10);
    btn.classList.toggle('selected', btnQty === selectedQty);
  });
  customQtyInput.value = '';
  updateDisplays();
}

// ====== EVENT LISTENERS ======
qtyButtons.forEach(btn => {
  btn.addEventListener('click', () => setQty(parseInt(btn.dataset.qty, 10)));
});

customQtyInput.addEventListener('input', (e) => {
  const val = e.target.value.trim();
  if (val === '') return;
  const qty = parseInt(val, 10);
  if (!isNaN(qty) && qty >= 1 && qty <= 99) {
    setQty(qty);
    qtyButtons.forEach(btn => btn.classList.remove('selected'));
  }
});

customQtyInput.addEventListener('blur', () => {
  if (customQtyInput.value.trim() === '') {
    customQtyInput.value = selectedQty;
  }
});

// ====== BUILD DEEP LINKS ======
function buildDeepLinks(amount, description) {
  const iban = CONFIG.iban.replace(/\s/g, '');
  const desc = encodeURIComponent(description);
  const amt = amount.toFixed(2);
  const amtCents = Math.round(amount * 100);

  return {
    // ING (Android): intent://scan/#Intent;scheme=ing;action=nl.ing.mobile.banking.payment.PaymentActivity;S.iban=...;S.amount=...;S.description=...;end
    ing: `intent://scan/#Intent;scheme=ing;action=nl.ing.mobile.banking.payment.PaymentActivity;S.iban=${iban};S.amount=${amt};S.description=${desc};end`,

    // Rabobank: rabobank://payment?iban=...&amount=...&description=...
    rabobank: `rabobank://payment?iban=${iban}&amount=${amt}&description=${desc}`,

    // ABN AMRO: abnamro://payment?iban=...&amount=...&description=...
    abnamro: `abnamro://payment?iban=${iban}&amount=${amt}&description=${desc}`,

    // Bunq: bunq://pay?iban=...&amount=...&description=... (amount in cents)
    bunq: `bunq://pay?iban=${iban}&amount=${amtCents}&description=${desc}`,

    // Revolut: revolut://pay?iban=...&amount=...&description=...
    revolut: `revolut://pay?iban=${iban}&amount=${amt}&description=${desc}`,

    // Knab: knab://payment?iban=...&amount=...&description=...
    knab: `knab://payment?iban=${iban}&amount=${amt}&description=${desc}`,

    // SNS: snsbank://payment?iban=...&amount=...&description=...
    sns: `snsbank://payment?iban=${iban}&amount=${amt}&description=${desc}`,

    // RegioBank: regiobank://payment?iban=...&amount=...&description=...
    regiobank: `regiobank://payment?iban=${iban}&amount=${amt}&description=${desc}`,

    // ASN: asnbank://payment?iban=...&amount=...&description=...
    asn: `asnbank://payment?iban=${iban}&amount=${amt}&description=${desc}`,

    // Triodos: triodos://payment?iban=...&amount=...&description=...
    triodos: `triodos://payment?iban=${iban}&amount=${amt}&description=${desc}`,

    // Universal web fallback - shows payment details for manual entry
    universal: `data:text/html,${encodeURIComponent(buildPaymentPage(amount, description))}`
  };
}

// Build a self-contained payment details page (data: URL - works offline)
function buildPaymentPage(amount, description) {
  const iban = CONFIG.iban.replace(/\s/g, '');
  const ibanFormatted = iban.replace(/(.{4})/g, '$1 ').trim();
  const amountStr = formatEuro(amount);
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Betalen - ${CONFIG.name}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif}
body{background:#fdfbf7;color:#1a1a1a;min-height:100vh;padding:20px;display:flex;flex-direction:column;align-items:center}
.card{background:#fff;border-radius:16px;padding:24px;max-width:400px;width:100%;box-shadow:0 4px 12px rgba(0,0,0,.1);border:2px solid #f5f0e8}
h1{color:#1a5f3a;font-size:24px;margin-bottom:4px;text-align:center}
.subtitle{color:#666;font-size:14px;text-align:center;margin-bottom:24px}
.detail{background:#fdfbf7;border:1px solid #f5f0e8;border-radius:12px;padding:16px;margin:12px 0}
.detail-label{font-size:12px;color:#666;text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px}
.detail-value{font-size:18px;font-weight:700;color:#1a1a1a;word-break:break-all}
.iban-value{font-family:monospace;font-size:16px;letter-spacing:.5px}
.btn{width:100%;padding:16px;border:none;border-radius:12px;font-size:18px;font-weight:700;cursor:pointer;margin-top:8px}
.btn-primary{background:#1a5f3a;color:#fff}
.btn-secondary{background:#f5f0e8;color:#1a5f3a;border:1px solid #1a5f3a}
.btn:active{transform:scale(.98)}
.note{font-size:13px;color:#666;text-align:center;margin-top:16px;line-height:1.5}
</style></head><body>
<div class="card">
<h1>${CONFIG.name}</h1>
<p class="subtitle">Betaaldetails voor handmatige invoer</p>
<div class="detail"><div class="detail-label">Bedrag</div><div class="detail-value">${amountStr}</div></div>
<div class="detail"><div class="detail-label">IBAN</div><div class="detail-value iban-value" id="ibanDisplay">${ibanFormatted}</div></div>
<div class="detail"><div class="detail-label">Naam</div><div class="detail-value">${CONFIG.name}</div></div>
<div class="detail"><div class="detail-label">Omschrijving</div><div class="detail-value">${description}</div></div>
<button class="btn btn-primary" onclick="copyText('${iban}')">IBAN kopiëren</button>
<button class="btn btn-secondary" onclick="copyText('${amountStr.replace('€','').replace(',','.')}')">Bedrag kopiëren</button>
<button class="btn btn-secondary" onclick="copyText('${description}')">Omschrijving kopiëren</button>
<p class="note">Open je bankapp → Nieuwe overschrijving → Plak gegevens → Bevestig</p>
</div>
<script>
function copyText(text){
  navigator.clipboard.writeText(text).then(()=>{
    alert('Gekopieerd: '+text);
  });
}
</script></body></html>`;
}

// ====== PAY BUTTON HANDLER ======
payBtn.addEventListener('click', () => {
  const amount = CONFIG.pricePerItem * selectedQty;
  const description = `${selectedQty} ${selectedQty === 1 ? 'oliebol' : 'oliebollen'} @ ${formatEuro(CONFIG.pricePerItem)}`;
  const links = buildDeepLinks(amount, description);

  // Visual feedback
  payBtn.disabled = true;
  payBtnText.textContent = 'Openen bankapp...';

  // Try direct deep link first (works on many Android devices)
  // We try the most popular banks first
  const schemes = [
    { key: 'ing', label: 'ING' },
    { key: 'rabobank', label: 'Rabobank' },
    { key: 'abnamro', label: 'ABN AMRO' },
    { key: 'bunq', label: 'Bunq' },
    { key: 'revolut', label: 'Revolut' }
  ];

  let tried = false;

  for (const { key, label } of schemes) {
    if (links[key]) {
      tried = true;
      // Try direct navigation - this works on Android for many banks
      window.location.href = links[key];
      break;
    }
  }

  // If no direct link tried (iOS) or as fallback, show payment details page
  setTimeout(() => {
    if (payBtn.disabled) { // Still disabled = deep link didn't take user away
      // Show the payment details page
      window.location.href = links.universal;
    }
    payBtn.disabled = false;
    updateDisplays();
  }, 1500);
});

// ====== INITIALIZE ======
updateDisplays();
setQty(1);

// Service Worker registration for offline support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* ignore */ });
  });
}