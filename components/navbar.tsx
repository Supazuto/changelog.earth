import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import GithubIcon from "@hugeicons/core-free-icons/GithubIcon";
import { AsciiThailand } from "@/components/ascii-thailand";
import { getStars } from "@/lib/github-stars";
import { repoUrl } from "@/lib/site-metadata";

export async function Navbar() {
 const stars = await getStars();
 return (<header className="topbar"><Link className="brand" href="/" aria-label="Thailand Changelog หน้าแรก"><AsciiThailand compact/><span>Thailand <span className="mint">Changelog</span></span></Link><nav aria-label="Main navigation"><Link href="/about">About</Link><a href="/feed.xml" type="application/rss+xml">RSS</a></nav><a className="github-pill" href={repoUrl} target="_blank" rel="noreferrer" aria-label={`GitHub repository${stars === null ? '' : `, ${stars} stars`}`}><HugeiconsIcon icon={GithubIcon} size={18} aria-hidden="true"/><span className="github-label">GitHub</span><span className="github-stars"><span aria-hidden="true">☆</span> {stars === null ? '—' : stars.toLocaleString('en-GB')}</span></a></header>);
}
