// ====== CONFIG ======
const CORRECT_PIN = 'Plornpl1';
const IBAN = 'NL41REVO5533240497';
const IBAN_DISPLAY = 'NL41 REVO 5533 2404 97';
const MIN_PRICE = 0.50;
const MAX_PRICE = 10.00;
const STEP = 0.05;

// ====== STATE ======
let failedAttempts = 0;
let lockoutUntil = 0;

// ====== DOM ======
const loginScreen = document.getElementById('loginScreen');
const adminScreen = document.getElementById('adminScreen');
const pinInput = document.getElementById('pinInput');
const loginBtn = document.getElementById('loginBtn');
const loginStatus = document.getElementById('loginStatus');
const lockoutMsg = document.getElementById('lockoutMsg');
const priceInput = document.getElementById('priceInput');
const saveBtn = document.getElementById('saveBtn');
const saveBtnText = document.getElementById('saveBtnText');
const saveStatus = document.getElementById('saveStatus');
const deployInstructions = document.getElementById('deployInstructions');
const commitPrice = document.getElementById('commitPrice');
const logoutBtn = document.getElementById('logoutBtn');
const ibanDisplay = document.getElementById('ibanDisplay');

// ====== UTILS ======
function formatEuro(amount) {
  return '€' + amount.toFixed(2).replace('.', ',');
}

function showLockout(remainingMs) {
  const mins = Math.ceil(remainingMs / 60000);
  lockoutMsg.textContent = `Te veel pogingen. Probeer over ${mins} minuut${mins !== 1 ? 'en' : ''} opnieuw.`;
  lockoutMsg.style.display = 'block';
  loginBtn.disabled = true;
  pinInput.disabled = true;
}

function hideLockout() {
  lockoutMsg.style.display = 'none';
  loginBtn.disabled = false;
  pinInput.disabled = false;
}

function checkLockout() {
  const now = Date.now();
  if (lockoutUntil > now) {
    showLockout(lockoutUntil - now);
    const interval = setInterval(() => {
      if (Date.now() >= lockoutUntil) {
        clearInterval(interval);
        hideLockout();
        failedAttempts = 0;
      } else {
        showLockout(lockoutUntil - Date.now());
      }
    }, 1000);
    return true;
  }
  return false;
}

// ====== LOGIN ======
loginBtn.addEventListener('click', () => {
  if (checkLockout()) return;

  const pin = pinInput.value.trim();
  if (!pin) {
    loginStatus.textContent = 'Voer je PIN in';
    loginStatus.className = 'status-msg error';
    return;
  }

  if (pin === CORRECT_PIN) {
    // Success
    failedAttempts = 0;
    lockoutUntil = 0;
    loginStatus.textContent = '';
    loginScreen.hidden = true;
    adminScreen.hidden = false;
    pinInput.value = '';

    // Load current price from localStorage
    try {
      const stored = localStorage.getItem('oliebollen_price');
      if (stored) {
        const parsed = parseFloat(stored);
        if (!isNaN(parsed)) priceInput.value = parsed.toFixed(2);
      }
    } catch (e) { /* ignore */ }

    ibanDisplay.textContent = IBAN_DISPLAY;
  } else {
    // Failed
    failedAttempts++;
    loginStatus.textContent = `Onjuiste PIN (${failedAttempts}/3)`;
    loginStatus.className = 'status-msg error';
    pinInput.value = '';

    if (failedAttempts >= 3) {
      lockoutUntil = Date.now() + 5 * 60 * 1000; // 5 minutes
      checkLockout();
    }
  }
});

pinInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loginBtn.click();
});

// ====== SAVE PRICE ======
saveBtn.addEventListener('click', () => {
  const val = parseFloat(priceInput.value);
  if (isNaN(val) || val < MIN_PRICE || val > MAX_PRICE) {
    saveStatus.textContent = `Voer een bedrag tussen €${MIN_PRICE.toFixed(2)} en €${MAX_PRICE.toFixed(2)} in`;
    saveStatus.className = 'status-msg error';
    return;
  }

  // Round to step
  const rounded = Math.round(val / STEP) * STEP;
  const finalPrice = Math.max(MIN_PRICE, Math.min(MAX_PRICE, rounded));

  try {
    localStorage.setItem('oliebollen_price', finalPrice.toFixed(2));
    saveStatus.textContent = `Prijs opgeslagen: ${formatEuro(finalPrice)}`;
    saveStatus.className = 'status-msg success';
    priceInput.value = finalPrice.toFixed(2);
    commitPrice.textContent = formatEuro(finalPrice).replace('€', '');
    deployInstructions.hidden = false;
    saveBtnText.textContent = 'Opgeslagen — Deploy instructies zichtbaar';
  } catch (e) {
    saveStatus.textContent = 'Fout bij opslaan (localStorage geblokkeerd?)';
    saveStatus.className = 'status-msg error';
  }
});

// ====== LOGOUT ======
logoutBtn.addEventListener('click', () => {
  adminScreen.hidden = true;
  loginScreen.hidden = false;
  saveStatus.textContent = '';
  deployInstructions.hidden = true;
  saveBtnText.textContent = 'Opslaan & Deploy Instructies';
  priceInput.value = '1.20';
});

// ====== INIT ======
checkLockout();
pinInput.focus();