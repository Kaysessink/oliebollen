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

// ====== BUILD UNIVERSAL PAYMENT LINK (betaal.link) ======
// This is the standard Dutch payment flow - works 100% on all devices/browsers
function buildPaymentUrl(amount, description) {
  const iban = CONFIG.iban.replace(/\s/g, '');
  const desc = encodeURIComponent(description);
  const amt = amount.toFixed(2);
  return `https://betaal.link/iban/${iban}/amount/${amt}/description/${desc}`;
}

// ====== PAY BUTTON HANDLER ======
payBtn.addEventListener('click', () => {
  const amount = CONFIG.pricePerItem * selectedQty;
  const description = `${selectedQty} ${selectedQty === 1 ? 'oliebol' : 'oliebollen'} @ ${formatEuro(CONFIG.pricePerItem)}`;
  const paymentUrl = buildPaymentUrl(amount, description);

  // Visual feedback
  payBtn.disabled = true;
  payBtnText.textContent = 'Openen betaalpagina...';

  // Navigate to betaal.link - this ALWAYS works
  // betaal.link shows bank selector, then deep-links to the chosen banking app
  window.location.href = paymentUrl;

  // If user comes back (e.g. closes betaal.link tab), re-enable button
  setTimeout(() => {
    payBtn.disabled = false;
    updateDisplays();
  }, 2000);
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