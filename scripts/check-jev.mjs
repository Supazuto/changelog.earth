import assert from 'node:assert/strict';
import { reviewPatchTitles } from '../lib/jev.mjs';
import { writePatchTitles } from '../lib/patch-titles.mjs';
import { mergeEditions, validateArchive } from '../lib/edition-archive.mjs';
import { TITLE_STYLE_VERSION, THAILAND_POLICY } from '../lib/editorial-policy.mjs';

const story={title:'กรมราง ปรับเส้นทาง รถไฟ',originalTitle:'กรมราง ปรับเส้นทาง รถไฟ',note:'กรมรางรายงานการเปลี่ยนแปลง',url:'https://example.org/rail',date:'2026-09-22',provider:'Example',publisher:'Example',category:'Transport',kind:'Changed',worldwide:true,scopeReason:'Thailand transport change',titleStyleVersion:TITLE_STYLE_VERSION,titleRevision:1};
const stories=[story,{...story,url:'https://example.org/local'},{...story,url:'https://example.org/review'},{...story,url:'https://example.org/excluded',worldwide:false}];
const probability=value=>({type:'boolean',probability:value});
const response=(body,eligible=0.95,faithful=0.95)=>({answers:Object.fromEntries(Object.keys(body.questions).map(key=>[key,probability(key.startsWith('eligible')?eligible:faithful)]))});
let calls=0;
const reviewed=await reviewPatchTitles(stories,{gatewayApiKey:'gateway-test',fetcher:async(url,options)=>{
 calls++;assert.equal(url,'https://ai-gateway.vercel.sh/v1/evaluate');assert.equal(options.headers.Authorization,'Bearer gateway-test');assert.ok(options.signal instanceof AbortSignal);
 const body=JSON.parse(options.body);
 assert.equal(body.model,'typesafe-ai/jev');assert.equal(body.state.length,3);assert.deepEqual(Object.keys(body.state[0]),['id','headline','sourceContext','publisher','patchTitle','kind']);
 assert.equal(Object.keys(body.questions).length,6);assert.ok(body.questions.eligible_0.instructions.includes(THAILAND_POLICY));assert.match(body.questions.faithful_0.instructions,/political judgment/);assert.equal(body.providerOptions.gateway.zeroDataRetention,true);
 const result=response(body);result.answers.eligible_0=probability(0.8);result.answers.eligible_1=probability(0.79);result.answers.faithful_2=probability(0.2);return Response.json(result);
}});
assert.equal(calls,1);assert.deepEqual(reviewed.map(item=>item.worldwide),[true,false,false,false]);assert.equal(reviewed[3],stories[3]);assert.match(reviewed[1].scopeReason,/eligibility/);assert.match(reviewed[2].scopeReason,/accuracy/);
validateArchive(reviewed);
assert.throws(()=>validateArchive([{...story,jev:{model:'typesafe-ai/jev',eligibleProbability:'0.9',faithfulProbability:1}}]),/Invalid Jev/);
const revised={...reviewed[0],titleRevision:2};assert.deepEqual(mergeEditions([story],[revised])[0].jev,revised.jev);assert.deepEqual(mergeEditions([revised],[story])[0].jev,revised.jev);
await assert.rejects(reviewPatchTitles([story]),/not configured/);
for(const bad of [undefined,null,'0.9',-1,1.01,NaN]) await assert.rejects(reviewPatchTitles([story],{gatewayApiKey:'test',fetcher:async()=>Response.json({answers:{eligible_0:probability(bad),faithful_0:probability(1)}})}),/Invalid Jev/);
for(const status of [401,429,503]) await assert.rejects(reviewPatchTitles([story],{gatewayApiKey:'test',fetcher:async()=>new Response('',{status})}),new RegExp(`HTTP ${status}`));

let batchCalls=0,signal;
await reviewPatchTitles(Array.from({length:25},()=>({...story})),{gatewayApiKey:'test',fetcher:async(_,options)=>{const body=JSON.parse(options.body);assert.equal(body.state.length,batchCalls++===0?24:1);if(signal)assert.equal(options.signal,signal);signal=options.signal;return Response.json(response(body));}});
assert.equal(batchCalls,2);

const groqResult=()=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({entries:[{sourceId:0,title:story.title,kind:story.kind,eligible:true,eligibilityReason:story.scopeReason}]})}}]});
const options={apiKey:'groq-test',gatewayApiKey:'gateway-test',fetcher:async(url,request)=>url.startsWith('https://api.groq.com/')?groqResult():Response.json(response(JSON.parse(request.body),0.1))};
assert.equal((await writePatchTitles([story],options))[0].worldwide,false,'Shared writer must apply Jev');
const {getChangelog}=await import('../lib/changelog.mjs?jev-check');
const news={articles:[{...story,url:'https://example.org/new',originalTitle:'กรมราง ปรับตาราง รถไฟ'}],stale:[],unavailable:[]};
const failOptions={...options,archive:[{...story,date:'2026-09-21'}],fetcher:async url=>url.startsWith('https://api.groq.com/')?groqResult():new Response('',{status:503})};
await assert.rejects(getChangelog(news,{...failOptions,strict:true}),/Jev AI Gateway HTTP 503/);
assert.deepEqual((await getChangelog(news,failOptions)).articles,failOptions.archive);
console.log('Jev Thailand policy, thresholds, batching, validation and outage safety pass.');
