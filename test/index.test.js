import test from 'node:test'; import assert from 'node:assert/strict';
import {checkTaiwanId} from '../src/index.js';
test('known-valid ID passes',()=>{const r=checkTaiwanId('A123456789');assert.equal(r.valid,true);assert.equal(r.gender,'male');assert.equal(r.county,'Taipei');});
test('bad checksum fails',()=>assert.equal(checkTaiwanId('A123456788').valid,false));
test('bad format fails',()=>{assert.equal(checkTaiwanId('A323456789').valid,false);assert.equal(checkTaiwanId('123').valid,false);assert.equal(checkTaiwanId(null).valid,false);});
test('lowercase accepted',()=>assert.equal(checkTaiwanId('a123456789').valid,true));
