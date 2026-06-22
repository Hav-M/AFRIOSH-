const jwt = require('jsonwebtoken');

// Short-lived, single-purpose tokens authorizing the download of one specific
// file. Minted only after a server-side authorization check (e.g. admin), then
// embedded in a URL the browser can navigate to (which can't carry headers).
const PURPOSE = 'file-download';

const signFileToken = (file, expiresIn = '15m') =>
  jwt.sign({ purpose: PURPOSE, file }, process.env.JWT_SECRET, { expiresIn });

const verifyFileToken = (token) => {
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  if (payload.purpose !== PURPOSE || !payload.file) {
    throw new Error('Invalid file token');
  }
  return payload.file;
};

module.exports = {
  signFileToken,
  verifyFileToken,
};
