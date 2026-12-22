// Verification codes printed under the QR code, e.g. K7QM-4XPA-9TRD.
// 12 random characters from 32 (60 bits): impossible to guess. Letters that
// are easy to confuse (I, L, O, U) are left out; when someone types a code,
// I/L are read as 1 and O as 0.
const crypto = require('crypto');

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const LENGTH = 12;

function generateVerifyCode() {
  const bytes = crypto.randomBytes(LENGTH);
  let code = '';
  for (let i = 0; i < LENGTH; i += 1) code += ALPHABET[bytes[i] % 32]; // 256 is a multiple of 32: no bias
  return code;
}

// Stored form → printed form: K7QM4XPA9TRD → K7QM-4XPA-9TRD
const formatVerifyCode = (code) => String(code || '').replace(/(.{4})(?=.)/g, '$1-');

// Whatever someone typed → stored form, or null if it cannot be a code.
function normalizeVerifyCode(input) {
  const s = String(input || '').toUpperCase().replace(/[\s-]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0');
  if (s.length !== LENGTH) return null;
  for (const ch of s) if (!ALPHABET.includes(ch)) return null;
  return s;
}

module.exports = { generateVerifyCode, formatVerifyCode, normalizeVerifyCode };
