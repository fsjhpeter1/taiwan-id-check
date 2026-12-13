import test from 'node:test'; import assert from 'node:assert/strict';
import {checkTaiwanId} from '../src/index.js';
test('known-valid ID passes',()=>{const r=checkTaiwanId('A123456789');assert.equal(r.valid,true);assert.equal(r.gender,'male');assert.equal(r.county,'Taipei');});
test('bad checksum fails',()=>assert.equal(checkTaiwanId('A123456788').valid,false));
test('bad format fails',()=>{assert.equal(checkTaiwanId('A323456789').valid,false);assert.equal(checkTaiwanId('123').valid,false);assert.equal(checkTaiwanId(null).valid,false);});
test('lowercase accepted',()=>assert.equal(checkTaiwanId('a123456789').valid,true));

import { checkTaiwanResidentId, checkTaiwanIdOrResident, computeCheckDigit, withCheckDigit, batchCheck } from '../src/index.js';

test('new resident certificate (8/9) passes with correct checksum', () => {
  const male = checkTaiwanResidentId('A800000005');
  assert.equal(male.valid, true);
  assert.equal(male.type, 'resident-certificate');
  assert.equal(male.gender, 'male');
  assert.equal(checkTaiwanResidentId(withCheckDigit('A90000001')).gender, 'female');
});

test('resident certificate rejects national-ID gender digit and bad checksum', () => {
  assert.equal(checkTaiwanResidentId('A123456789').code, 'bad-gender-digit');
  assert.equal(checkTaiwanResidentId('A800000006').code, 'checksum-mismatch');
});

test('computeCheckDigit / withCheckDigit', () => {
  assert.equal(computeCheckDigit('A12345678'), 9);
  assert.equal(withCheckDigit('A12345678'), 'A123456789');
  assert.throws(() => computeCheckDigit('A123'), TypeError);
});

test('auto check accepts both, errors carry Chinese reason', () => {
  assert.equal(checkTaiwanIdOrResident('A123456789').type, 'national-id');
  assert.equal(checkTaiwanIdOrResident('A800000005').type, 'resident-certificate');
  assert.match(checkTaiwanId('A123456788').reasonZh, /檢查碼/);
  assert.match(checkTaiwanId('123').reasonZh, /格式/);
  assert.match(checkTaiwanId('A323456789').reasonZh, /第二碼/);
});

test('batchCheck counts valid and invalid', () => {
  const r = batchCheck(['A123456789', 'A800000005', 'bad', null]);
  assert.equal(r.total, 4);
  assert.equal(r.validCount, 2);
  assert.equal(r.invalidCount, 2);
  assert.equal(batchCheck(['A800000005'], { type: 'national' }).validCount, 0);
});
