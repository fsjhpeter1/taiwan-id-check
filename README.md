# taiwan-id-check

Validate Taiwan national ID numbers: format, checksum, gender digit, and the
county/city letter. No network, no dependencies.

## Usage

```js
import { checkTaiwanId } from 'taiwan-id-check';
checkTaiwanId('A123456789');
// { valid: true, gender: 'male', countyLetter: 'A', county: 'Taipei' }
```

Note: this only checks the mathematical checksum; it does not prove the ID
was issued or belongs to a person.

## Test

```bash
npm test
```

## License

MIT

## More features (v0.2.0)

```js
import {
  checkTaiwanResidentId,   // new ARC unified ID: 2nd digit 8 (male) / 9 (female)
  checkTaiwanIdOrResident, // auto-detect either format
  computeCheckDigit, withCheckDigit,
  batchCheck,
} from 'taiwan-id-check';

checkTaiwanResidentId('A800000005');
// { valid: true, type: 'resident-certificate', gender: 'male', countyLetter: 'A', county: 'Taipei' }

computeCheckDigit('A12345678'); // 9
withCheckDigit('A12345678');    // 'A123456789'

batchCheck(['A123456789', 'A800000005', 'bad']);
// { results: [...], total: 3, validCount: 2, invalidCount: 1 }

// Failures include a code and a Traditional Chinese reason:
checkTaiwanId('A123456788');
// { valid: false, code: 'checksum-mismatch', reason: 'checksum mismatch',
//   reasonZh: '檢查碼錯誤：最後一碼與計算結果不符' }
```
