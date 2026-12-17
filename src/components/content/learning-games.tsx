import Link from "next/link";
import type { Route } from "next";
import type { Locale } from "@/config/i18n";
import { Container } from "@/components/layout/container";
import { metadataForCollectionRoute } from "@/lib/seo/metadata";

const games = [{
  slug: "ea",
  image: "/library/games/cover.svg",
  zh: {
    title: "云海税务探险",
    label: "实用英语 · 美国税务",
    description: "听到 tax return，你会选“退税款”还是“纳税申报表”？跟着小狐狸飞越四片群岛，每站听辨 5 个词、拼出 1 个句子，再解开 3 道税务题。",
    detail: "32 周 · 192 关 · 中文引导，英语朗读",
    note: "采用 2025 纳税年度的教学案例，供学习使用。非官方试题，实际申报请核对适用年度的规定。",
  },
  en: {
    title: "Tax Adventure in the Clouds",
    label: "Practical English · US taxes",
    description: "Is a tax return the same as a refund? Fly with a fox pilot to learn the difference. At each stop, listen for five terms, rebuild a sentence and solve three tax questions.",
    detail: "32 weeks · 192 stops · Chinese instructions with spoken English",
    note: "Unofficial exercises for tax year 2025. Check the rules for the applicable year before filing.",
  },
}, {
  slug: "bible",
  image: "/library/games/bible-cover.svg",
  zh: {
    title: "圣经大冒险",
    label: "圣经英语 · 家庭与青少年",
    description: "马太福音有没有说来了几位博士？从圣诞故事启航，听英文、拼问句，再翻开圣经找答案。也可以选感恩节或夏令营主题，邀请朋友分队抢答。",
    detail: "圣经 66 卷 · 100 题 · 英语朗读与中文解析",
    note: "家庭模式可随时复习。团体活动由主持人用一台电脑投影，支持 2–6 队抢答、计分和打印奖状。",
  },
  en: {
    title: "Bible Voyage",
    label: "Bible English · Families and youth",
    description: "Does Matthew say how many wise men came? Listen in English, rebuild the question and check the passage together. Choose a Christmas, Thanksgiving or summer camp round for your group.",
    detail: "66 books · 100 questions · English audio and Chinese explanations",
    note: "Practice at home or host a quiz for 2–6 teams on one shared screen. Keep score and print a certificate.",
  },
}];

export function gamesMetadata(locale: Locale) {
  const base = metadataForCollectionRoute("library", "games", locale);
  const zh = locale === "zh-CN";
  const title = zh ? "学习游戏" : "Learning Games";
  const description = zh ? "在圣经大冒险和云海税务探险中练听力、拼问句，也可以分队挑战圣经知识。" : "Practice English with Bible Voyage and Tax Adventure in the Clouds.";
  return {...base, title, description, openGraph: {title, description, locale}};
}

export function GamesLink({locale}: {locale: Locale}) {
  const zh = locale === "zh-CN";
  return <Link href={(zh ? "/library/games" : "/en/library/games") as Route}
    className="mt-5 flex min-h-12 w-fit items-center gap-3 rounded-lg border bg-surface px-4 py-3 font-medium text-primary hover:underline">
    <span aria-hidden="true">🧭</span> {zh ? "学习游戏 · 边闯关，边练英语" : "Learning Games · Practice English"} <span aria-hidden="true">→</span>
  </Link>;
}

export function LearningGames({locale}: {locale: Locale}) {
  const zh = locale === "zh-CN";
  return <Container className="py-10 sm:py-16">
    <Link href={(zh ? "/library" : "/en/library") as Route} className="text-sm text-primary underline">{zh ? "← 返回真理资料库" : "← Back to the Library"}</Link>
    <h1 className="mt-6 font-serif text-4xl sm:text-5xl">{zh ? "学习游戏" : "Learning Games"}</h1>
    <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">{zh ? "选一款游戏，听一句，跟读一句。答错的内容会存入错题本，随时可以再练。" : "Choose a game, listen and repeat. Missed questions are saved on this device for another try."}</p>
    {games.map(game => {
      const copy = zh ? game.zh : game.en;
      return <article key={game.slug} className="mt-8 grid overflow-hidden rounded-2xl border bg-surface lg:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={game.image} alt="" width="1000" height="394" className={`h-full w-full bg-muted object-cover ${game.slug === "bible" ? "object-right" : "object-left"}`} />
        <div className="p-6 sm:p-9">
          <p className="text-sm font-semibold text-primary">{copy.label}</p>
          <h2 className="mt-3 font-serif text-3xl">{copy.title}</h2>
          <p className="mt-4 leading-7">{copy.description}</p>
          <p className="my-5 text-sm font-medium">{copy.detail}</p>
          <a href={`/library/games/${game.slug}${zh ? "" : "?en"}`} className="inline-flex min-h-12 items-center rounded-lg bg-primary px-6 font-medium text-primary-foreground hover:opacity-90">{zh ? "开始游戏 →" : "Play now →"}</a>
          <p className="mt-5 text-sm leading-6 text-muted-foreground">{copy.note}</p>
        </div>
      </article>;
    })}
    <p className="mt-6 max-w-3xl text-sm leading-7 text-muted-foreground">{zh ? "手机、平板和电脑都能直接玩，无需注册。请保持联网，点击播放按钮听英语。个人进度只保存在当前浏览器。税务游戏支持手动导出进度，圣经分队赛的积分仅本场有效。" : "Play on a phone, tablet or computer without signing in. Stay online for audio. Personal progress stays in this browser. The tax game supports manual exports. Bible Voyage team scores last for one session."}</p>
  </Container>;
}
