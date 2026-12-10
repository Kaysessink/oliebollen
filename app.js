// ====== CONFIGURATION ======
const CONFIG = {
  iban: 'NL41REVO5533240497',
  name: "Kay's Oliebollen",
  description: 'Oliebollen',
  pricePerItem: 1.20,
  minPrice: 0.50,
  maxPrice: 10.00,
  step: 0.05
};

try {
  const storedPrice = localStorage.getItem('oliebollen_price');
  if (storedPrice) {
    const parsed = parseFloat(storedPrice);
    if (!isNaN(parsed) && parsed >= CONFIG.minPrice && parsed <= CONFIG.maxPrice) {
      CONFIG.pricePerItem = parsed;
    }
  }
} catch (e) { }

// ====== STATE ======
let selectedQty = 1;

// ====== DOM ELEMENTS ======
let priceDisplay, totalDisplay, qtyButtons, customQtyInput, qrImage, qrAmount, qrIban, qrDescription;

// ====== UTILS ======
function formatEuro(amount) {
  return '€' + amount.toFixed(2).replace('.', ',');
}

function updateDisplays() {
  if (!priceDisplay || !totalDisplay || !qrAmount || !qrIban || !qrDescription) return;
  priceDisplay.textContent = formatEuro(CONFIG.pricePerItem);
  const total = CONFIG.pricePerItem * selectedQty;
  totalDisplay.textContent = formatEuro(total);
  qrAmount.textContent = formatEuro(total);
  updateQRCode(total);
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

// ====== EPC QR CODE (SEPA standard v2 - exact format for NL banks) ======
function buildEPCQRData(amount, description) {
  const iban = CONFIG.iban.replace(/\s/g, '');
  const amountStr = amount.toFixed(2).replace('.', ','); // comma decimal, no € symbol
  const bic = 'REVONL21'; // Revolut BIC
  // Clean name: only ASCII letters, numbers, spaces, & and -
  const cleanName = CONFIG.name.replace(/['']/g, '').replace(/[^a-zA-Z0-9\s&-]/g, '');
  // Clean description: only ASCII, no € symbol, max 140 chars
  const cleanDesc = description.replace(/[€]/g, 'EUR').replace(/[^a-zA-Z0-9\s@.,&-]/g, '').substring(0, 140);

  const lines = [
    'BCD',           // 0: Service tag
    '002',           // 1: Version 002 = EPC standard
    '1',             // 2: Character set 1 = UTF-8
    'SCT',           // 3: SEPA Credit Transfer
    cleanName,       // 4: Beneficiary name (max 70)
    iban,            // 5: IBAN (no spaces)
    amountStr,       // 6: Amount EUR with comma (e.g. "3,60")
    '',              // 7: Purpose (4 chars, empty)
    cleanDesc,       // 8: Remittance unstructured (max 140)
    '',              // 9: Remittance structured (empty)
    '', '', '', '',  // 10-13: Reserved
    '',              // 14: Reserved
    '',              // 15: Reserved
    bic              // 16: BIC (optional)
  ];
  return lines.join('\n');
}

function generateQRCode(data) {
  const encoded = encodeURIComponent(data);
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=H&data=${encoded}`;
}

function updateQRCode(amount) {
  if (!qrImage || !qrIban || !qrDescription) return;
  const description = `${selectedQty} ${selectedQty === 1 ? 'oliebol' : 'oliebollen'} @ ${formatEuro(CONFIG.pricePerItem)}`;
  const qrData = buildEPCQRData(amount, description);
  const qrUrl = generateQRCode(qrData);

  // Update QR image with fallback
  qrImage.src = qrUrl;
  qrImage.onerror = () => {
    qrImage.onerror = null;
    qrImage.src = generateQRCode(buildEPCQRData(amount, description).replace(/\n/g, '\\n'));
  };

  // Update displayed info
  const iban = CONFIG.iban.replace(/\s/g, '');
  qrIban.textContent = iban.replace(/(.{4})/g, '$1 ').trim();
  qrDescription.textContent = description;
}

// ====== INITIALIZE ======
function init() {
  priceDisplay = document.getElementById('priceDisplay');
  totalDisplay = document.getElementById('totalDisplay');
  qtyButtons = document.querySelectorAll('.qty-btn[data-qty]');
  customQtyInput = document.getElementById('customQty');
  qrImage = document.getElementById('qrImage');
  qrAmount = document.getElementById('qrAmount');
  qrIban = document.getElementById('qrIban');
  qrDescription = document.getElementById('qrDescription');

  if (!priceDisplay || !totalDisplay || qtyButtons.length === 0 || !customQtyInput || !qrImage || !qrAmount || !qrIban || !qrDescription) {
    console.error('Missing DOM elements');
    return;
  }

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

  updateDisplays();
  setQty(1);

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