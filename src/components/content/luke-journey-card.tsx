import Link from "next/link";
import type { ContentLanguage } from "@/types/content";

export function LukeJourneyCard({locale}: {locale: ContentLanguage}) {
  const zh = locale === "zh-CN";
  return (
    <article id="luke-journey-download" className="flex h-full scroll-mt-24 flex-col overflow-hidden rounded-lg border bg-surface">
      <div className="flex justify-center bg-muted/50 p-6">
        {/* Thumbnail of the existing author-approved PDF cover. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ebooks/luke-journey.webp" alt={zh ? "《路加福音：跟随耶稣的生命旅程》封面" : "Cover of The Gospel of Luke: A Journey of Following Jesus"} width={1199} height={1312} loading="lazy" className="h-56 w-auto max-w-full object-contain shadow-sm" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm font-semibold text-primary">{zh ? "路加福音灵修全书" : "Complete Luke devotional · Chinese and English"}</p>
        <h3 className="mt-3 font-serif text-2xl leading-snug">{zh ? "路加福音：跟随耶稣的生命旅程" : "The Gospel of Luke: A Journey of Following Jesus"}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{zh ? "张崇助牧师 著 · 中文 189 页 · 英文 293 页" : "Rev. Paul Zhang · Chinese 189 pages · English 293 pages"}</p>
        <p className="mt-4 flex-1 leading-7 text-muted-foreground">{zh ? "源于早八点灵修，按路加福音全24章次序编排80个研读单元，适合个人灵修、小组查经与门徒训练。" : "Eighty devotional study units covering all 24 chapters of Luke, for personal devotion, Bible study groups, and discipleship."}</p>
        <div className="mt-5 flex flex-wrap gap-x-4">
          <a href="/ebooks/luke-journey.pdf" download className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:opacity-90">{zh ? "免费下载中文 PDF" : "Download complete Chinese PDF"}</a>
          <a href="/ebooks/luke-journey-en.pdf" download className="inline-flex min-h-11 items-center rounded-md border border-primary px-4 py-2 font-medium text-primary">{zh ? "免费下载英文 PDF" : "Download complete English PDF"}</a>
          <Link href={"/en/stories/luke-journey" as import("next").Route} className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">{zh ? "英语分章阅读" : "Read chapters in English"}</Link>
          <Link href="/stories/luke-journey" className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">{zh ? "分章在线阅读" : "Read chapters in Chinese"}</Link>
        </div>
      </div>
    </article>
  );
}
