// ====== CONFIGURATION ======
const CONFIG = {
  iban: 'NL41REVO5533240497',
  name: "Kay's Oliebollen",
  prices: {
    '1.10': { minQty: 1, maxQty: 10, hasCustom: false },
    '1.20': { minQty: 1, maxQty: 9, hasCustom: true }
  },
  deployVersion: 'v8-guaranteed-fit'
};

// ====== STATE ======
let selectedPrice = '1.20';
let selectedQty = 1;
let isCustomQty = false;
let qrCodes = {};

// ====== DOM ELEMENTS ======
let summaryPrice, summaryQty, summaryTotal;
let priceButtons, qtyGrid, customQtyInput;
let showQrBtn, qrModal, qrModalImage, qrModalAmount, qrModalClose;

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

  updateQtyButtons();
  updatePriceButtons();
  updateCustomInput();
}

function updatePriceButtons() {
  if (!priceButtons) return;
  priceButtons.forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.price === selectedPrice);
  });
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

// ====== MODAL QR ======
function openQrModal() {
  if (!qrModal || !qrModalImage || !qrModalAmount) return;

  const priceKey = selectedPrice;
  const qtyKey = selectedQty.toString();
  const qrUrl = qrCodes[priceKey]?.[qtyKey];

  const priceNum = parseFloat(selectedPrice);
  const total = priceNum * selectedQty;

  if (qrUrl && !qrUrl.startsWith('MISSING') && !qrUrl.startsWith('QR_CODE')) {
    qrModalImage.src = qrUrl;
    qrModalAmount.textContent = formatEuro(total);
  } else {
    qrModalImage.src = '';
    qrModalAmount.textContent = 'QR niet beschikbaar';
  }

  qrModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeQrModal() {
  if (!qrModal) return;
  qrModal.classList.remove('open');
  document.body.style.overflow = '';
}

// ====== INITIALIZE ======
async function init() {
  // Get DOM elements
  summaryPrice = document.getElementById('summaryPrice');
  summaryQty = document.getElementById('summaryQty');
  summaryTotal = document.getElementById('summaryTotal');
  priceButtons = document.querySelectorAll('.price-btn[data-price]');
  qtyGrid = document.getElementById('qtyGrid');
  customQtyInput = document.getElementById('customQty');
  showQrBtn = document.getElementById('showQrBtn');
  qrModal = document.getElementById('qrModal');
  qrModalImage = document.getElementById('qrModalImage');
  qrModalAmount = document.getElementById('qrModalAmount');
  qrModalClose = document.getElementById('qrModalClose');

  if (!summaryPrice || !summaryQty || !summaryTotal ||
      priceButtons.length === 0 || !qtyGrid || !customQtyInput ||
      !showQrBtn || !qrModal || !qrModalImage || !qrModalAmount || !qrModalClose) {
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

  // Show QR modal
  showQrBtn.addEventListener('click', openQrModal);

  // Close modal handlers
  qrModalClose.addEventListener('click', closeQrModal);
  qrModal.addEventListener('click', (e) => {
    if (e.target === qrModal) closeQrModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeQrModal();
  });

  // Build initial qty grid and update displays
  buildQtyGrid();
  updateDisplays();

  // Show deploy version
  const versionEl = document.getElementById('deployVersion');
  if (versionEl) versionEl.textContent = 'Deploy: ' + CONFIG.deployVersion;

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