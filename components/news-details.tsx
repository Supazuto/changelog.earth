"use client";
import { useState } from "react";
import { Tooltip } from "@/components/motion/tooltip";
import { MorphingModal } from "@/components/motion/morphing-modal";
import { rssFeeds } from "@/lib/rss-feeds.mjs";
import type { PublicStory } from "@/lib/public-story.mjs";

type Story=PublicStory;
const sources=[
 ...Array.from(new Map(rssFeeds.map(feed=>[feed.publisher,{name:feed.publisher,url:new URL(feed.url).origin,feeds:rssFeeds.filter(item=>item.publisher===feed.publisher)}])).values()),
];
const dateLabels:Record<string,string>={Published:'เผยแพร่',Updated:'อัปเดต'};
const sourceDate=new Intl.DateTimeFormat('th-TH',{dateStyle:'medium',timeZone:'UTC'});
const feedCount=sources.reduce((count,source)=>count+source.feeds.length,0);

// Self-hosted by scripts/fetch-favicons.mjs; hosts without a saved icon fall back to the first letter.
function Favicon({url,name}: {url:string;name:string}) {
 const [failed,setFailed]=useState(false);
 return <span className="source-favicon" aria-hidden="true">{failed?name[0]:<img src={`/favicons/${new URL(url).hostname}.png`} width="24" height="24" alt="" loading="lazy" onError={()=>setFailed(true)}/>}</span>;
}

export function StoryInfo({article}: {article:Story}) {
 return <Tooltip label={`ที่มาของ ${article.title}`}>
  <div className="story-publisher"><Favicon url={article.url} name={article.publisher}/><span>{article.publisher}</span></div>
  <h3>{article.originalTitle??article.title}</h3>
  <p>{article.summary||'แหล่งข่าวนี้ให้มาแค่พาดหัว กดอ่านต้นฉบับเพื่อดูรายละเอียด'}</p>
  <footer><span>{dateLabels[article.dateLabel] ?? article.dateLabel} {sourceDate.format(new Date(article.date))}</span><a href={article.url} target="_blank" rel="noreferrer">อ่านต้นฉบับ <span aria-hidden="true">↗</span></a></footer>
 </Tooltip>;
}

export function Sources() {
 const [view,setView]=useState<string|null>(null);
 const selected=sources.find(source=>source.name===view);
 return <div className="sources-footer"><MorphingModal viewId={view} onClose={()=>setView(null)} title={selected?.name??'เบื้องหลัง patch notes'} trigger={
  <button type="button" className="sources-trigger" onClick={()=>setView('all')}><span className="favicon-stack">{sources.slice(0,5).map(source=><Favicon key={source.name} {...source}/>)}</span><span><strong>{sources.length} แหล่งข่าว</strong></span><span className="sources-open" aria-hidden="true">↗</span></button>
 }>
  {selected?<div className="source-detail"><button className="sources-back" onClick={()=>setView('all')}>← ทุกแหล่งข่าว</button><div className="source-detail-heading"><Favicon {...selected}/><a href={selected.url} target="_blank" rel="noreferrer">ไปที่ {selected.name} ↗</a></div><ul>{selected.feeds.map(feed=><li key={feed.id}><a href={feed.url} target="_blank" rel="noreferrer">{feed.category} ↗</a></li>)}</ul></div>:<><p className="sources-intro">ฟีดทั้ง {feedCount} ที่เราใช้รวบรวม changelog นี้</p><div className="sources-list">{sources.map(source=><button type="button" key={source.name} onClick={()=>setView(source.name)}><Favicon {...source}/><span>{source.name}<small>{source.feeds.length} ฟีด</small></span><span aria-hidden="true">›</span></button>)}</div></>}
 </MorphingModal></div>;
}

