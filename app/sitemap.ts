import type { MetadataRoute } from "next";

const siteUrl = "https://traditionlearning.org";

const publicRoutes = [
  { path: "/home", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.9 },
  { path: "/community", changeFrequency: "weekly", priority: 0.8 },
  { path: "/projects", changeFrequency: "weekly", priority: 0.8 },
  { path: "/resources", changeFrequency: "monthly", priority: 0.8 },
  { path: "/resources/tradition-learning", changeFrequency: "monthly", priority: 0.8 },
  { path: "/resources/tllib", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tl-studio", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tradition-learning", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tllib", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/events", changeFrequency: "weekly", priority: 0.7 },
  { path: "/experiments", changeFrequency: "monthly", priority: 0.6 },
  { path: "/discussions", changeFrequency: "weekly", priority: 0.6 },
  { path: "/profiles", changeFrequency: "weekly", priority: 0.6 },
  { path: "/join", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
] satisfies Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}>;

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map(({ path, changeFrequency, priority }) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency,
    priority,
  }));
}
