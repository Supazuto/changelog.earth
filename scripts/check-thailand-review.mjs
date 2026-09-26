import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { applyPatchTitles } from '../lib/patch-titles.mjs';

const fixtures=JSON.parse(await readFile(new URL('../data/thailand-review-fixtures.json',import.meta.url),'utf8'));
const compact=value=>value.toLowerCase().replace(/[^\p{L}\p{N}.]/gu,'').replace(/[๐-๙]/gu,digit=>String('๐๑๒๓๔๕๖๗๘๙'.indexOf(digit))).replaceAll(',','');
for(const [id,fixture] of fixtures.entries()) {
 const article={title:fixture.headline,originalTitle:fixture.headline,note:fixture.context ?? '',url:fixture.url,date:'2026-09-24T00:00:00Z',dateLabel:'Published',provider:fixture.publisher,publisher:fixture.publisher,category:'Thailand',kind:'Changed'};
 const assess=(title,worldwide)=>applyPatchTitles([article],{entries:[{sourceId:0,title,kind:'Changed',worldwide,scopeReason:'Human-reviewed fixture'}]},'editorial','fixture')[0];
 const result=assess(fixture.passingPatch,fixture.expectedEligible);
 assert.equal(result.worldwide,fixture.expectedEligible,fixture.id);
 if(!fixture.expectedEligible) continue;
 const patch=compact(fixture.passingPatch), source=compact(`${fixture.headline} ${fixture.context ?? ''}`);
 for(const term of fixture.requiredTerms ?? []) assert(patch.includes(compact(term)),`${fixture.id}: missing ${term}`);
 for(const number of fixture.requiredNumbers ?? []) { assert(source.includes(compact(number)));assert(patch.includes(compact(number)),`${fixture.id}: missing ${number}`); }
 if(fixture.requiredAny) assert(fixture.requiredAny.some(term=>patch.includes(compact(term))),`${fixture.id}: qualifier lost`);
 for(const failingPatch of [fixture.failingPatch,...(fixture.failingPatches ?? [])].filter(Boolean)) assert.equal(assess(failingPatch,true).worldwide,false,`${fixture.id}: unsafe patch accepted`);
 assert.equal(result.sourceId,undefined,id);
}
assert.deepEqual(new Set(fixtures.map(item=>item.publisher)),new Set(['กรมการขนส่งทางราง','THE STANDARD','Synthetic review case']));
assert(fixtures.some(item=>item.expectedEligible===false));
console.log('Human-reviewed Thailand fixture semantic invariants and unsafe counterexamples pass.');
