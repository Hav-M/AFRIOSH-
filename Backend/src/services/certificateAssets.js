// Images used on certificates (partner logos, the signature). Stored privately
// under uploads/certificate-assets/, never served as public files: admins see
// them through signed-in requests, and the PDF generator reads them from disk.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const multer = require('multer');
const PDFDocument = require('pdfkit');

const uploadsBase = path.resolve(path.join(__dirname, '../../uploads'));
const ASSET_DIR = 'certificate-assets';
const MAX_BYTES = 2 * 1024 * 1024;

// Keep the upload in memory so it is checked before anything is written.
const uploadCertificateImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
});

// Certificate designs are full-page images, so they may be larger.
const DESIGN_MAX_BYTES = 5 * 1024 * 1024;
const DESIGN_MIN = { width: 2000, height: 1414 }; // A4 landscape at about 170 dpi
const uploadDesignImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: DESIGN_MAX_BYTES, files: 1 },
});

// Width and height in pixels of a PNG or JPG, or null.
function imageDimensions(buffer) {
  if (buffer.length > 24 && buffer.readUInt32BE(12) === 0x49484452) { // PNG "IHDR"
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8) { // JPEG: find the frame header
    let i = 2;
    while (i + 9 < buffer.length) {
      if (buffer[i] !== 0xff) { i += 1; continue; }
      const marker = buffer[i + 1];
      const len = buffer.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: buffer.readUInt16BE(i + 5), width: buffer.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  return null;
}

// Checks an uploaded design is a landscape A4-shaped image, big enough to print sharply.
function checkDesignImage(file) {
  if (!file || !file.buffer) return 'Choose the design image (PNG or JPG).';
  if (!detectImageType(file.buffer)) return 'The design must be a PNG or JPG file.';
  const dim = imageDimensions(file.buffer);
  if (!dim) return 'The design image could not be read. Save it again as PNG or JPG.';
  if (dim.width <= dim.height) return `The design must be landscape (wider than tall). This one is ${dim.width} × ${dim.height} pixels.`;
  const ratio = dim.width / dim.height;
  if (Math.abs(ratio - Math.SQRT2) > 0.05) {
    return `The design must have the shape of an A4 page (about 1.41 times wider than tall, e.g. 2480 × 1754 pixels). This one is ${dim.width} × ${dim.height}.`;
  }
  if (dim.width < DESIGN_MIN.width || dim.height < DESIGN_MIN.height) {
    return `The design is too small to print sharply: at least ${DESIGN_MIN.width} × ${DESIGN_MIN.height} pixels are needed. This one is ${dim.width} × ${dim.height}.`;
  }
  return null;
}

function detectImageType(buffer) {
  if (buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { ext: '.png', contentType: 'image/png' };
  }
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', contentType: 'image/jpeg' };
  }
  return null;
}

// Checks the image by its content (not its name) and that the PDF generator
// can draw it, then saves it. Returns { path } (relative to uploads/) or { error }.
function saveCertificateImage(file) {
  if (!file || !file.buffer || !file.buffer.length) return { error: 'Choose an image file.' };
  const type = detectImageType(file.buffer);
  if (!type) return { error: 'The image must be a PNG or JPG file.' };

  try {
    const probe = new PDFDocument({ autoFirstPage: true });
    probe.image(file.buffer, 0, 0, { fit: [100, 100] });
    probe.end();
  } catch {
    return { error: 'This image cannot be used on certificates. Save it again as PNG or JPG and retry.' };
  }

  const dir = path.join(uploadsBase, ASSET_DIR);
  fs.mkdirSync(dir, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${type.ext}`;
  fs.writeFileSync(path.join(dir, name), file.buffer);
  return { path: `${ASSET_DIR}/${name}` };
}

// Resolves a stored relative path to a file on disk, refusing anything
// outside the certificate assets folder.
function resolveAssetPath(relPath) {
  if (!relPath) return null;
  const resolved = path.resolve(uploadsBase, String(relPath).replace(/\\/g, '/'));
  const base = path.join(uploadsBase, ASSET_DIR) + path.sep;
  if (!resolved.startsWith(base)) return null;
  return fs.existsSync(resolved) && fs.statSync(resolved).isFile() ? resolved : null;
}

// Sends a stored image to a signed-in admin (or 404).
function sendAsset(res, relPath) {
  const file = resolveAssetPath(relPath);
  if (!file) return res.status(404).json({ success: false, message: 'Image not found' });
  const type = detectImageType(fs.readFileSync(file));
  res.setHeader('Content-Type', type ? type.contentType : 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  return res.sendFile(file);
}

module.exports = {
  uploadCertificateImage,
  uploadDesignImage,
  checkDesignImage,
  imageDimensions,
  DESIGN_MAX_BYTES,
  DESIGN_MIN,
  saveCertificateImage,
  resolveAssetPath,
  sendAsset,
  MAX_BYTES,
};
