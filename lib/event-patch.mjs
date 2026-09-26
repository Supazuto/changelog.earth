import { validateEvent } from './event.mjs';
import { groqJSON } from './groq.mjs';

const pilotId='bangkok-high-end-property-transfers-h1-2026';
const reicUrl='https://www.reic.or.th/Upload/2026-09-24-reic-press-release-bkk-housing-market-q2-h1_16203_1790232157_50818.pdf';
const requiredFacts={
 geography:{value:'กรุงเทพฯ-ปริมณฑล',page:1},
 period:{value:'ครึ่งแรกปี 2569',page:1},
 comparison:{value:'ช่วงเดียวกันของปีก่อน (YoY)',page:10},
 priceBand:{operator:'>',amount:7.5,unit:'million_thb',page:10},
 transferUnits:{segment:'over_7_5m',previous:5028,current:4422,changePercent:-12.1,page:10},
 transferValue:{segment:'over_7_5m',previous:83502,current:73728,unit:'million_thb',changePercent:-11.7,page:11},
 overallTransferUnits:{segment:'all_price_bands',changePercent:20.8,page:10},
 overallTransferValue:{segment:'all_price_bands',changePercent:7.0,page:11},
};

export function eventPatchInput(event) {
 validateEvent(event);
 if (event.id!==pilotId || event.discoverySources.length!==1 || event.discoverySources[0].sourceId!=='standard' ||
     event.supportingSources.length!==1 || event.supportingSources[0].sourceId!=='reic' ||
     event.supportingSources[0].role!=='primary_statistics' || event.supportingSources[0].url!==reicUrl ||
     event.facts.length!==Object.keys(requiredFacts).length) throw new Error('Event is not the verified REIC pilot');
 const facts=new Map(event.facts.map(fact=>[fact.field,fact]));
 if (facts.size!==event.facts.length) throw new Error('Duplicate event fact');
 for (const [field,expected] of Object.entries(requiredFacts)) {
  const fact=facts.get(field);
  if (!fact || fact.sourceId!=='reic' || Object.entries(expected).some(([key,value])=>fact[key]!==value)) throw new Error(`Unverified event fact: ${field}`);
 }
 const discovery=event.discoverySources[0];
 if (typeof discovery.headline!=='string' || !discovery.headline.trim()) throw new Error('Missing discovery headline');
 return {
  id:event.id,
  category:event.category,
  discoverySources:[{sourceId:discovery.sourceId,publisher:discovery.publisher,url:discovery.url,headline:discovery.headline}],
  supportingSources:event.supportingSources.map(({sourceId,publisher,role,url})=>({sourceId,publisher,role,url})),
  facts:event.facts,
 };
}

const instruction=`Write one concise, factual Thai changelog patch from the verified event JSON.
The discovery headline is context only. REIC facts and their page provenance take priority. Do not copy dramatic wording, infer causes, or make claims about demand or the whole market.
Preserve Bangkok and surrounding provinces, H1 2026, year-on-year comparison, the strict > ฿7.50 million segment, both unit and value declines, and the fact that overall transfers increased. The decline applies only to the high-end segment.
Use only verified facts. Do not invent numbers, dates, causes or economic interpretations. Return kind, a Thai title up to 100 characters, and a short Thai note that keeps the material scope and figures. Use Changed or Updated.`;
const schema={type:'object',additionalProperties:false,required:['kind','title','note'],properties:{kind:{type:'string',enum:['Changed','Updated']},title:{type:'string'},note:{type:'string'}}};

export async function writeEventPatch(event,options={}) {
 const input=eventPatchInput(event);
 const patch=await groqJSON(instruction,JSON.stringify(input),{...options,model:'openai/gpt-oss-120b',schema,reasoningEffort:'low',maxOutputTokens:1000});
 if (!['Changed','Updated'].includes(patch?.kind) || typeof patch.title!=='string' || !/[ก-๙]/u.test(patch.title) || !patch.title.trim() || patch.title.length>100 ||
     typeof patch.note!=='string' || !/[ก-๙]/u.test(patch.note) || !patch.note.trim() || patch.note.length>400) throw new Error('Invalid event patch');
 return patch;
}
