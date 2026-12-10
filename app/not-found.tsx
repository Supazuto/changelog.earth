import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { nothing } from "@/lib/fonts";
import { AsciiThailand } from "@/components/ascii-thailand";
import { HeroStars } from "@/components/particle-text";
import { NotFoundLog } from "@/components/not-found-log";
import { repoUrl } from "@/lib/site-metadata";

export const metadata: Metadata = {title:"ไม่พบหน้านี้ | Thailand Changelog",description:"หน้านี้ไม่อยู่ใน patch notes ไหนเลย",robots:{index:false}};

export default function NotFound() {
 return <div className="site-shell">
  <Navbar/>
  <main className="notfound-page">
   <section className="notfound-hero">
    <HeroStars/>
    <div className={`notfound-code ${nothing.className}`} aria-hidden="true"><span>4</span><div className="notfound-zero"><AsciiThailand/></div><span>4</span></div>
    <h1><span className="sr-only">404: </span>หน้านี้ไม่อยู่ใน changelog</h1>
    <p className="notfound-lead">อาจย้ายไปแล้ว หรืออาจไม่เคยถูกปล่อยออกมาเลย</p>
   </section>
   <NotFoundLog/>
   <nav className="notfound-actions" aria-label="Where to next">
    <Link className="github-pill notfound-primary" href="/">← กลับไป Patch notes</Link>
    <Link className="github-pill" href="/about">About</Link>
    <a className="github-pill" href="/feed.xml" type="application/rss+xml">RSS</a>
   </nav>
  </main>
  <footer className="site-footer">ทำโดย <a href={repoUrl}>Supazuto</a> · ต่อยอดจาก <a href="https://github.com/byalex33/changelog.earth">changelog.earth</a> ของ <a href="https://alex.codes">Alex</a></footer>
 </div>;
}
