// ====== CONFIGURATION ======
const CONFIG = {
  iban: 'NL41REVO5533240497',
  name: "Kay's Oliebollen",
  prices: {
    '1.10': { minQty: 1, maxQty: 10, hasCustom: false },
    '1.20': { minQty: 1, maxQty: 9, hasCustom: true }
  }
};

// ====== STATE ======
let selectedPrice = '1.20';
let selectedQty = 1;
let isCustomQty = false;
let showingCustomer = false;
let qrCodes = {};

// ====== DOM ELEMENTS ======
let summaryPrice, summaryQty, summaryTotal, qrImage, qrInstruction;
let priceButtons, qtyGrid, customQtyInput, toggleControls, controlsSection;

// ====== UTILS ======
function formatEuro(amount) {
  return '€' + amount.toFixed(2).replace('.', ',');
}

function getPriceConfig() {
  return CONFIG.prices[selectedPrice];
}

function getMaxQty() {
  return getPriceConfig().maxQty;
}

function updateDisplays() {
  const priceNum = parseFloat(selectedPrice);
  const total = priceNum * selectedQty;

  if (summaryPrice) summaryPrice.textContent = formatEuro(priceNum);
  if (summaryQty) summaryQty.textContent = isCustomQty ? selectedQty + ' (aangepast)' : selectedQty;
  if (summaryTotal) summaryTotal.textContent = formatEuro(total);

  updateQRCode();
  updateQtyButtons();
  updatePriceButtons();
  updateCustomInput();
}

function updatePriceButtons() {
  if (!priceButtons) return;
  priceButtons.forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.price === selectedPrice);
  });
  // Rebuild qty grid when price changes
  buildQtyGrid();
}

function buildQtyGrid() {
  if (!qtyGrid) return;
  const config = getPriceConfig();
  const maxQty = config.maxQty;

  qtyGrid.innerHTML = '';
  for (let i = 1; i <= maxQty; i++) {
    const btn = document.createElement('button');
    btn.className = 'control-btn';
    btn.dataset.qty = i;
    btn.textContent = i;
    btn.setAttribute('aria-label', i + (i === 1 ? ' oliebol' : ' oliebollen'));
    btn.addEventListener('click', () => setQty(i, false));
    qtyGrid.appendChild(btn);
  }
}

function updateQtyButtons() {
  if (!qtyGrid) return;
  qtyGrid.querySelectorAll('.control-btn').forEach(btn => {
    const btnQty = parseInt(btn.dataset.qty, 10);
    btn.classList.toggle('selected', !isCustomQty && btnQty === selectedQty);
  });
}

function updateCustomInput() {
  if (!customQtyInput) return;
  const config = getPriceConfig();

  if (config.hasCustom) {
    customQtyInput.style.display = 'block';
    if (isCustomQty) {
      customQtyInput.value = selectedQty;
    } else {
      customQtyInput.value = '';
      customQtyInput.placeholder = 'Aangepast aantal (1-99)';
    }
  } else {
    customQtyInput.style.display = 'none';
    isCustomQty = false;
  }
}

function setQty(qty, custom = false) {
  const config = getPriceConfig();
  const maxQty = config.maxQty;

  if (custom) {
    isCustomQty = true;
    selectedQty = Math.max(1, Math.min(99, Math.floor(qty)));
  } else {
    isCustomQty = false;
    selectedQty = Math.max(config.minQty, Math.min(maxQty, Math.floor(qty)));
  }
  updateDisplays();
}

function setPrice(price) {
  if (!CONFIG.prices[price]) return;
  selectedPrice = price;
  // Reset quantity to 1 when price changes
  selectedQty = 1;
  isCustomQty = false;
  try { localStorage.setItem('oliebollen_price', price); } catch (e) {}
  updateDisplays();
}

// ====== QR CODE LOADING ======
async function loadQRCodes() {
  try {
    const response = await fetch('qr-codes.json');
    if (response.ok) {
      qrCodes = await response.json();
    } else {
      console.warn('Could not load qr-codes.json');
    }
  } catch (e) {
    console.warn('Error loading qr-codes.json:', e);
  }
}

function updateQRCode() {
  if (!qrImage || !qrInstruction) return;

  const priceKey = selectedPrice;
  const qtyKey = selectedQty.toString();

  const qrUrl = qrCodes[priceKey]?.[qtyKey];

  if (qrUrl && !qrUrl.startsWith('MISSING') && !qrUrl.startsWith('QR_CODE')) {
    qrImage.src = qrUrl;
    qrImage.style.display = 'block';
    qrInstruction.textContent = 'Scan deze QR-code om te betalen';
  } else {
    qrImage.style.display = 'none';
    qrInstruction.textContent = 'QR-code niet beschikbaar voor deze combinatie';
  }
}

function toggleCustomerView() {
  showingCustomer = !showingCustomer;
  document.body.classList.toggle('showing-customer', showingCustomer);
  if (toggleControls) {
    toggleControls.textContent = showingCustomer
      ? 'Toon bediening'
      : 'Toon aan klant (verberg bediening)';
  }
}

// ====== INITIALIZE ======
async function init() {
  // Get DOM elements
  summaryPrice = document.getElementById('summaryPrice');
  summaryQty = document.getElementById('summaryQty');
  summaryTotal = document.getElementById('summaryTotal');
  qrImage = document.getElementById('qrImage');
  qrInstruction = document.getElementById('qrInstruction');
  priceButtons = document.querySelectorAll('.price-btn[data-price]');
  qtyGrid = document.getElementById('qtyGrid');
  customQtyInput = document.getElementById('customQty');
  toggleControls = document.getElementById('toggleControls');
  controlsSection = document.getElementById('controlsSection');

  if (!summaryPrice || !summaryQty || !summaryTotal || !qrImage || !qrInstruction ||
      priceButtons.length === 0 || !qtyGrid || !customQtyInput || !toggleControls) {
    console.error('Missing DOM elements');
    return;
  }

  // Load QR codes first
  await loadQRCodes();

  // Price buttons
  priceButtons.forEach(btn => {
    btn.addEventListener('click', () => setPrice(btn.dataset.price));
  });

  // Custom quantity input
  customQtyInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (val === '') return;
    const qty = parseInt(val, 10);
    if (!isNaN(qty) && qty >= 1 && qty <= 99) {
      setQty(qty, true);
    }
  });

  customQtyInput.addEventListener('blur', () => {
    if (customQtyInput.value.trim() === '' && isCustomQty) {
      customQtyInput.value = selectedQty;
    }
  });

  // Toggle customer view
  toggleControls.addEventListener('click', toggleCustomerView);

  // Build initial qty grid and update displays
  buildQtyGrid();
  updateDisplays();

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