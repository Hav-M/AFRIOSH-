// Draws a certificate as an A4 PDF, copying the layout of the Afriosh
// hardcopy: red and black frame, logos at the top, the trainee's name in
// capitals, the components list, and a bottom block with the QR code,
// certificate number, expiry date and the General Manager's signature.
//
// Long text never overlaps or gets cut off: the name and training shrink and
// then wrap to two lines, and if the middle of the page is still too tall the
// whole middle shrinks together until it fits above the bottom block.
const fs = require('fs');
const path = require('path');

const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

const { resolveAssetPath } = require('./certificateAssets');

const AFRIOSH_LOGO = path.join(__dirname, '../../assets/certificate/afriosh-logo.png');

const W = 595.28; // A4 portrait, in points
const H = 841.89;
const INK = '#141414';
const RED = '#E31E24';
const SERIF = 'Times-Roman';
const SERIF_BOLD = 'Times-Bold';

const CENTER_X = 70;
const CENTER_W = W - 2 * CENTER_X; // centred lines
const LEFT_X = 92; // components and the details lines
const LEFT_W = W - LEFT_X - 80;
const FLOW_TOP = 132;
const FLOW_BOTTOM = 664; // the bottom block starts below this

// Largest size (down to `min`) at which `text` fits on one line.
function fitOneLine(doc, text, font, max, min, width) {
  doc.font(font);
  for (let size = max; size >= min; size -= 0.5) {
    if (doc.fontSize(size).widthOfString(text) <= width) return size;
  }
  return null;
}

// Largest size (down to `min`) at which `text` fits in at most two lines.
function fitTwoLines(doc, text, font, max, min, width, lineGap) {
  doc.font(font);
  for (let size = max; size >= min; size -= 0.5) {
    doc.fontSize(size);
    const oneLine = doc.heightOfString('Ag', { width, lineGap });
    if (doc.heightOfString(text, { width, lineGap }) <= oneLine * 2 + lineGap + 0.5) return size;
  }
  return min;
}

// Builds the list of middle blocks. `scale` shrinks text and gaps when the
// content is too tall; `gapScale` widens the gaps when there is spare room, so
// the page stays balanced like the hardcopy. Returns { blocks, bottom }.
function layoutMiddle(doc, d, scale, gapScale = 1) {
  const s = (n) => n * scale;
  const blocks = [];
  let y = FLOW_TOP;
  const add = (block, gapBefore = 0) => {
    y += s(gapBefore) * gapScale;
    doc.font(block.font).fontSize(block.size);
    const h = doc.heightOfString(block.text, { width: block.width, lineGap: block.lineGap || 0, indent: block.indent || 0 });
    blocks.push({ ...block, y });
    y += h;
  };

  // A headline that shrinks to fit one line; if it cannot, it wraps onto two
  // lines at the largest size that fits.
  const headline = (text, font, max, min, gap) => {
    const size = fitOneLine(doc, text, font, s(max), s(min), CENTER_W)
      || fitTwoLines(doc, text, font, s(max), s(min) * 0.75, CENTER_W, s(2));
    add({ text, font, size, x: CENTER_X, width: CENTER_W, align: 'center', lineGap: s(2) }, gap);
  };

  headline(d.title, SERIF_BOLD, 22, 14, 0);
  if (d.subtitle) add({ text: d.subtitle, font: SERIF, size: s(13), x: CENTER_X, width: CENTER_W, align: 'center' }, 6);
  add({ text: 'This is to certify that', font: SERIF, size: s(16), x: CENTER_X, width: CENTER_W, align: 'center' }, 26);
  headline(d.traineeName.toUpperCase(), SERIF_BOLD, 23, 15, 10);
  add({ text: 'Has successfully completed', font: SERIF, size: s(15), x: CENTER_X, width: CENTER_W, align: 'center' }, 12);
  headline(d.trainingName, SERIF_BOLD, 20, 13, 18);
  // As on the hardcopy: the partner's name starts on its own line.
  if (d.partnerName) {
    add({ text: 'Delivered by Afriosh in partnership with', font: SERIF, size: s(18), x: CENTER_X, width: CENTER_W, align: 'center' }, 18);
    add({ text: d.partnerName, font: SERIF, size: s(18), x: CENTER_X + 25, width: CENTER_W - 50, align: 'center', lineGap: s(2) }, 2);
  } else {
    add({ text: 'Delivered by Afriosh', font: SERIF, size: s(18), x: CENTER_X, width: CENTER_W, align: 'center' }, 18);
  }

  add({ text: 'The training included the following components:', font: SERIF_BOLD, size: s(14.5), x: LEFT_X, width: LEFT_W, align: 'left', underline: true }, 24);
  // The bullet is drawn separately so wrapped lines line up under the text.
  d.components.forEach((c, i) => {
    add({ text: c, font: SERIF, size: s(13.5), x: LEFT_X + s(11), width: LEFT_W - s(11), align: 'left', bullet: true }, i === 0 ? 4 : 1.5);
  });

  const companyLine = `Company:  ${d.company}   |   Location:  ${d.location}`;
  add({ text: companyLine, font: SERIF, size: s(13.5), x: LEFT_X + 4, width: LEFT_W, align: 'left' }, 22);
  add({ text: `Training Date: ${d.trainingDate}  |  Issue Date: ${d.issueDate}`, font: SERIF, size: s(13.5), x: LEFT_X + 4, width: LEFT_W, align: 'left' }, 6);

  return { blocks, bottom: y };
}

function drawFrame(doc) {
  doc.save();
  doc.rect(0, 0, W, H).fill('#FFFFFF');
  doc.rect(42, 42, W - 84, H - 84).fill('#F7F8FA'); // clean, very light background
  doc.lineWidth(6).strokeColor('#111111').rect(30, 30, W - 60, H - 60).stroke();
  doc.lineWidth(7).strokeColor(RED).rect(39.5, 39.5, W - 79, H - 79).stroke();
  doc.lineWidth(0.8).strokeColor('#111111').rect(46, 46, W - 92, H - 92).stroke();
  doc.restore();
}

function drawImage(doc, file, x, y, fit, align = 'center', valign = 'center') {
  if (!file || !fs.existsSync(file)) return;
  try {
    doc.image(file, x, y, { fit, align, valign });
  } catch {
    // An unreadable image is skipped rather than breaking the certificate.
  }
}

function drawWatermark(doc, text) {
  doc.save();
  doc.rotate(-35, { origin: [W / 2, H / 2] });
  doc.font(SERIF_BOLD).fontSize(120).fillColor(RED).fillOpacity(0.1)
    .text(text, 0, H / 2 - 60, { width: W, align: 'center', lineBreak: false });
  doc.restore();
}

/**
 * @param {object} d  Certificate details:
 *   title, subtitle, traineeName, trainingName, partnerName, partnerLogoPath,
 *   components[], company, location, trainingDate, issueDate (DD/MM/YYYY),
 *   certificateNumber, expiryDate (DD/MM/YYYY or null = no expiry),
 *   verifyCode (printed form), verifyUrl, verifyHost,
 *   signatureImagePath, signatureName, signatureTitle
 * @param {object} [opts] { watermark: 'PREVIEW' }
 * @returns {Promise<Buffer>}
 */
async function renderCertificatePdf(d, opts = {}) {
  // A white margin round the QR code helps phone cameras read it.
  const qrPng = await QRCode.toBuffer(d.verifyUrl, { errorCorrectionLevel: 'M', margin: 2, width: 480, color: { dark: '#000000', light: '#FFFFFF' } });

  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    info: {
      Title: `Certificate ${d.certificateNumber || ''} — ${d.traineeName}`.trim(),
      Author: 'Afriosh',
      Subject: d.trainingName,
    },
  });
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const done = new Promise((resolve, reject) => { doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject); });

  drawFrame(doc);

  // Top: Afriosh logo with its tagline (left), partner logo (right).
  drawImage(doc, AFRIOSH_LOGO, 62, 58, [122, 36], 'left', 'top');
  doc.font(SERIF_BOLD).fontSize(10).fillColor('#1d2b4f').text('your safety partner', 70, 95, { lineBreak: false });
  if (d.partnerLogoPath) drawImage(doc, resolveAssetPath(d.partnerLogoPath), W - 62 - 104, 54, [104, 64], 'right', 'top');

  // Middle: shrink everything together until it fits above the bottom block.
  let layout;
  let scale = 1;
  for (; scale >= 0.6; scale -= 0.02) {
    layout = layoutMiddle(doc, d, scale);
    if (layout.bottom <= FLOW_BOTTOM) break;
  }
  // Spare room: widen the gaps (up to 2×) so the page does not look empty.
  if (scale >= 1) {
    for (let gapScale = 1.05; gapScale <= 2; gapScale += 0.05) {
      const wider = layoutMiddle(doc, d, 1, gapScale);
      if (wider.bottom > FLOW_BOTTOM - 14) break;
      layout = wider;
    }
  }
  doc.fillColor(INK);
  for (const b of layout.blocks) {
    if (b.bullet) doc.font(SERIF).fontSize(b.size).text('•', LEFT_X, b.y, { lineBreak: false });
    doc.font(b.font).fontSize(b.size).text(b.text, b.x, b.y, {
      width: b.width, align: b.align, underline: b.underline || false, lineGap: b.lineGap || 0,
    });
  }

  // Bottom block (fixed position).
  doc.font(SERIF).fontSize(9.5).fillColor('#333333').text(
    `Scan the QR code or visit ${d.verifyHost}/verify and enter the code under it to check this certificate.`,
    LEFT_X + 4, 676, { width: LEFT_W, align: 'left' },
  );

  doc.image(qrPng, 60, 696, { width: 78, height: 78 });
  doc.font('Courier-Bold').fontSize(7.6).fillColor(INK).text(d.verifyCode, 50, 776, { width: 98, align: 'center', lineBreak: false });

  doc.font(SERIF).fontSize(13).fillColor(INK);
  doc.text('Certificate No.: ', 148, 714, { continued: true }).text(d.certificateNumber || '—', { underline: true });
  doc.text(`Expiry Date: ${d.expiryDate || 'None'}`, 148, 734);

  // Signature over the line, caption under it.
  const sigX = 338;
  const sigW = 190;
  drawImage(doc, resolveAssetPath(d.signatureImagePath), sigX + 25, 694, [sigW - 50, 54], 'center', 'bottom');
  doc.lineWidth(0.8).strokeColor('#222222').moveTo(sigX, 751).lineTo(sigX + sigW, 751).stroke();
  doc.font(SERIF).fontSize(12.5).fillColor(INK)
    .text(d.signatureName || '', sigX - 20, 756, { width: sigW + 40, align: 'center' })
    .text(d.signatureTitle || '', sigX - 20, 772, { width: sigW + 40, align: 'center' });

  if (opts.watermark) drawWatermark(doc, opts.watermark);

  doc.end();
  return done;
}

module.exports = { renderCertificatePdf, FLOW_BOTTOM };
