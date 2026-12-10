import assert from 'node:assert/strict';
import { applyPatchTitles } from '../lib/patch-titles.mjs';
import { patchSections } from '../lib/public-story.mjs';

const proposal = {originalTitle:'กรมรางเตรียมเชื่อมค่าโดยสารรถไฟฟ้าสูงสุด 45 บาท'};
const figure = {originalTitle:'ผู้โดยสารรถไฟฟ้าเพิ่มขึ้น 12% จากปีก่อน'};
const write = (kind,title,article=proposal) => applyPatchTitles([article],{entries:[{sourceId:0,kind,title,worldwide:true,scopeReason:'ok'}]})[0];

assert.equal(write('Pending','กรมรางเตรียมเชื่อมค่าโดยสารสูงสุด 45 บาท').worldwide,true);
assert.match(write('Pending','กรมรางเชื่อมค่าโดยสารรถไฟฟ้าสูงสุด 45 บาท').scopeReason,/qualifier/);
assert.equal(write('Buffed','ผู้โดยสารรถไฟฟ้าเพิ่มขึ้น 12%',figure).worldwide,true);
assert.match(write('Nerfed','ผู้โดยสารรถไฟฟ้าลดลง',figure).scopeReason,/no number/);
assert.equal(write('Known Issue','ค่าโดยสารรถไฟฟ้ายังสูง').kind,'Known Issue');
assert.throws(() => write('Nerfedd','x'),/Invalid patch kind/);

const story = (kind,category) => ({title:'t',url:`https://e.test/${kind}${category}`,date:'2026-12-10',dateLabel:'Published',publisher:'p',kind,category});
const order = patchSections([story('Known Issue','Health'),story('Added','Thailand'),story('Added','Transport'),story('Added','Economy'),story('Added','Space')]).map(([name])=>name);
assert.deepEqual(order,['ECONOMY','TRANSPORT','GENERAL','SPACE','KNOWN ISSUES']);
console.log('Pending/Buffed/Nerfed gates and patch section order pass.');
