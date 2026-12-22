import Link from "next/link";
import type { Route } from "next";
import { companionGrowthReadings } from "@/lib/content/companion-growth-readings";
import { unitPath } from "@/lib/content/works/routing";
import type { ContentLanguage } from "@/types/content";

export function CompanionGrowthSection({locale, stage}: {locale: ContentLanguage; stage: string}) {
  if (stage !== "abide" && stage !== "serve" && stage !== "lead" && stage !== "multiply") return null;
  const zh = locale === "zh-CN";
  return (
    <section id="companion-book-readings" aria-labelledby="companion-book-readings-label" className="mt-8 rounded-lg border bg-muted/30 p-5 sm:p-7">
      <h3 id="companion-book-readings-label" className="font-serif text-2xl">{zh ? "生命塑造姊妹书 · 分篇阅读" : "Spiritual Formation · Companion Book Readings"}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{zh ? "选读本阶段的篇章。每篇都可切换中文或英文。" : "Read the chapters selected for this stage. Each is available in Chinese and English."}</p>
      <ul className="mt-4 divide-y">
        {companionGrowthReadings[stage].map((entry) => (
          <li key={`${entry.bookSlug}-${entry.chapterSlug}`} className="py-3">
            <p className="text-sm text-muted-foreground">{entry.book[locale]} · {zh ? `第 ${entry.number} 章` : `Chapter ${entry.number}`}</p>
            <Link className="inline-flex min-h-11 items-center font-serif text-lg text-primary underline underline-offset-4" href={unitPath(entry.bookSlug, entry.chapterSlug, locale) as Route}>{entry.title[locale]}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
