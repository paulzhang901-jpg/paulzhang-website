import Link from "next/link";
import type { Route } from "next";
import { workPath } from "@/lib/content/works/routing";
import type { ContentLanguage } from "@/types/content";

const books = [
  {slug: "being-shaped-by-god", zh: "被上帝塑造的生命", zhSub: "从蒙恩得救到一生跟随", en: "Being Shaped by God", enSub: "A Lifelong Journey of Grace, Holiness, and Discipleship", pages: 214},
  {slug: "the-shaping-of-a-life", zh: "生命的雕琢", zhSub: "从信仰知识到基督生命的流露", en: "The Shaping of a Life", enSub: "From Knowing the Faith to Living Like Christ", pages: 205},
] as const;

export function CompanionBooks({locale}: {locale: ContentLanguage}) {
  const zh = locale === "zh-CN";
  return (
    <section id="life-formation-companion-books" aria-labelledby="life-formation-companion-title" className="mb-10 scroll-mt-24 rounded-lg border bg-surface p-5 sm:p-7">
      <h3 id="life-formation-companion-title" className="font-serif text-2xl leading-snug sm:text-3xl">{zh ? "生命塑造姊妹书" : "Companion Books on Spiritual Formation"}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{zh ? "张崇助著。两本姊妹书同写于一段彼此陪伴的岁月，每本十章，中英双语，可免费阅读和下载。" : "Two companion books by Paul Zhang, written during the same season of fellowship. Ten chapters in each book, in Chinese and English."}</p>
      <ul className="mt-6 grid gap-5 md:grid-cols-2">
        {books.map((book) => {
          const title = zh ? book.zh : book.en;
          const pdf = `/ebooks/${book.slug}.pdf`;
          return (
            <li key={book.slug} className="flex min-w-0 flex-col items-start rounded-lg border p-4">
              {/* Static cover for direct public PDF downloads. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/ebooks/${book.slug}.webp`} alt={zh ? `《${title}》封面` : `Cover of ${title}`} width={240} height={360} loading="lazy" className="mx-auto mb-4 h-52 w-auto max-w-full rounded-sm object-contain shadow-sm" />
              <h4 className="font-serif text-xl leading-snug">{title}</h4>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{zh ? book.zhSub : book.enSub}</p>
              <p className="mt-3 text-sm text-muted-foreground">{zh ? `中英双语 · ${book.pages} 页 · PDF` : `Chinese–English · ${book.pages} pages · PDF`}</p>
              <div className="mt-2 flex flex-wrap gap-x-4">
                <a href={pdf} download aria-label={zh ? `下载《${title}》PDF` : `Download ${title} PDF`} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{zh ? "免费下载 PDF" : "Download PDF"}</a>
                <Link href={workPath(book.slug, locale) as Route} aria-label={zh ? `逐章阅读《${title}》` : `Read ${title} by chapter`} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">{zh ? "逐章阅读" : "Read by chapter"}</Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
