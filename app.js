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
const priceDisplay = document.getElementById('priceDisplay');
const totalDisplay = document.getElementById('totalDisplay');
const payBtn = document.getElementById('payBtn');
const payBtnText = document.getElementById('payBtnText');
const qtyButtons = document.querySelectorAll('.qty-btn[data-qty]');
const customQtyInput = document.getElementById('customQty');

// ====== UTILS ======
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

// ====== EPC QR CODE GENERATION ======
function buildEPCQRData(amount, description) {
  const iban = CONFIG.iban.replace(/\s/g, '');
  const amountStr = amount.toFixed(2).replace('.', ',');
  const bic = 'REVONL21'; // Revolut BIC

  // EPC QR Code format (SEPA Credit Transfer)
  // BCD (Belgian Mobile ID) / EPC standard
  const lines = [
    'BCD',                    // Service tag
    '001',                    // Version
    '1',                      // Character set (1 = UTF-8)
    'SCT',                    // SEPA Credit Transfer
    CONFIG.name,              // Beneficiary name
    iban,                     // IBAN
    amountStr,                // Amount in EUR (comma decimal)
    '',                       // Purpose (empty)
    description,              // Remittance information
    '', '', '', '', '', '', '', '', '' // Reserved fields
  ];
  return lines.join('\n');
}

function generateQRCode(data) {
  // Use a simple QR code generator via Google Chart API (reliable, no auth)
  // Or use a lightweight JS library - but for simplicity and reliability:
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

  // Remove existing modal
  const existing = document.getElementById('paymentModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'paymentModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modalTitle');
  modal.innerHTML = `
    <div class="modal-overlay" onclick="closePaymentModal()"></div>
    <div class="modal-content">
      <header class="modal-header">
        <h2 id="modalTitle">Betaal ${amountStr}</h2>
        <button class="modal-close" onclick="closePaymentModal()" aria-label="Sluiten">✕</button>
      </header>
      <div class="modal-body">
        <p class="modal-instruction">Open je bankapp → <strong>Scan QR-code</strong> of kopieer de gegevens</p>

        <div class="qr-container">
          <img src="${qrUrl}" alt="QR-code voor betaling van ${amountStr}" class="qr-image" onerror="this.onerror=null; this.src='https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=H&data=${encodeURIComponent('BCD\n001\n1\nSCT\nKay\\'s Oliebollen\nNL41REVO5533240497\n' + amount.toFixed(2).replace('.', ',') + '\n\n' + description)}'">
        </div>

        <div class="payment-details">
          <div class="detail-row">
            <span class="detail-label">IBAN</span>
            <span class="detail-value iban-value" id="modalIban">${ibanFormatted}</span>
            <button class="copy-btn" onclick="copyToClipboard('${iban}', 'IBAN gekopieerd')">Kopiëren</button>
          </div>
          <div class="detail-row">
            <span class="detail-label">Bedrag</span>
            <span class="detail-value" id="modalAmount">${amountStr}</span>
            <button class="copy-btn" onclick="copyToClipboard('${amount.toFixed(2)}', 'Bedrag gekopieerd')">Kopiëren</button>
          </div>
          <div class="detail-row">
            <span class="detail-label">Naam</span>
            <span class="detail-value">${CONFIG.name}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Omschrijving</span>
            <span class="detail-value">${description}</span>
            <button class="copy-btn" onclick="copyToClipboard('${description}', 'Omschrijving gekopieerd')">Kopiëren</button>
          </div>
        </div>

        <p class="modal-note">Werkt in alle Nederlandse bankapps: ING, Rabobank, ABN AMRO, Bunq, Revolut, Knab, SNS, RegioBank, ASN, Triodos, en meer.</p>
      </div>
    </div>
  `;

  // Add styles if not present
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

  // Focus trap
  const closeBtn = modal.querySelector('.modal-close');
  closeBtn.focus();

  // ESC to close
  function onKeyDown(e) {
    if (e.key === 'Escape') closePaymentModal();
  }
  document.addEventListener('keydown', onKeyDown);
  modal.dataset.listener = 'true';
}

function closePaymentModal() {
  const modal = document.getElementById('paymentModal');
  if (modal) {
    modal.remove();
    document.body.style.overflow = '';
  }
  document.removeEventListener('keydown', onKeyDown);
}

function copyToClipboard(text, successMsg) {
  navigator.clipboard.writeText(text).then(() => {
    // Show toast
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

payBtn.addEventListener('click', () => {
  const amount = CONFIG.pricePerItem * selectedQty;
  const description = `${selectedQty} ${selectedQty === 1 ? 'oliebol' : 'oliebollen'} @ ${formatEuro(CONFIG.pricePerItem)}`;
  showPaymentModal(amount, description);
});

// ====== INITIALIZE ======
updateDisplays();
setQty(1);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { });
  });
}

// Expose for inline onclick
window.closePaymentModal = closePaymentModal;
window.copyToClipboard = copyToClipboard;