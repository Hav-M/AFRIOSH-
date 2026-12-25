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

// w/h: page size (portrait by default; the landscape layout passes its own).
function drawFrame(doc, w = W, h = H) {
  doc.save();
  doc.rect(0, 0, w, h).fill('#FFFFFF');
  doc.rect(42, 42, w - 84, h - 84).fill('#F7F8FA'); // clean, very light background
  doc.lineWidth(6).strokeColor('#111111').rect(30, 30, w - 60, h - 60).stroke();
  doc.lineWidth(7).strokeColor(RED).rect(39.5, 39.5, w - 79, h - 79).stroke();
  doc.lineWidth(0.8).strokeColor('#111111').rect(46, 46, w - 92, h - 92).stroke();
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

function drawWatermark(doc, text, w = W, h = H) {
  doc.save();
  doc.rotate(-35, { origin: [w / 2, h / 2] });
  doc.font(SERIF_BOLD).fontSize(120).fillColor(RED).fillOpacity(0.1)
    .text(text, 0, h / 2 - 60, { width: w, align: 'center', lineBreak: false });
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
// The original portrait layout. Kept unchanged for certificates issued with it.
async function renderPortrait(d, opts = {}) {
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

// ── Landscape layout (used for every certificate issued from now on) ─────────
// Same content and order as the hardcopy, on an A4 landscape page: logos in
// the top corners; title, name, training and the partner line centred; the
// components below (two columns when there are more than 4); and along the
// bottom the QR code and code (left), number and expiry (middle) and the
// signature (right).
const LW = 841.89; // A4 landscape, in points
const LH = 595.28;
const L_CENTER_X = 210; // title lines stay between the logos (logos end ~200pt from each side)
const L_CENTER_W = LW - 2 * L_CENTER_X;
const L_TEXT_X = 110; // wider area for long lines below the title
const L_TEXT_W = LW - 2 * L_TEXT_X;
const L_FLOW_TOP = 88;
const L_FLOW_BOTTOM = 448;

// Fixed wording on the certificate. The admin can change each one in
// Certificate settings; these are the originals ("Reset to original").
const DEFAULT_WORDING = {
  tagline: 'your safety partner',
  certify: 'This is to certify that',
  completed: 'Has successfully completed',
  deliveredBy: 'Delivered by Afriosh',
  inPartnership: 'in partnership with',
  componentsHeading: 'The training included the following components:',
  companyLabel: 'Company',
  locationLabel: 'Location',
  trainingDateLabel: 'Training Date',
  issueDateLabel: 'Issue Date',
  numberLabel: 'Certificate No.',
  expiryLabel: 'Expiry Date',
  noExpiry: 'None',
  verifyLine: 'Scan the QR code or visit {host}/verify and enter the code under it to check this certificate.',
};

function layoutLandscape(doc, d, t, scale, gapScale = 1) {
  const s = (n) => n * scale;
  const blocks = [];
  let y = L_FLOW_TOP;
  const gap = (g) => { y += s(g) * gapScale; };
  const add = (block, gapBefore = 0) => {
    gap(gapBefore);
    doc.font(block.font).fontSize(block.size);
    const h = doc.heightOfString(block.text, { width: block.width, lineGap: block.lineGap || 0 });
    blocks.push({ ...block, y });
    y += h;
  };
  const centred = (text, font, size, gapBefore, opts = {}) =>
    add({ text, font, size, x: opts.wide ? L_TEXT_X : L_CENTER_X, width: opts.wide ? L_TEXT_W : L_CENTER_W, align: 'center', lineGap: s(2) }, gapBefore);
  const headline = (text, font, max, min, gapBefore, wide = false) => {
    const width = wide ? L_TEXT_W : L_CENTER_W;
    const size = fitOneLine(doc, text, font, s(max), s(min), width) || fitTwoLines(doc, text, font, s(max), s(min) * 0.75, width, s(2));
    add({ text, font, size, x: wide ? L_TEXT_X : L_CENTER_X, width, align: 'center', lineGap: s(2) }, gapBefore);
  };

  headline(d.title, SERIF_BOLD, 22, 14, 0);
  if (d.subtitle) centred(d.subtitle, SERIF, s(12), 4);
  centred(t.certify, SERIF, s(15), 14, { wide: true });
  headline(d.traineeName.toUpperCase(), SERIF_BOLD, 24, 15, 6, true);
  centred(t.completed, SERIF, s(14), 8, { wide: true });
  headline(d.trainingName, SERIF_BOLD, 19, 12, 6, true);
  if (d.partnerName) {
    centred(`${t.deliveredBy} ${t.inPartnership}`, SERIF, s(16), 10, { wide: true });
    centred(d.partnerName, SERIF, s(16), 1, { wide: true });
  } else {
    centred(t.deliveredBy, SERIF, s(16), 10, { wide: true });
  }

  // Components: one column up to 4, two columns above that. The lower block
  // (heading, components, details) is left-aligned like the hardcopy but
  // centred on the page by its actual width, so it never looks off-centre.
  const detail1 = `${t.companyLabel}:  ${d.company}   |   ${t.locationLabel}:  ${d.location}`;
  const detail2 = `${t.trainingDateLabel}: ${d.trainingDate}   |   ${t.issueDateLabel}: ${d.issueDate}`;
  const two = d.components.length > 4;
  const maxW = Math.min(L_TEXT_W, 620);
  let contentW = maxW;
  if (!two) {
    const w = (text, font, size) => doc.font(font).fontSize(size).widthOfString(text);
    contentW = Math.min(maxW, Math.max(
      w(t.componentsHeading, SERIF_BOLD, s(13)),
      ...d.components.map((c) => w(c, SERIF, s(12.5)) + s(11) + 2),
      w(detail1, SERIF, s(12.5)) + 2,
      w(detail2, SERIF, s(12.5)) + 2,
    ));
  }
  const blockW = contentW;
  const blockX = (LW - blockW) / 2;
  add({ text: t.componentsHeading, font: SERIF_BOLD, size: s(13), x: blockX, width: blockW, align: 'left', underline: true }, 12);
  gap(4);
  const colGap = 24;
  const colW = two ? (blockW - colGap) / 2 : blockW;
  const half = two ? Math.ceil(d.components.length / 2) : d.components.length;
  const columns = two ? [d.components.slice(0, half), d.components.slice(half)] : [d.components];
  let tallest = 0;
  columns.forEach((items, ci) => {
    let cy = y;
    const cx = blockX + ci * (colW + colGap);
    items.forEach((c, i) => {
      if (i > 0) cy += s(1.5);
      doc.font(SERIF).fontSize(s(12.5));
      const h = doc.heightOfString(c, { width: colW - s(11) });
      blocks.push({ text: c, font: SERIF, size: s(12.5), x: cx + s(11), width: colW - s(11), align: 'left', y: cy, bullet: true, bulletX: cx });
      cy += h;
    });
    tallest = Math.max(tallest, cy - y);
  });
  y += tallest;

  add({ text: detail1, font: SERIF, size: s(12.5), x: blockX, width: blockW, align: 'left' }, 12);
  add({ text: detail2, font: SERIF, size: s(12.5), x: blockX, width: blockW, align: 'left' }, 4);
  return { blocks, bottom: y };
}

async function renderLandscape(d, opts = {}) {
  const t = { ...DEFAULT_WORDING, ...(d.wording || {}) };
  const qrPng = await QRCode.toBuffer(d.verifyUrl, { errorCorrectionLevel: 'M', margin: 2, width: 480, color: { dark: '#000000', light: '#FFFFFF' } });
  const doc = new PDFDocument({
    size: 'A4', layout: 'landscape', margin: 0,
    info: { Title: `Certificate ${d.certificateNumber || ''} — ${d.traineeName}`.trim(), Author: 'Afriosh', Subject: d.trainingName },
  });
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const done = new Promise((resolve, reject) => { doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject); });

  // An uploaded design provides the frame, background and Afriosh logo (with
  // its tagline); otherwise the built-in design is drawn.
  const design = d.designImagePath ? resolveAssetPath(d.designImagePath) : null;
  if (design) {
    doc.rect(0, 0, LW, LH).fill('#FFFFFF');
    drawImage(doc, design, 0, 0, [LW, LH], 'center', 'center');
  } else {
    drawFrame(doc, LW, LH);
    drawImage(doc, AFRIOSH_LOGO, 60, 56, [134, 38], 'left', 'top');
    doc.font(SERIF_BOLD).fontSize(10).fillColor('#1d2b4f').text(t.tagline, 68, 95, { lineBreak: false });
  }
  if (d.partnerLogoPath) drawImage(doc, resolveAssetPath(d.partnerLogoPath), LW - 60 - 112, 60, [112, 56], 'right', 'top');

  let layout;
  let scale = 1;
  for (; scale >= 0.6; scale -= 0.02) {
    layout = layoutLandscape(doc, d, t, scale);
    if (layout.bottom <= L_FLOW_BOTTOM) break;
  }
  if (scale >= 1) {
    for (let gapScale = 1.05; gapScale <= 2; gapScale += 0.05) {
      const wider = layoutLandscape(doc, d, t, 1, gapScale);
      if (wider.bottom > L_FLOW_BOTTOM - 8) break;
      layout = wider;
    }
  }
  doc.fillColor(INK);
  for (const b of layout.blocks) {
    if (b.bullet) doc.font(SERIF).fontSize(b.size).text('•', b.bulletX, b.y, { lineBreak: false });
    doc.font(b.font).fontSize(b.size).text(b.text, b.x, b.y, { width: b.width, align: b.align, underline: b.underline || false, lineGap: b.lineGap || 0 });
  }

  // Bottom block.
  doc.font(SERIF).fontSize(9).fillColor('#333333')
    .text(t.verifyLine.replace('{host}', d.verifyHost), 58, 458, { width: 420, align: 'left' });
  doc.image(qrPng, 58, 473, { width: 62, height: 62 });
  doc.font('Courier-Bold').fontSize(7).fillColor(INK).text(d.verifyCode, 44, 537, { width: 90, align: 'center', lineBreak: false });
  doc.font(SERIF).fontSize(12.5).fillColor(INK);
  doc.text(`${t.numberLabel}: `, 136, 492, { continued: true }).text(d.certificateNumber || '—', { underline: true });
  doc.text(`${t.expiryLabel}: ${d.expiryDate || t.noExpiry}`, 136, 511);

  const sigW = 190;
  const sigX = LW - 70 - sigW;
  drawImage(doc, resolveAssetPath(d.signatureImagePath), sigX + 25, 466, [sigW - 50, 44], 'center', 'bottom');
  doc.lineWidth(0.8).strokeColor('#222222').moveTo(sigX, 512).lineTo(sigX + sigW, 512).stroke();
  doc.font(SERIF).fontSize(12).fillColor(INK)
    .text(d.signatureName || '', sigX - 20, 516, { width: sigW + 40, align: 'center' })
    .text(d.signatureTitle || '', sigX - 20, 531, { width: sigW + 40, align: 'center' });

  if (opts.watermark) drawWatermark(doc, opts.watermark, LW, LH);
  doc.end();
  return done;
}

/**
 * Draws a certificate. `d.layout` says which layout it was issued with:
 * 'landscape-v1' for everything issued from now on; certificates issued
 * earlier have no layout saved and keep the original portrait look.
 * @returns {Promise<Buffer>}
 */
function renderCertificatePdf(d, opts = {}) {
  return d.layout === 'landscape-v1' ? renderLandscape(d, opts) : renderPortrait(d, opts);
}

// Where the system places each item on the landscape page (for the layout
// guide a designer uses). x, y, width, height in points (A4 landscape).
const LANDSCAPE_ZONES = [
  { label: 'Afriosh logo (part of your design)', x: 56, y: 50, w: 150, h: 58, kind: 'design' },
  { label: 'Partner logo', x: LW - 60 - 112, y: 60, w: 112, h: 56, kind: 'system' },
  { label: 'Title and the line under it', x: L_CENTER_X, y: L_FLOW_TOP, w: L_CENTER_W, h: 52, kind: 'system' },
  { label: 'Name, training, partner line, components, company, location and dates', x: L_TEXT_X, y: L_FLOW_TOP + 56, w: L_TEXT_W, h: L_FLOW_BOTTOM - L_FLOW_TOP - 56, kind: 'system' },
  { label: 'Verification line', x: 58, y: 456, w: 420, h: 13, kind: 'system' },
  { label: 'QR code and code', x: 44, y: 472, w: 90, h: 74, kind: 'system' },
  { label: 'Certificate number and expiry date', x: 136, y: 488, w: 250, h: 40, kind: 'system' },
  { label: 'Signature and caption', x: LW - 70 - 190 - 20, y: 464, w: 230, h: 82, kind: 'system' },
];

// A one-page PDF for whoever designs a certificate background: the areas the
// system writes into (keep them plain and light), the area for the Afriosh
// logo, and the image size needed.
function renderLayoutGuide() {
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0, info: { Title: 'Afriosh certificate design: layout guide', Author: 'Afriosh' } });
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const done = new Promise((resolve, reject) => { doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject); });

  doc.rect(0, 0, LW, LH).fill('#FBFBFD');
  // Where the built-in frame sits, as a hint for the design's border.
  doc.save().dash(4, { space: 3 }).lineWidth(0.8).strokeColor('#9AA3B5').rect(30, 30, LW - 60, LH - 60).stroke().undash().restore();
  doc.font(SERIF).fontSize(7.5).fillColor('#6B7385').text('Built-in frame position (your border can go here, outside the coloured areas)', 34, 20, { lineBreak: false });

  for (const z of LANDSCAPE_ZONES) {
    const colour = z.kind === 'design' ? '#2E9E5B' : '#E3832B';
    doc.save().fillOpacity(0.14).rect(z.x, z.y, z.w, z.h).fill(colour).restore();
    doc.save().lineWidth(0.9).strokeColor(colour).rect(z.x, z.y, z.w, z.h).stroke().restore();
    doc.font(SERIF_BOLD).fontSize(z.h < 20 ? 6.5 : 8.5).fillColor(colour)
      .text(z.label, z.x + 3, z.y + 2, { width: z.w - 6, height: z.h - 3, ellipsis: true });
  }
  doc.font(SERIF).fontSize(10).fillColor('#1d2b4f').text(
    'Orange: the system writes here for every certificate. Keep these areas plain and light so the text stays readable.\n'
    + 'Green: put the Afriosh logo here as part of your design.\n'
    + 'Image: A4 landscape (about 1.41 times wider than tall), PNG or JPG, at least 2000 × 1414 pixels (2480 × 1754 recommended), up to 5 MB.',
    L_TEXT_X + 30, 205, { width: L_TEXT_W - 60, align: 'center', lineGap: 4 },
  );
  doc.end();
  return done;
}

module.exports = { renderCertificatePdf, renderLayoutGuide, DEFAULT_WORDING, FLOW_BOTTOM, L_FLOW_BOTTOM, LANDSCAPE_ZONES, LW, LH };
