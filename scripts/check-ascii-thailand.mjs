import assert from 'node:assert/strict';
import { thailandFrame, thailandHeight } from '../lib/ascii-thailand.mjs';

const still = thailandFrame();
assert.equal(still.split('\n').length, thailandHeight);
assert.ok(still.includes('#') && still.includes('.'));
assert.notEqual(thailandFrame(15), still);
assert.ok(thailandFrame(-1, true).split('\n').length < thailandHeight);
console.log('ASCII Thailand shape, compact frame, and density scan pass.');
