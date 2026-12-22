import { FindingGraceCover, FindingGraceDownloads } from "@/components/content/finding-grace";
import { findingGraceCopy, findingGraceId, findingGraceParts } from "@/lib/content/finding-grace";
import Link from "next/link";
import type { Route } from "next";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Container, ReadingContainer } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { FaithThatWorksBody, FaithThatWorksCover, FaithThatWorksDownloads } from "@/components/content/faith-that-works";
import { faithThatWorksCopy, faithThatWorksId } from "@/lib/content/faith-that-works";
import { unitPath, workPath } from "@/lib/content/works/routing";
import type { ContentWorkRepository } from "@/lib/content/works/repository";
import type { ContentUnit, ContentWork, PublicWorkRepresentation } from "@/types/content-work";

function AlternateWork({work, representation, repository}: {work: ContentWork; representation: PublicWorkRepresentation; repository: ContentWorkRepository}) {
  const targetLocale = representation.language === "zh-CN" ? "en-US" : "zh-CN";
  const alternate = repository.resolvePublicWorkTranslation(work.canonicalId, targetLocale, representation);
  if (!alternate.available) return <p data-translation-unavailable className="mt-5 text-sm text-muted-foreground">{representation.language === "zh-CN" ? "英文版本尚未发布。" : "A Chinese edition is not currently available."}</p>;
  return <Link className="mt-5 inline-flex font-medium underline underline-offset-4" href={workPath(alternate.representation.slug, targetLocale) as Route}>{targetLocale === "zh-CN" ? "阅读中文" : "Read in English"}</Link>;
}

export function ContentWorkPage({work, representation, units, repository}: {work: ContentWork; representation: PublicWorkRepresentation; units: ContentUnit[]; repository: ContentWorkRepository}) {
  const storiesPath = `${representation.language === "en-US" ? "/en" : ""}/stories` as Route;
  const james = work.canonicalId === faithThatWorksId;
  const grace = work.canonicalId === findingGraceId;
  const companion = work.canonicalId === "work-being-shaped-by-god" || work.canonicalId === "work-the-shaping-of-a-life";
  const firstUnit = james ? units.find((unit) => unit.slug === "dedication") : units[0];
  const landingParent = grace ? (representation.language === "zh-CN" ? "/library" : "/en/library") as Route : james && representation.language === "zh-CN" ? "/library" as Route : storiesPath;
  return <>
    <Section className="border-b bg-muted/40"><Container><ReadingContainer className={james || grace || companion ? "flow-root px-0" : "px-0"}>
      <nav aria-label={representation.language === "zh-CN" ? "面包屑" : "Breadcrumbs"} className="mb-8 text-sm text-muted-foreground"><Link href={landingParent}>{grace ? findingGraceCopy[representation.language].library : james && representation.language === "zh-CN" ? faithThatWorksCopy[representation.language].library : representation.language === "zh-CN" ? "生命故事" : "Life Stories"}</Link></nav>
      {james ? <FaithThatWorksCover locale={representation.language} className="mb-7 h-auto w-40 rounded-sm shadow-sm sm:float-right sm:mb-6 sm:ml-8 sm:w-52" /> : null}
      {grace ? <FindingGraceCover locale={representation.language} className="mb-7 h-auto w-40 rounded-sm shadow-sm sm:float-right sm:mb-6 sm:ml-8 sm:w-52" /> : null}
      {work.canonicalId === "work-luke-journey-v1" ? <>
        {/* Author-provided cover for both editions. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ebooks/luke-journey.webp" alt={representation.language === "zh-CN" ? "路加福音灵修全书封面" : "Luke: A Complete Devotional Guide cover"} width={1199} height={1312} className="mb-7 h-auto w-40 rounded-sm shadow-sm sm:w-52" />
      </> : null}
      <p className="text-sm font-semibold text-primary">{representation.language === "zh-CN" ? "完整作品" : "Complete work"}</p>
      <h1 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">{representation.title}</h1>
      {representation.subtitle ? <p className="mt-3 text-xl text-muted-foreground">{representation.subtitle}</p> : null}
      <p className="mt-5 text-lg leading-8 text-muted-foreground">{representation.summary}</p>
      {representation.authors.length ? <p className="mt-5 text-sm text-muted-foreground">{representation.language === "zh-CN" ? "作者" : "By"} {representation.authors.join(", ")}</p> : null}
      {firstUnit ? <Link href={unitPath(representation.slug, firstUnit.slug, representation.language) as Route} className="mt-7 inline-flex min-h-11 items-center rounded-md bg-primary px-5 font-medium text-primary-foreground hover:opacity-90">{representation.language === "zh-CN" ? (james || grace || companion ? "开始阅读" : work.canonicalId === "work-luke-journey-v1" ? "开始阅读《路加福音》" : "开始阅读《麦子落地》") : "Begin reading"} →</Link> : null}
      {work.canonicalId === "work-luke-journey-v1" ? <div className="mt-7 space-y-4 text-base leading-8">
        <p>{representation.language === "zh-CN" ? "张崇助（Paul Zhang）牧师于2022年来到印第安纳波利斯，参与印城第一华人循理会牧养事工。本书源于早晨八点的圣经讲解与分享。" : "Rev. Paul Zhang has served in pastoral ministry at First Chinese Free Methodist Church in Indianapolis since 2022. This book grew out of the teaching and fellowship of eight o’clock morning devotions."}</p>
        <p>{representation.language === "zh-CN" ? "提供原中文版本和完整英文译本，采用作者提供的封面。" : "The original Chinese edition and complete English translation are available with the author’s supplied cover."}</p>
        <p className="flex flex-wrap gap-5"><a className="underline" href="/ebooks/luke-journey.pdf" download>{representation.language === "zh-CN" ? "中文 PDF" : "Chinese PDF"}</a><a className="underline" href="/ebooks/luke-journey-en.pdf" download>{representation.language === "zh-CN" ? "英文 PDF" : "English PDF"}</a><a className="underline" href="/ebooks/luke-journey.epub" download>{representation.language === "zh-CN" ? "中文 EPUB" : "Chinese EPUB"}</a></p>
        <p><Link className="underline" href={"/library/luke-journey" as Route}>{representation.language === "zh-CN" ? "书籍介绍与版本说明" : "Book and edition information (Chinese)"}</Link></p>
      </div> : null}
      {james ? <div className="mt-3"><FaithThatWorksDownloads locale={representation.language} /></div> : null}
      {grace ? <div className="mt-3"><FindingGraceDownloads locale={representation.language} /></div> : null}
      {companion ? <a download href={`/ebooks/${representation.slug}.pdf`} className="mt-4 inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">{representation.language === "zh-CN" ? "下载中英双语 PDF" : "Download bilingual PDF"}</a> : null}
      <AlternateWork work={work} representation={representation} repository={repository} />
    </ReadingContainer></Container></Section>
    <Section><Container><ReadingContainer className="px-0">
      <h2 className="font-serif text-3xl">{representation.language === "zh-CN" ? "目录" : "Contents"}</h2>
      {grace ? <div className="mt-7 space-y-9">{findingGraceParts.map(part => <section key={part.from} aria-label={part[representation.language]}>
        <h3 className="font-serif text-2xl">{part[representation.language]}</h3>
        <ol start={part.from} className="mt-4 list-decimal divide-y border-y pl-7">{units.filter(unit => unit.order >= part.from && unit.order <= part.to).map(unit => <li key={unit.id} className="py-4 pl-1">
          <Link className="font-serif text-xl hover:underline" href={unitPath(representation.slug, unit.slug, representation.language) as Route}>{unit.title}</Link>
        </li>)}</ol>
      </section>)}</div> : <ol className="mt-7 divide-y border-y">{units.map((unit) => <li key={unit.id} className="py-5"><Link className="font-serif text-xl hover:underline" href={unitPath(representation.slug, unit.slug, representation.language) as Route}>{unit.chapterNumber ? `${representation.language === "zh-CN" ? "第" : "Chapter "}${unit.chapterNumber}${representation.language === "zh-CN" ? "章　" : ": "}` : ""}{unit.title}</Link></li>)}</ol>}
      {grace ? <figure className="mt-12"><figcaption className="mb-4 font-serif text-2xl">{findingGraceCopy[representation.language].back}</figcaption><FindingGraceCover locale={representation.language} back className="h-auto w-full max-w-sm rounded-sm shadow-sm" /></figure> : null}
    </ReadingContainer></Container></Section>
  </>;
}

export function ContentUnitPage({work, workRepresentation, unit, repository}: {work: ContentWork; workRepresentation: PublicWorkRepresentation; unit: ContentUnit; repository: ContentWorkRepository}) {
  const james = work.canonicalId === faithThatWorksId;
  const grace = work.canonicalId === findingGraceId;
  const allUnits = repository.getOrderedUnits(work.canonicalId, unit.language);
  const ordered = james && unit.slug.startsWith("lesson-") ? allUnits.filter((entry) => entry.slug.startsWith("lesson-")) : allUnits;
  const index = ordered.findIndex((candidate) => candidate.canonicalId === unit.canonicalId);
  const previous = index > 0 ? ordered[index - 1] : undefined;
  const next = index >= 0 ? ordered[index + 1] : undefined;
  const alternate = repository.resolvePublicUnitTranslation(unit.canonicalId, unit.language === "zh-CN" ? "en-US" : "zh-CN", unit);
  return <>
    <Section className="border-b bg-muted/40"><Container><ReadingContainer className="px-0">
      <nav aria-label={unit.language === "zh-CN" ? "面包屑" : "Breadcrumbs"} className="mb-8 text-sm text-muted-foreground"><Link href={workPath(workRepresentation.slug, unit.language) as Route}>{workRepresentation.title}</Link></nav>
      {!james ? <p className="text-sm font-semibold text-primary">{grace ? (unit.language === "zh-CN" ? `第${unit.order}篇` : `Essay ${unit.order}`) : unit.chapterNumber ? `${unit.language === "zh-CN" ? "第" : "Chapter "}${unit.chapterNumber}${unit.language === "zh-CN" ? "章" : ""}` : unit.unitType}</p> : null}
      <h1 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">{unit.title}</h1>
      {!alternate.available ? <p data-translation-unavailable className="mt-5 text-sm text-muted-foreground">{unit.language === "zh-CN" ? "英文版本尚未发布。" : "A Chinese edition is not currently available."}</p> : <Link className="mt-5 inline-flex font-medium underline underline-offset-4" href={unitPath(alternate.workRepresentation.slug, alternate.unit.slug, alternate.unit.language) as Route}>{alternate.unit.language === "zh-CN" ? "阅读中文" : "Read in English"}</Link>}
    </ReadingContainer></Container></Section>
    <Section><Container><ReadingContainer className="px-0"><article className="prose-content min-w-0 break-words">{james ? <FaithThatWorksBody source={unit.body} locale={unit.language} /> : <MDXRemote source={work.canonicalId === "work-luke-journey-v1" ? unit.body.replace(/^# [^\n]+\n+/, "") : unit.body} />}</article></ReadingContainer></Container></Section>
    <Section className="border-t bg-muted/40"><Container><ReadingContainer className="flex flex-col gap-4 px-0 sm:flex-row sm:justify-between">
      {previous ? <Link href={unitPath(workRepresentation.slug, previous.slug, unit.language) as Route}>← {previous.title}</Link> : <span />}
      {next ? <Link href={unitPath(workRepresentation.slug, next.slug, unit.language) as Route}>{next.title} →</Link> : <Link href={workPath(workRepresentation.slug, unit.language) as Route}>{unit.language === "zh-CN" ? "返回目录" : "Back to contents"}</Link>}
    </ReadingContainer></Container></Section>
  </>;
}
