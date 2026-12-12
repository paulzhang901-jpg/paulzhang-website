import Link from "next/link";
import type {Route} from "next";
import {MDXRemote} from "next-mdx-remote/rsc";
import {faithThatWorksAsset, faithThatWorksCopy, faithThatWorksPath} from "@/lib/content/faith-that-works";
import type {ContentLanguage} from "@/types/content";

export function FaithThatWorksCover({locale, className}: {locale: ContentLanguage; className?: string}) {
  const chinese = locale === "zh-CN";
  const alt = chinese ? "《活出来的信仰》封面，绘有金色麦穗" : "Cover of Faith That Works, with golden wheat";
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={faithThatWorksAsset(chinese ? "cover-zh.webp" : "cover-en.webp")} alt={alt} width={432} height={648} className={className} />;
}

export function FaithThatWorksDownloads({locale, both = false}: {locale: ContentLanguage; both?: boolean}) {
  const editions = both ? ["zh-CN", "en-US"] as const : [locale];
  return <ul className="flex flex-wrap gap-x-4 gap-y-0">
    {editions.flatMap((edition) => {
      const chinese = edition === "zh-CN";
      return (["PDF", "EPUB"] as const).map((format) => <li key={edition + format}>
        <a className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4" href={faithThatWorksAsset(`${chinese ? "zh" : "en"}.${format.toLowerCase()}`)} download>{chinese ? "中文" : "English"} {format}</a>
      </li>);
    })}
  </ul>;
}

export function FaithThatWorksCard({locale, recommendation = false}: {locale: ContentLanguage; recommendation?: boolean}) {
  const copy = faithThatWorksCopy[locale];
  return <article className="flex h-full flex-col overflow-hidden rounded-lg border bg-surface">
    <div className="flex justify-center bg-muted/50 p-6">
      <FaithThatWorksCover locale={locale} className="h-56 w-auto max-w-full object-contain shadow-sm" />
    </div>
    <div className="flex flex-1 flex-col p-6">
      <h3 className="font-serif text-2xl leading-snug">{copy.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{copy.alternateTitle}</p>
      <p className="mt-4 text-sm">{copy.author}</p>
      <p className="mt-4 flex-1 leading-7 text-muted-foreground">{recommendation ? copy.recommendation : copy.summary}</p>
      <Link className="mt-4 inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4" href={faithThatWorksPath(locale) as Route}>{copy.read}</Link>
      <FaithThatWorksDownloads locale={locale} both />
    </div>
  </article>;
}

function splitCells(line: string) {
  return line.trim().slice(1, -1).split("|").map((cell) => cell.trim());
}

export function FaithThatWorksBody({source, locale}: {source: string; locale: ContentLanguage}) {
  // The book uses simple pipe tables with plain-text cells. Render them as real, scrollable tables.
  const chunks = source.split(/(^\|[^\n]*\|\n\|[ |:\-]+\|(?:\n\|[^\n]*\|)+)/m);
  return <>{chunks.map((chunk, index) => {
    if (!chunk.trim()) return null;
    if (index % 2 === 0) return <MDXRemote key={index} source={chunk.trim()} />;
    const [heading, , ...rows] = chunk.split("\n").map(splitCells);
    return <div key={index} className="my-6 overflow-x-auto" role="region" aria-label={locale === "zh-CN" ? "研读表格" : "Study table"} tabIndex={0}>
      <table className="w-full border-collapse text-left text-sm">
        <thead><tr>{heading.map((value, i) => <th key={i} scope="col" className="border bg-muted px-3 py-2">{value}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => <td key={j} className="border px-3 py-2 align-top">{value}</td>)}</tr>)}</tbody>
      </table>
    </div>;
  })}</>;
}
