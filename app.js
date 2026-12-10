// ====== CONFIGURATION ======
const CONFIG = {
  iban: 'NL41REVO5533240497',
  name: "Kay's Oliebollen",
  description: 'Oliebollen',
  pricePerItem: 1.20, // Default, overridden by admin or price selector
  prices: [1.10, 1.20] // Available prices
};

try {
  const storedPrice = localStorage.getItem('oliebollen_price');
  if (storedPrice) {
    const parsed = parseFloat(storedPrice);
    if (!isNaN(parsed) && CONFIG.prices.includes(parsed)) {
      CONFIG.pricePerItem = parsed;
    }
  }
} catch (e) { }

// ====== STATE ======
let selectedQty = 1;
let selectedPrice = CONFIG.pricePerItem;
let qrCodes = {};

// ====== DOM ELEMENTS ======
let priceDisplay, totalDisplay, qtyButtons, customQtyInput, qrImage, qrAmount, qrIban, qrDescription, priceButtons;

// ====== UTILS ======
function formatEuro(amount) {
  return '€' + amount.toFixed(2).replace('.', ',');
}

function updateDisplays() {
  if (!priceDisplay || !totalDisplay || !qrAmount || !qrIban || !qrDescription) return;
  priceDisplay.textContent = formatEuro(selectedPrice);
  const total = selectedPrice * selectedQty;
  totalDisplay.textContent = formatEuro(total);
  qrAmount.textContent = formatEuro(total);
  updateQRCode();
  updatePriceButtons();
}

function setQty(qty) {
  selectedQty = Math.max(1, Math.min(99, Math.floor(qty)));
  if (qtyButtons) {
    qtyButtons.forEach(btn => {
      const btnQty = parseInt(btn.dataset.qty, 10);
      btn.classList.toggle('selected', btnQty === selectedQty);
    });
  }
  if (customQtyInput) customQtyInput.value = '';
  updateDisplays();
}

function setPrice(price) {
  selectedPrice = price;
  try { localStorage.setItem('oliebollen_price', price.toFixed(2)); } catch (e) {}
  if (priceButtons) {
    priceButtons.forEach(btn => {
      btn.classList.toggle('selected', parseFloat(btn.dataset.price) === price);
    });
  }
  updateDisplays();
}

function updatePriceButtons() {
  if (!priceButtons) return;
  priceButtons.forEach(btn => {
    btn.classList.toggle('selected', parseFloat(btn.dataset.price) === selectedPrice);
  });
}

// ====== LOAD QR CODES FROM JSON ======
async function loadQRCodes() {
  try {
    const response = await fetch('qr-codes.json');
    if (response.ok) {
      qrCodes = await response.json();
    } else {
      console.warn('Could not load qr-codes.json, using fallback');
    }
  } catch (e) {
    console.warn('Error loading qr-codes.json:', e);
  }
}

function updateQRCode() {
  if (!qrImage || !qrIban || !qrDescription) return;

  const priceKey = selectedPrice.toFixed(2); // "1.10" or "1.20"
  const qtyKey = selectedQty.toString();

  const qrUrl = qrCodes[priceKey]?.[qtyKey];

  if (qrUrl) {
    qrImage.src = qrUrl;
    qrImage.style.display = 'block';
    qrImage.onerror = () => {
      qrImage.style.display = 'none';
      console.warn('QR image failed to load:', qrUrl);
    };
  } else {
    qrImage.style.display = 'none';
  }

  // Update displayed info
  const iban = CONFIG.iban.replace(/\s/g, '');
  qrIban.textContent = iban.replace(/(.{4})/g, '$1 ').trim();
  const desc = `${selectedQty} ${selectedQty === 1 ? 'oliebol' : 'oliebollen'} @ ${formatEuro(selectedPrice)}`;
  qrDescription.textContent = desc;
}

// ====== INITIALIZE ======
async function init() {
  priceDisplay = document.getElementById('priceDisplay');
  totalDisplay = document.getElementById('totalDisplay');
  qtyButtons = document.querySelectorAll('.qty-btn[data-qty]');
  customQtyInput = document.getElementById('customQty');
  qrImage = document.getElementById('qrImage');
  qrAmount = document.getElementById('qrAmount');
  qrIban = document.getElementById('qrIban');
  qrDescription = document.getElementById('qrDescription');
  priceButtons = document.querySelectorAll('.price-btn[data-price]');

  if (!priceDisplay || !totalDisplay || qtyButtons.length === 0 || !customQtyInput || !qrImage || !qrAmount || !qrIban || !qrDescription) {
    console.error('Missing DOM elements');
    return;
  }

  // Load QR codes first
  await loadQRCodes();

  // Quantity buttons
  qtyButtons.forEach(btn => {
    btn.addEventListener('click', () => setQty(parseInt(btn.dataset.qty, 10)));
  });

  // Custom quantity input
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

  // Price buttons (€1.10 / €1.20)
  priceButtons.forEach(btn => {
    btn.addEventListener('click', () => setPrice(parseFloat(btn.dataset.price)));
  });

  // Initial display
  updateDisplays();
  setQty(1);

  // Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => { });
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}