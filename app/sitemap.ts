import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
 return [
  {url:siteUrl,changeFrequency:"daily",priority:1},
  {url:`${siteUrl}/about`,changeFrequency:"yearly",priority:.5},
 ];
}
