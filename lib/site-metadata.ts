// Next replaces a parent's `alternates`, `openGraph` and `twitter` objects wholesale,
// so every page that sets one of them repeats these shared fields.
// Vercel exposes NEXT_PUBLIC_VERCEL_URL on every deployment, so previews link to themselves with no setup.
// shortcut: set NEXT_PUBLIC_SITE_URL once a production domain is chosen (docs/NOW.md, Later).
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_VERCEL_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}` : "http://localhost:5173");
export const repoUrl = "https://github.com/Supazuto/changelog.earth";
export const rssAlternate = {"application/rss+xml":`${siteUrl}/feed.xml`};
export const sharedOpenGraph = {siteName:"Thailand Changelog",type:"website",locale:"th_TH"} as const;
// A page that sets its own openGraph/twitter loses the inherited app/opengraph-image card, so it lists it here.
export const shareImage = {url:"/opengraph-image",width:1200,height:630,type:"image/png",alt:"Thailand Changelog: เรื่องที่เปลี่ยนไปในไทย เขียนแบบ patch notes"};
