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
let currentModal = null;
let currentKeydownHandler = null;

// ====== DOM ELEMENTS (will be set in init) ======
let priceDisplay, totalDisplay, payBtn, payBtnText, qtyButtons, customQtyInput;

// ====== UTILS ======
function formatEuro(amount) {
  return '€' + amount.toFixed(2).replace('.', ',');
}

function updateDisplays() {
  if (!priceDisplay || !totalDisplay || !payBtnText || !payBtn) return;
  priceDisplay.textContent = formatEuro(CONFIG.pricePerItem);
  const total = CONFIG.pricePerItem * selectedQty;
  totalDisplay.textContent = formatEuro(total);
  payBtnText.textContent = 'Betaal ' + formatEuro(total);
  payBtn.setAttribute('aria-label', 'Betaal ' + formatEuro(total) + ' met je bankapp');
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

// ====== EPC QR CODE GENERATION ======
function buildEPCQRData(amount, description) {
  const iban = CONFIG.iban.replace(/\s/g, '');
  const amountStr = amount.toFixed(2).replace('.', ',');
  const lines = [
    'BCD', '001', '1', 'SCT',
    CONFIG.name, iban, amountStr, '', description,
    '', '', '', '', '', '', '', '', ''
  ];
  return lines.join('\n');
}

function generateQRCode(data) {
  const encoded = encodeURIComponent(data);
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=H&data=${encoded}`;
}

// ====== MODAL FOR PAYMENT ======
function showPaymentModal(amount, description) {
  const qrData = buildEPCQRData(amount, description);
  const qrUrl = generateQRCode(qrData);
  const iban = CONFIG.iban.replace(/\s/g, '');
  const ibanFormatted = iban.replace(/(.{4})/g, '$1 ').trim();
  const amountStr = formatEuro(amount);

  closePaymentModal();

  const modal = document.createElement('div');
  modal.id = 'paymentModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modalTitle');
  modal.innerHTML = `
    <div class="modal-overlay"></div>
    <div class="modal-content">
      <header class="modal-header">
        <h2 id="modalTitle">Betaal ${amountStr}</h2>
        <button class="modal-close" aria-label="Sluiten">✕</button>
      </header>
      <div class="modal-body">
        <p class="modal-instruction">Open je bankapp → <strong>Scan QR-code</strong> of kopieer de gegevens</p>
        <div class="qr-container">
          <img src="${qrUrl}" alt="QR-code voor betaling van ${amountStr}" class="qr-image" onerror="this.onerror=null; this.src='https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=H&data=${encodeURIComponent('BCD\n001\n1\nSCT\nKay\\'s Oliebollen\nNL41REVO5533240497\n' + amount.toFixed(2).replace('.', ',') + '\n\n' + description)}'">
        </div>
        <div class="payment-details">
          <div class="detail-row">
            <span class="detail-label">IBAN</span>
            <span class="detail-value iban-value">${ibanFormatted}</span>
            <button class="copy-btn" data-copy="${iban}" data-msg="IBAN gekopieerd">Kopiëren</button>
          </div>
          <div class="detail-row">
            <span class="detail-label">Bedrag</span>
            <span class="detail-value">${amountStr}</span>
            <button class="copy-btn" data-copy="${amount.toFixed(2)}" data-msg="Bedrag gekopieerd">Kopiëren</button>
          </div>
          <div class="detail-row">
            <span class="detail-label">Naam</span>
            <span class="detail-value">${CONFIG.name}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Omschrijving</span>
            <span class="detail-value">${description}</span>
            <button class="copy-btn" data-copy="${description}" data-msg="Omschrijving gekopieerd">Kopiëren</button>
          </div>
        </div>
        <p class="modal-note">Werkt in alle Nederlandse bankapps: ING, Rabobank, ABN AMRO, Bunq, Revolut, Knab, SNS, RegioBank, ASN, Triodos, en meer.</p>
      </div>
    </div>
  `;

  if (!document.getElementById('modalStyles')) {
    const styles = document.createElement('style');
    styles.id = 'modalStyles';
    styles.textContent = `
      #paymentModal { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; font-family: inherit; }
      .modal-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); }
      .modal-content { position: relative; background: var(--white); border-radius: var(--radius); max-width: 380px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.2); animation: modalIn 0.2s ease; overflow: hidden; border: 2px solid var(--cream-dark); }
      @keyframes modalIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      .modal-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--cream-dark); }
      .modal-header h2 { font-size: 20px; font-weight: 700; color: var(--green); }
      .modal-close { background: none; border: none; font-size: 24px; color: var(--text-light); cursor: pointer; padding: 4px; line-height: 1; }
      .modal-body { padding: 20px; }
      .modal-instruction { font-size: 15px; color: var(--text); margin-bottom: 16px; text-align: center; line-height: 1.5; }
      .qr-container { text-align: center; margin: 16px 0; }
      .qr-image { max-width: 100%; height: auto; border-radius: 12px; border: 2px solid var(--cream-dark); background: white; }
      .payment-details { background: var(--cream); border-radius: var(--radius-sm); padding: 16px; }
      .detail-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--cream-dark); }
      .detail-row:last-child { border-bottom: none; }
      .detail-label { font-size: 12px; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; min-width: 80px; flex-shrink: 0; }
      .detail-value { flex: 1; font-size: 15px; font-weight: 600; color: var(--text); word-break: break-all; }
      .iban-value { font-family: monospace; letter-spacing: 0.5px; }
      .copy-btn { background: var(--green); color: white; border: none; border-radius: 8px; padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: background 0.1s; }
      .copy-btn:hover { background: var(--green-dark); }
      .copy-btn:active { transform: scale(0.97); }
      .modal-note { font-size: 12px; color: var(--text-light); text-align: center; margin-top: 16px; line-height: 1.5; }
    `;
    document.head.appendChild(styles);
  }

  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';
  currentModal = modal;

  modal.querySelector('.modal-overlay').addEventListener('click', closePaymentModal);
  modal.querySelector('.modal-close').addEventListener('click', closePaymentModal);
  modal.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => copyToClipboard(btn.dataset.copy, btn.dataset.msg));
  });

  modal.querySelector('.modal-close').focus();

  currentKeydownHandler = (e) => { if (e.key === 'Escape') closePaymentModal(); };
  document.addEventListener('keydown', currentKeydownHandler);
}

function closePaymentModal() {
  if (currentModal) {
    currentModal.remove();
    currentModal = null;
    document.body.style.overflow = '';
  }
  if (currentKeydownHandler) {
    document.removeEventListener('keydown', currentKeydownHandler);
    currentKeydownHandler = null;
  }
}

function copyToClipboard(text, successMsg) {
  navigator.clipboard.writeText(text).then(() => {
    showToast(successMsg);
  }).catch(() => {
    showToast('Kopiëren mislukt');
  });
}

function showToast(message) {
  const existing = document.getElementById('toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
    background: var(--green); color: white; padding: 12px 24px;
    border-radius: 100px; font-size: 14px; font-weight: 600;
    box-shadow: var(--shadow); z-index: 1100; animation: toastIn 0.2s ease;
  `;
  if (!document.getElementById('toastStyles')) {
    const s = document.createElement('style');
    s.id = 'toastStyles';
    s.textContent = `@keyframes toastIn { from { opacity: 0; transform: translateX(-50%) translateY(20px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }`;
    document.head.appendChild(s);
  }
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

// ====== INITIALIZE ======
function init() {
  // Get DOM elements
  priceDisplay = document.getElementById('priceDisplay');
  totalDisplay = document.getElementById('totalDisplay');
  payBtn = document.getElementById('payBtn');
  payBtnText = document.getElementById('payBtnText');
  qtyButtons = document.querySelectorAll('.qty-btn[data-qty]');
  customQtyInput = document.getElementById('customQty');

  // Debug: show element status on page
  const debugDiv = document.createElement('div');
  debugDiv.id = 'debugInfo';
  debugDiv.style.cssText = 'position:fixed;top:10px;right:10px;background:#1a5f3a;color:white;padding:8px 12px;font-size:11px;font-family:monospace;z-index:9999;border-radius:8px;max-width:300px;';
  debugDiv.innerHTML = `
    priceDisplay: ${priceDisplay ? '✓' : '✗'}<br>
    totalDisplay: ${totalDisplay ? '✓' : '✗'}<br>
    payBtn: ${payBtn ? '✓' : '✗'}<br>
    payBtnText: ${payBtnText ? '✓' : '✗'}<br>
    qtyButtons: ${qtyButtons.length}<br>
    customQty: ${customQtyInput ? '✓' : '✗'}
  `;
  document.body.appendChild(debugDiv);
  setTimeout(() => debugDiv.remove(), 5000);

  if (!priceDisplay || !totalDisplay || !payBtn || !payBtnText || qtyButtons.length === 0 || !customQtyInput) {
    console.error('Missing DOM elements');
    return;
  }

  // Event listeners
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

  payBtn.addEventListener('click', () => {
    const amount = CONFIG.pricePerItem * selectedQty;
    const description = `${selectedQty} ${selectedQty === 1 ? 'oliebol' : 'oliebollen'} @ ${formatEuro(CONFIG.pricePerItem)}`;
    showPaymentModal(amount, description);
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

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}