import Link from "next/link";
import type {Route} from "next";
import {findingGraceAsset, findingGraceCopy, findingGracePath} from "@/lib/content/finding-grace";
import type {ContentLanguage} from "@/types/content";

export function FindingGraceCover({locale, back = false, className}: {locale: ContentLanguage; back?: boolean; className?: string}) {
  const cn = locale === "zh-CN";
  const title = findingGraceCopy[locale].title;
  const alt = cn ? `《${title}》${back ? "封底，两张雪景生活照" : "封面，秋日红树"}` : `${back ? "Back cover" : "Front cover"} of ${title}, ${back ? "with two photographs of life in the snow" : "with a red autumn tree"}`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={findingGraceAsset(`${back ? "back" : "cover"}-${cn ? "zh" : "en"}.webp`)} alt={alt} width={600} height={900} className={className} loading={back ? "lazy" : undefined} />;
}

export function FindingGraceDownloads({locale, both = false}: {locale: ContentLanguage; both?: boolean}) {
  const locales: readonly ContentLanguage[] = both ? (locale === "zh-CN" ? ["zh-CN", "en-US"] : ["en-US", "zh-CN"]) : [locale];
  return <ul aria-label={locale === "zh-CN" ? "电子书下载" : "E-book downloads"} className="flex flex-wrap gap-x-4">
    {locales.flatMap(edition => (["PDF", "EPUB"] as const).map(format => <li key={edition + format}>
      <a className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4" download href={findingGraceAsset(`${edition === "zh-CN" ? "zh" : "en"}.${format.toLowerCase()}`)}>{edition === "zh-CN" ? "中文" : "English"} {format}</a>
    </li>))}
  </ul>;
}

export function FindingGraceCard({locale}: {locale: ContentLanguage}) {
  const copy = findingGraceCopy[locale];
  return <article className="flex h-full flex-col overflow-hidden rounded-lg border bg-surface">
    <div className="flex justify-center bg-muted/50 p-6">
      <FindingGraceCover locale={locale} className="h-56 w-auto max-w-full object-contain shadow-sm" />
    </div>
    <div className="flex flex-1 flex-col p-6">
      <h3 className="font-serif text-2xl leading-snug">{copy.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{copy.otherTitle}</p>
      <p className="mt-4 text-sm">{copy.author}</p>
      <p className="mt-4 flex-1 leading-7 text-muted-foreground">{copy.summary}</p>
      <Link className="mt-4 inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4" href={findingGracePath(locale) as Route}>{copy.read}</Link>
      <FindingGraceDownloads locale={locale} both />
    </div>
  </article>;
}
