import type { ContentLanguage } from "@/types/content";

const volumes = [
  { number: 1, zh: "十字架的道理与生命的道路", en: "The Message of the Cross and the Way of Life", pages: 161 },
  { number: 2, zh: "在恩典中站立与同行", en: "Standing and Walking Together in Grace", pages: 154 },
  { number: 3, zh: "在真理中得胜与更新", en: "Victory and Renewal in Truth", pages: 168 },
] as const;

export function SermonCollectionEbooks({ locale }: { locale: ContentLanguage }) {
  const chinese = locale === "zh-CN";
  const title = chinese ? "张崇助牧师讲道集" : "Rev. Paul Zhang Sermon Collection";
  return (
    <section id="paul-zhang-sermon-collection" aria-labelledby="sermon-collection-title" className="mb-10 scroll-mt-24 rounded-lg border bg-surface p-5 sm:p-7">
      <h3 id="sermon-collection-title" className="font-serif text-2xl leading-snug sm:text-3xl">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {chinese ? "第一至第三卷，保留原讲章，另附经文背景、释经与生活应用。简体中文，可免费阅读及下载。" : "Volumes 1–3 preserve the original sermons and include separately marked notes on biblical context, interpretation, and application. Free PDFs in Simplified Chinese."}
      </p>
      <ul className="mt-6 grid gap-5 md:grid-cols-3">
        {volumes.map((volume) => {
          const name = chinese ? volume.zh : volume.en;
          const label = chinese ? `第${"一二三"[volume.number - 1]}卷` : `Volume ${volume.number}`;
          const stem = `paul-zhang-sermon-collection-vol-${volume.number}`;
          const pdf = `/ebooks/${stem}.pdf`;
          return (
            <li key={volume.number} className="flex min-w-0 flex-col items-start rounded-lg border p-4">
              {/* Static public cover. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/ebooks/${stem}.webp`} alt={chinese ? `${label}《${name}》封面` : `Cover of ${label}: ${name}`} width={240} height={339} loading="lazy" className="mx-auto mb-4 h-48 w-auto max-w-full rounded-sm object-contain shadow-sm" />
              <p className="text-sm font-semibold text-primary">{label}</p>
              <h4 className="mt-1 flex-1 font-serif text-xl leading-snug">{name}</h4>
              <p className="mt-2 text-sm text-muted-foreground">{chinese ? `${volume.pages} 页 · PDF` : `${volume.pages} pages · Chinese PDF`}</p>
              <div className="mt-3 flex flex-wrap gap-x-4">
                <a href={pdf} download aria-label={chinese ? `免费下载${label} PDF` : `Download ${label} PDF`} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{chinese ? "免费下载 PDF" : "Download PDF"}</a>
                <a href={pdf} aria-label={chinese ? `在线打开${label} PDF` : `Open ${label} PDF online`} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">{chinese ? "在线打开" : "Read online"}</a>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
