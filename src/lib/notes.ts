export interface NoteLike {
  data: { draft: boolean; pubDate: Date; tags?: string[]; lang?: "en" | "vi" };
}

const WORDS_PER_MINUTE = 220;

/** Published notes only, newest first. */
export function filterPublished<T extends NoteLike>(notes: T[]): T[] {
  return notes
    .filter((n) => !n.data.draft)
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** Whole minutes to read `text`, never less than one. */
export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Tag → number of notes carrying it. */
export function tagIndex<T extends NoteLike>(notes: T[]): Map<string, number> {
  const idx = new Map<string, number>();
  for (const n of notes) for (const t of n.data.tags ?? []) idx.set(t, (idx.get(t) ?? 0) + 1);
  return idx;
}

export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/\+/g, "-plus")
    .replace(/#/g, "-sharp")
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/** The feed's <language>: shared by every item, "en" when empty, undefined when mixed. */
export function feedLanguage<T extends NoteLike>(notes: T[]): "en" | "vi" | undefined {
  const langs = new Set(notes.map((n) => n.data.lang ?? "en"));
  if (langs.size === 0) return "en";
  return langs.size === 1 ? [...langs][0] : undefined;
}
