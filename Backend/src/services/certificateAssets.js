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
  saveCertificateImage,
  resolveAssetPath,
  sendAsset,
  MAX_BYTES,
};
