// The homepage and /api/news send only what readers see, never classifier or title-writer internals.
export const PAGE_SIZE = 30;

/** @typedef {{title:string,url:string,date:string,dateLabel:string,publisher:string,kind:string,category?:string,summary?:string,originalTitle?:string}} PublicStory */

/** @param {{title:string,url:string,date:string,dateLabel:string,publisher:string,kind:string,category?:string,summary?:string,note?:string,originalTitle?:string}} a @returns {PublicStory} */
export function toPublicStory(a) {
 return {title:a.title,url:a.url,date:a.date,dateLabel:a.dateLabel,publisher:a.publisher,kind:a.kind,category:a.category,summary:a.summary || a.note,originalTitle:a.originalTitle};
}

/** @param {Parameters<typeof toPublicStory>[0][]} articles @param {number} page 1-based */
export function publicPage(articles, page = 1) {
 return {articles:articles.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(toPublicStory),total:articles.length};
}

// PRINCIPLES §14 patch vocabulary.
export const patchSymbols = {Added:'+',Unlocked:'+',Changed:'~',Updated:'»',Pending:'…',Fixed:'*',Removed:'-',Buffed:'↑',Nerfed:'↓','Known Issue':'!'};
const sectionOrder = ['POLITICS','ECONOMY','SOCIETY','LAW','TRANSPORT','INFRASTRUCTURE','ENVIRONMENT','HEALTH','EDUCATION','TECHNOLOGY'];
// Feed-level 'Thailand' (general news feeds) has no topic yet, so it reads as GENERAL.
const sectionOf = story => story.kind === 'Known Issue' ? 'KNOWN ISSUES' : !story.category || story.category === 'Thailand' ? 'GENERAL' : story.category.toUpperCase();
const rank = name => name === 'KNOWN ISSUES' ? 99 : sectionOrder.includes(name) ? sectionOrder.indexOf(name) : 50;

/** One day's stories as [section, stories] pairs: topic order, unknown topics after, Known Issues last. @param {PublicStory[]} stories @returns {[string, PublicStory[]][]} */
export function patchSections(stories) {
 const sections = new Map();
 for (const story of stories) { const name = sectionOf(story); sections.set(name, [...(sections.get(name) ?? []), story]); }
 return [...sections].sort(([a],[b]) => rank(a) - rank(b) || a.localeCompare(b));
}
