import type { ContentLanguage } from "@/types/content";

export const bibleNumbersPdf = "/ebooks/bible-numbers-and-truth-bilingual.pdf";

export function BibleNumbersBookCard({locale}: {locale: ContentLanguage}) {
  const zh = locale === "zh-CN";
  return <article id="bible-numbers-book" aria-labelledby="bible-numbers-book-title" className="flex flex-col overflow-hidden rounded-lg border bg-surface">
    <div className="flex justify-center bg-muted/50 px-5 py-6">
      {/* eslint-disable-next-line @next/next/no-img-element -- Public book-cover thumbnail from the same edition. */}
      <img src="/images/ebooks/bible-numbers-and-truth.webp" alt={zh ? "《圣经数字与真理知识大全》封面" : "Cover of The Complete Bible Guide to Biblical Numbers & Truths"} width={350} height={500} className="h-56 w-auto max-w-full object-contain shadow-sm" />
    </div>
    <div className="flex flex-1 flex-col p-6">
      <p className="text-sm font-semibold text-primary">{zh ? "中英双语 · 免费电子书" : "Chinese–English · Free e-book"}</p>
      <h3 id="bible-numbers-book-title" className="mt-3 font-serif text-2xl leading-snug">{zh ? "圣经数字与真理知识大全" : "The Complete Bible Guide to Biblical Numbers & Truths"}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{zh ? "张崇助 编著 · 421 页" : "Paul Zhang · 421 pages"}</p>
      <p className="mt-4 flex-1 leading-7 text-muted-foreground">{zh ? "从《创世记》到《启示录》，借着 200 组专题、1,000 道中英文问答回到经文。书中附参考答案和经文出处，可供个人读经、主日学和小组学习。" : "From Genesis to Revelation, explore Scripture through 200 studies and 1,000 bilingual questions with answers and Bible references. For personal study, Sunday school, and small groups."}</p>
      <a href={bibleNumbersPdf} download className="mt-6 inline-flex min-h-11 w-fit items-center rounded-md bg-primary px-5 py-2 font-medium text-primary-foreground hover:opacity-90">{zh ? "免费下载中英双语 PDF" : "Download the bilingual PDF"}</a>
    </div>
  </article>;
}
