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
