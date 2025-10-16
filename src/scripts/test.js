import assert from 'assert';
import { usdToKes, kesToUsd } from '../utils/currency.js';

const rate = 100;
assert.strictEqual(usdToKes(1, rate), 100);
assert.strictEqual(kesToUsd(100, rate), 1);
console.log('Currency utils tests passed');

