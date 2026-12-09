import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { site } from "@/data/site";
import { feedLanguage, filterPublished } from "@/lib/notes";

export async function GET(context: APIContext) {
  const notes = filterPublished(await getCollection("notes"));
  return rss({
    title: `${site.name} · Notes`,
    description: "Notes on web, mobile, testing and machine learning.",
    site: context.site!,
    items: notes.map((n) => ({
      title: n.data.title,
      description: n.data.description,
      pubDate: n.data.pubDate,
      link: `/notes/${n.id}/`,
      categories: n.data.tags,
    })),
    customData: (() => {
      const lang = feedLanguage(notes);
      return lang ? `<language>${lang}</language>` : "";
    })(),
  });
}
