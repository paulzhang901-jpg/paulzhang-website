import type { ContentLanguage } from "@/types/content";

export function EnglishSpeakingHandbookCard({locale}: {locale: ContentLanguage}) {
  const zh = locale === "zh-CN";
  return <article id="speak-english-with-confidence" aria-labelledby="speak-english-with-confidence-title" className="flex h-full scroll-mt-24 flex-col overflow-hidden rounded-lg border bg-surface">
    <div className="flex justify-center bg-muted/50 p-6">
      {/* eslint-disable-next-line @next/next/no-img-element -- Cover from the matching public PDF. */}
      <img src="/images/ebooks/speak-english-with-confidence.webp" alt={zh ? "《开口说英语》封面" : "Cover of Speak English with Confidence"} width={360} height={466} loading="lazy" className="h-56 w-auto max-w-full object-contain shadow-sm" />
    </div>
    <div className="flex flex-1 flex-col p-6">
      <p className="text-sm font-semibold text-primary">{zh ? "实用英语 · 中英双语公开学习版" : "Practical English · Bilingual study edition"}</p>
      <h3 id="speak-english-with-confidence-title" className="mt-3 font-serif text-2xl leading-snug">{zh ? "开口说英语" : "Speak English with Confidence"}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{zh ? "资料收集：张崇助 · 108 页" : "Study materials collected by Paul Zhang · 108 pages"}</p>
      <p className="mt-4 flex-1 leading-7 text-muted-foreground">{zh ? "实用美式英语口语与表达训练手册：常见短句、词汇、习语、语音、语法，101个重点生词和12个实战单元。适合成人自学或小组练习。" : "A practical American English handbook with everyday expressions, vocabulary, idioms, pronunciation, grammar, 101 key words and 12 speaking practice units for independent or group study."}</p>
      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
        <a href="/ebooks/speak-english-with-confidence.html" className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:opacity-90">{zh ? "分章在线阅读" : "Read online by chapter"}</a>
        <a href="/ebooks/speak-english-with-confidence.pdf" download className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">{zh ? "免费下载中英双语 PDF" : "Download free bilingual PDF"}</a>
      </div>
    </div>
  </article>;
}
