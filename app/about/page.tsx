import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { nothing } from "@/lib/fonts";
import { repoUrl, rssAlternate, shareImage, sharedOpenGraph } from "@/lib/site-metadata";

const title = "About | Thailand Changelog";
const description = "ทำไมถึงทำ patch notes ให้ประเทศไทย";
export const metadata: Metadata = {
 title,
 description,
 alternates:{canonical:"/about",types:rssAlternate},
 openGraph:{...sharedOpenGraph,title,description,url:"/about",images:shareImage},
 twitter:{card:"summary_large_image",title,description,images:shareImage},
};

export default function AboutPage() {
 return <div className="site-shell">
  <Navbar/>
  <main className="about-page">
   <h1 className={nothing.className}>About</h1>
   <p className="about-lead">Thailand Changelog เก็บเรื่องที่เปลี่ยนไปในไทยแต่ละวัน แล้วเขียนสั้นๆ แบบ patch notes ของเกม</p>
   <p>ทุกข้อมีลิงก์ไปข่าวต้นทาง กดปุ่ม <i>i</i> เพื่อดูว่าใครรายงานและรายงานเมื่อไหร่ แล้วไปอ่านต่อเองได้ เราไม่เขียนข่าวเอง และไม่เชียร์ฝ่ายไหน</p>
   <p>ต่อยอดจาก <a href="https://github.com/byalex33/changelog.earth" target="_blank" rel="noreferrer">changelog.earth</a> ของ <a href="https://alex.codes">Alex</a> โค้ดเปิดอยู่บน <a href={repoUrl} target="_blank" rel="noreferrer">GitHub</a></p>
   <Link className="github-pill" href="/">← กลับไป Patch notes</Link>
  </main>
 </div>;
}
