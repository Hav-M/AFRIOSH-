const fs = require('fs');
const path = require('path');

const { verifyFileToken } = require('../utils/fileTokens');

const uploadsBase = path.resolve(path.join(__dirname, '../../uploads'));

// Streams an uploaded file only when presented with a valid, unexpired signed
// token (minted by an authorized endpoint). Replaces public static serving so
// CVs / credentials / payment proofs are no longer downloadable by raw URL.
const downloadFile = (req, res, next) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Download token is required' });
    }

    let relPath;
    try {
      relPath = verifyFileToken(token);
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired download link' });
    }

    // Resolve within the uploads dir and guard against path traversal.
    const normalized = String(relPath).replace(/\\/g, '/');
    const resolved = path.resolve(uploadsBase, normalized);
    if (resolved !== uploadsBase && !resolved.startsWith(uploadsBase + path.sep)) {
      return res.status(400).json({ success: false, message: 'Invalid file path' });
    }

    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(resolved)}"`);
    return res.sendFile(resolved);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  downloadFile,
};
