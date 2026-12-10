import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

const CONFIG = {
  iban: 'NL41REVO5533240497',
  name: "Kay's Oliebollen",
  bic: '', // Optional for EEA
  purpose: '',
  reference: '',
  remittance: '',
  prices: {
    '1.10': { minQty: 1, maxQty: 10, hasCustom: false },
    '1.20': { minQty: 1, maxQty: 9, hasCustom: true }
  }
};

function buildEPCString(price, qty) {
  const amount = (price * qty).toFixed(2);
  const lines = [
    'BCD',           // Service Tag
    '002',           // Version
    '1',             // Character encoding (1 = UTF-8)
    'SCT',           // Identification (SEPA Credit Transfer)
    '',              // BIC (empty for EEA)
    CONFIG.name,     // Name
    CONFIG.iban,     // IBAN
    `EUR${amount}`,  // Amount
    CONFIG.purpose,  // Purpose
    CONFIG.reference,// Reference
    CONFIG.remittance // Remittance info
  ];
  return lines.join('\n');
}

async function generateSVG(price, qty, outputDir) {
  const epcString = buildEPCString(price, qty);
  const fileName = `${price}-${qty}.svg`;
  const outputPath = path.join(outputDir, fileName);

  try {
    // Generate SVG with high error correction, good size
    const svg = await QRCode.toString(epcString, {
      type: 'svg',
      errorCorrectionLevel: 'H',
      width: 400,
      margin: 2,
      color: {
        dark: '#1a5f3a',
        light: '#ffffff'
      }
    });

    fs.writeFileSync(outputPath, svg);
    console.log(`✅ ${fileName} (${svg.length} chars)`);
    return svg;
  } catch (err) {
    console.error(`❌ ${fileName}:`, err.message);
    return null;
  }
}

async function main() {
  const outputDir = './qr-svg-output';
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log('Generating SVG QR codes from EPC format...\n');

  for (const [price, config] of Object.entries(CONFIG.prices)) {
    for (let qty = config.minQty; qty <= config.maxQty; qty++) {
      await generateSVG(price, qty, outputDir);
    }
    if (config.hasCustom) {
      // Custom uses maxQty as representative
      await generateSVG(price, 'custom', outputDir);
    }
  }

  console.log('\n✅ All SVG QR codes generated in ./qr-svg-output/');
  console.log('These are vector graphics - scale perfectly to any size!');
}

main();