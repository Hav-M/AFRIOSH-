// Checks for any text that will be printed on a certificate.
//
// Certificates use the PDF's built-in Times fonts, which can only print Latin
// letters (English plus accented letters such as é or ñ) and common
// punctuation. Anything else would print as garbage, so it is refused with a
// clear message instead.

// Printable ASCII, Latin-1 letters/symbols, and the typographic quotes,
// dashes and ellipsis the built-in fonts support.
const PRINTABLE_LATIN = /^[\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2026]*$/;

const isPrintableLatin = (value) => PRINTABLE_LATIN.test(String(value ?? ''));

// Trims and collapses inner whitespace (line breaks, tabs, double spaces).
const cleanText = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

// Validates one printed text field. Returns { value } or { error }.
function checkPrintedText(raw, { label, max, required = true }) {
  const value = cleanText(raw);
  if (!value) return required ? { error: `${label} is required.` } : { value: null };
  if (value.length > max) return { error: `${label} must be ${max} characters or fewer.` };
  if (!isPrintableLatin(value)) {
    return { error: `${label} can only use Latin letters (A–Z, accented letters such as é) and common punctuation.` };
  }
  return { value };
}

const MAX_COMPONENTS = 12;
const MAX_COMPONENT_LENGTH = 150;

// Validates a list of training components. Returns { value: string[] } or { error }.
function checkComponents(raw, { label = 'Components' } = {}) {
  if (!Array.isArray(raw)) return { error: `${label} must be a list.` };
  const items = raw.map(cleanText).filter(Boolean);
  if (!items.length) return { error: `Add at least one component.` };
  if (items.length > MAX_COMPONENTS) return { error: `${label}: ${MAX_COMPONENTS} at most.` };
  for (const [i, item] of items.entries()) {
    const r = checkPrintedText(item, { label: `Component ${i + 1}`, max: MAX_COMPONENT_LENGTH });
    if (r.error) return r;
  }
  const seen = new Set();
  for (const item of items) {
    const key = item.toLowerCase();
    if (seen.has(key)) return { error: `"${item}" is listed twice.` };
    seen.add(key);
  }
  return { value: items };
}

module.exports = {
  isPrintableLatin,
  cleanText,
  checkPrintedText,
  checkComponents,
  MAX_COMPONENTS,
  MAX_COMPONENT_LENGTH,
};
