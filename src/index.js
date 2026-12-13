const LETTER = { A: 10, B: 11, C: 12, D: 13, E: 14, F: 15, G: 16, H: 17, I: 34, J: 18, K: 19, L: 20, M: 21, N: 22, O: 35, P: 23, Q: 24, R: 25, S: 26, T: 27, U: 28, V: 29, W: 32, X: 30, Y: 31, Z: 33 };
const COUNTY = { A: 'Taipei', B: 'Taichung', C: 'Keelung', D: 'Tainan', E: 'Kaohsiung', F: 'New Taipei', G: 'Yilan', H: 'Taoyuan', I: 'Chiayi City', J: 'Hsinchu County', K: 'Miaoli', L: 'Taichung (old)', M: 'Nantou', N: 'Changhua', O: 'Hsinchu City', P: 'Yunlin', Q: 'Chiayi County', R: 'Tainan (old)', S: 'Kaohsiung (old)', T: 'Pingtung', U: 'Hualien', V: 'Taitung', W: 'Kinmen', X: 'Penghu', Y: 'Yangmingshan (old)', Z: 'Lienchiang' };

function fail(code, reason, reasonZh) {
  return { valid: false, code, reason, reasonZh };
}

/**
 * Compute the check digit for a 9-character prefix
 * (one letter + 8 digits), e.g. computeCheckDigit('A12345678') === 9.
 * Works for both national ID (2nd digit 1/2) and new resident
 * certificate / ARC unified ID (2nd digit 8/9) prefixes.
 */
export function computeCheckDigit(prefix) {
  if (typeof prefix !== 'string') throw new TypeError('prefix must be a string');
  const s = prefix.trim().toUpperCase();
  if (!/^[A-Z]\d{8}$/.test(s)) throw new TypeError('prefix must be one letter followed by 8 digits');
  const code = LETTER[s[0]];
  const digits = [Math.floor(code / 10), code % 10, ...s.slice(1).split('').map(Number)];
  const weights = [1, 9, 8, 7, 6, 5, 4, 3, 2, 1];
  const sum = digits.reduce((a, d, i) => a + d * weights[i], 0);
  return (10 - (sum % 10)) % 10;
}

/** Append the check digit to a 9-character prefix. */
export function withCheckDigit(prefix) {
  const s = String(prefix).trim().toUpperCase();
  return s + computeCheckDigit(s);
}

function checksumOk(s) {
  return computeCheckDigit(s.slice(0, 9)) === Number(s[9]);
}

/** Validate a Taiwan national ID (one letter + gender digit 1/2 + 8 digits). */
export function checkTaiwanId(id) {
  if (typeof id !== 'string') return fail('not-a-string', 'not a string', '輸入不是文字');
  const s = id.trim().toUpperCase();
  if (!/^[A-Z]\d{9}$/.test(s)) {
    return fail('bad-format', 'format must be one letter followed by 9 digits',
      '格式錯誤：應為 1 個英文字母加 9 位數字');
  }
  if (!/^[A-Z][12]\d{8}$/.test(s)) {
    return fail('bad-gender-digit', 'second character must be gender digit 1 or 2',
      '第二碼錯誤：身分證第二碼應為 1（男）或 2（女）');
  }
  if (!checksumOk(s)) {
    return fail('checksum-mismatch', 'checksum mismatch',
      '檢查碼錯誤：最後一碼與計算結果不符');
  }
  return { valid: true, type: 'national-id', gender: s[1] === '1' ? 'male' : 'female',
    countyLetter: s[0], county: COUNTY[s[0]] || null };
}

/**
 * Validate a new-format Taiwan resident certificate (ARC) unified ID:
 * one letter + gender digit 8 (male) / 9 (female) + 7 digits + check digit.
 * (Format in use since 2021; same checksum algorithm as national ID.)
 */
export function checkTaiwanResidentId(id) {
  if (typeof id !== 'string') return fail('not-a-string', 'not a string', '輸入不是文字');
  const s = id.trim().toUpperCase();
  if (!/^[A-Z]\d{9}$/.test(s)) {
    return fail('bad-format', 'format must be one letter followed by 9 digits',
      '格式錯誤：新式居留證號應為 1 個英文字母加 9 位數字');
  }
  if (!/^[A-Z][89]\d{8}$/.test(s)) {
    return fail('bad-gender-digit', 'second character must be 8 (male) or 9 (female) for resident certificate',
      '第二碼錯誤：新式居留證第二碼應為 8（男）或 9（女）');
  }
  if (!checksumOk(s)) {
    return fail('checksum-mismatch', 'checksum mismatch',
      '檢查碼錯誤：最後一碼與計算結果不符');
  }
  return { valid: true, type: 'resident-certificate', gender: s[1] === '8' ? 'male' : 'female',
    countyLetter: s[0], county: COUNTY[s[0]] || null };
}

/** Accept either a national ID or a new resident certificate number. */
export function checkTaiwanIdOrResident(id) {
  if (typeof id === 'string' && /^[A-Za-z][89]/.test(id.trim())) return checkTaiwanResidentId(id);
  return checkTaiwanId(id);
}

/**
 * Batch-check IDs. Options: { type: 'national' | 'resident' | 'auto' }.
 * @returns {{results:object[], total:number, validCount:number, invalidCount:number}}
 */
export function batchCheck(ids = [], options = {}) {
  if (!Array.isArray(ids)) throw new TypeError('ids must be an array');
  const type = options.type || 'auto';
  const check = type === 'national' ? checkTaiwanId
    : type === 'resident' ? checkTaiwanResidentId : checkTaiwanIdOrResident;
  const results = ids.map((id) => ({ id, ...check(id) }));
  const validCount = results.filter((r) => r.valid).length;
  return { results, total: results.length, validCount, invalidCount: results.length - validCount };
}

export default checkTaiwanId;
