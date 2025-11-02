function isValidDDMMYYYY(dateStr) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return false;
  const [dd, mm, yyyy] = dateStr.split('/').map((v) => parseInt(v, 10));
  if (mm < 1 || mm > 12) return false;
  if (dd < 1 || dd > 31) return false;
  const dt = new Date(Date.UTC(yyyy, mm - 1, dd));
  const valid = dt.getUTCFullYear() === yyyy && dt.getUTCMonth() === mm - 1 && dt.getUTCDate() === dd;
  return valid;
}

function ddmmyyyyToISO(dateStr) {
  const [dd, mm, yyyy] = dateStr.split('/').map((v) => parseInt(v, 10));
  const dt = new Date(Date.UTC(yyyy, mm - 1, dd));
  return dt.toISOString();
}

function parseNumberLoose(str) {
  if (str === null || str === undefined) return NaN;
  const s = String(str).trim().replace(/,/g, '');
  if (s === '') return NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

function nearlyEqual(a, b, epsilon = 0.01) {
  return Math.abs(a - b) <= epsilon;
}

module.exports = {
  isValidDDMMYYYY,
  ddmmyyyyToISO,
  parseNumberLoose,
  nearlyEqual,
};


