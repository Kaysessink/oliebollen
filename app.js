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

// ====== DEEP LINK GENERATION ======
function buildDeepLinks(amount, description) {
  const iban = CONFIG.iban.replace(/\s/g, '');
  const desc = encodeURIComponent(description);
  const amt = amount.toFixed(2);
  const amtCents = Math.round(amount * 100);

  return {
    // ING: intent://scan/#Intent;scheme=ing;action=nl.ing.mobile.banking.payment.PaymentActivity;S.iban=...;S.amount=...;S.description=...;end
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

    // Universal fallback: https://betaal.link/iban/.../amount/.../description/...
    universal: `https://betaal.link/iban/${iban}/amount/${amt}/description/${desc}`
  };
}

function tryDeepLink(url) {
  return new Promise((resolve) => {
    const start = Date.now();
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = url;
    document.body.appendChild(iframe);

    // If we return quickly, the app didn't open
    setTimeout(() => {
      document.body.removeChild(iframe);
      // If less than 500ms passed, likely no app handled it
      resolve(Date.now() - start > 500);
    }, 800);
  });
}

async function openBankingApp(amount, description) {
  const links = buildDeepLinks(amount, description);

  // Try known bank schemes first (order: most popular in NL)
  const schemes = [
    'ing', 'rabobank', 'abnamro', 'bunq', 'revolut',
    'knab', 'sns', 'regiobank', 'asn', 'triodos'
  ];

  for (const scheme of schemes) {
    if (links[scheme]) {
      const opened = await tryDeepLink(links[scheme]);
      if (opened) return true;
    }
  }

  // Fallback to universal web link
  window.location.href = links.universal;
  return true;
}

// ====== PAY BUTTON HANDLER ======
payBtn.addEventListener('click', async () => {
  const amount = CONFIG.pricePerItem * selectedQty;
  const description = `${selectedQty} ${selectedQty === 1 ? 'oliebol' : 'oliebollen'} @ ${formatEuro(CONFIG.pricePerItem)}`;

  payBtn.disabled = true;
  payBtnText.textContent = 'Openen bankapp...';

  try {
    await openBankingApp(amount, description);
  } catch (e) {
    // Fallback already handled in openBankingApp
  } finally {
    setTimeout(() => {
      payBtn.disabled = false;
      updateDisplays();
    }, 1500);
  }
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