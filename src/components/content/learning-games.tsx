import Link from "next/link";
import type { Route } from "next";
import type { Locale } from "@/config/i18n";
import { Container } from "@/components/layout/container";
import { metadataForCollectionRoute } from "@/lib/seo/metadata";
import johnRelease from "../../../public/library/games/john/data/release.json";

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

function LiveGameLink({game, zh}: {game: "bible" | "ea" | "john"; zh: boolean}) {
  return <a href={`/library/games/live/${game}/`} className="ml-3 inline-flex min-h-12 items-center rounded-lg border px-5 font-medium text-primary hover:bg-muted">{zh ? "进入扫码抢答 →" : "Play live with a QR code →"}</a>;
}

export function BibleEnglishAdventureIntro({locale, compact = false}: {locale: Locale; compact?: boolean}) {
  const zh = locale === "zh-CN";
  const lastChapter = johnRelease.chapters.at(-1);
  const levels = johnRelease.levels.toLocaleString("en-US");
  const challenges = johnRelease.challenges.toLocaleString("en-US");
  const title = zh ? "圣经伴你学英语 · Bible English Adventure" : "Bible English Adventure — Learning Through the Gospel of John";
  const description = zh
    ? `从一个词、一组意思，到一句能够说出口的英语。跟着《约翰福音》第 1–${lastChapter} 章，在理解中学习，在练习中成长。`
    : `Move from a word to a thought group, then to a sentence you can say with confidence. Learn through understanding and practice with John chapters 1–${lastChapter}.`;
  return <section id="bible-english-adventure" aria-labelledby="bible-english-adventure-title" className="mt-8 rounded-2xl border bg-surface p-6 sm:p-8">
    <p className="text-sm font-semibold text-primary">{zh ? "圣经学习 · 英语提升 · 生命成长" : "Bible Study · English Learning · Spiritual Growth"}</p>
    <h2 id="bible-english-adventure-title" className="mt-3 font-serif text-2xl leading-snug sm:text-3xl">{title}</h2>
    <p className="mt-4 leading-7">{description}</p>
    <p className="mt-4 font-medium">{zh ? `第 1–${lastChapter} 章 · 共 ${levels} 关、${challenges} 项互动挑战` : `John 1–${lastChapter} · ${levels} lessons and ${challenges} interactive challenges`}</p>
    {!compact ? <>
      <ul className="mt-5 list-disc space-y-2 pl-5 leading-7">
        <li>{zh ? "学习核心词汇、发音和日常例句。" : "Explore key vocabulary, pronunciation, and everyday examples."}</li>
        <li>{zh ? "排列意群、重建句子，理解英语的表达顺序。" : "Arrange thought groups and rebuild sentences to understand English word order."}</li>
        <li>{zh ? "结合语法、词组搭配与口语练习，学习实际表达。" : "Practice grammar, useful expressions, and everyday communication."}</li>
        <li>{zh ? "理解经文背景，思考生命应用；积分只记录学习进度。" : "Explore biblical context and reflect on practical application. Points record learning progress only."}</li>
      </ul>
      <p className="mt-5 text-sm leading-7 text-muted-foreground">{zh ? "由张崇助牧师编写的现有教材改编，保留中文引导与英语学习内容。界面适配手机、平板和电脑；个人学习进度保存在当前浏览器，不上传个人练习录音。" : "Adapted from Rev. Paul Zhang’s existing textbook, with Chinese guidance and English learning activities. The interface is designed for phones, tablets, and computers. Personal progress stays in the current browser, and practice recordings are not uploaded."}</p>
    </> : null}
    <p className="mt-5 text-sm leading-7 text-muted-foreground">{zh ? `公开版采用 WEB 美式经典版与传统和合本，${levels} 关可直接学习。${lastChapter===21?"":"后续章节陆续开放。"}无需安装或注册；新增教学适配仍待教师复核。` : `Play all ${levels} currently available lessons using the World English Bible Classic and Chinese Union Version. No installation or sign-in is needed. Adapted teaching content remains subject to teacher review.`}</p>
    {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Standalone static player needs a full document navigation. */}
    <a href="/library/games/john/" className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-primary px-5 font-medium text-primary-foreground hover:opacity-90">{zh ? "开始圣经英语闯关 →" : "Start Bible English Adventure →"}</a>
    <LiveGameLink game="john" zh={zh} />
  </section>;
}

export function gamesMetadata(locale: Locale) {
  const base = metadataForCollectionRoute("library", "games", locale);
  const zh = locale === "zh-CN";
  const title = zh ? "学习游戏" : "Learning Games";
  const description = zh ? "畅玩《美国公民之路》《圣经大冒险》和《云海税务探险》，边闯关边学英语。" : "Practice English with Road to U.S. Citizenship, Bible Voyage, and Tax Adventure in the Clouds.";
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
    <section id="us-citizenship" aria-labelledby="us-citizenship-title" className="mt-8 rounded-2xl border bg-surface p-6 sm:p-8">
      <p className="text-sm font-semibold text-primary">{zh ? "美国公民知识 · 实用英语" : "U.S. civics · Practical English"}</p>
      <h2 id="us-citizenship-title" className="mt-3 font-serif text-2xl leading-snug sm:text-3xl">{zh ? "美国公民之路 · 2025" : "Road to U.S. Citizenship · 2025"}</h2>
      <p className="mt-4 leading-7">{zh ? "用中英双语学 128 道公民知识题，听示范、跟读对比，再试试模拟口试。另有 30 天词汇练习、阶段奖章和独立学习结业证书。" : "Study 128 civics questions with Chinese and English support, listen and record yourself, and try a mock oral test. Includes a 30-day vocabulary program, badges and an independent completion certificate."}</p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- The static game opens as a standalone document. */}
      <a href="/library/games/us-citizenship/" className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-primary px-5 font-medium text-primary-foreground hover:opacity-90">{zh ? "免费开始游戏 →" : "Play for free →"}</a>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{zh ? "无需注册。录音、录像和学习进度只保留在当前浏览器。独立练习，非 USCIS 官方网站。" : "No sign-in required. Recordings and progress stay in this browser. This is independent practice, not a USCIS website."}</p>
    </section>
    <BibleEnglishAdventureIntro locale={locale} />
    <section id="bible-numbers" aria-labelledby="bible-numbers-title" className="mt-8 rounded-2xl border bg-surface p-6 sm:p-8">
      <p className="text-sm font-semibold text-primary">{zh ? "圣经知识 · 美式英语" : "Bible knowledge · American English"}</p>
      <h2 id="bible-numbers-title" className="mt-3 font-serif text-2xl leading-snug sm:text-3xl">{zh ? "圣经数字与真理知识大全" : "Bible Numbers & Truth Quiz"}</h2>
      <p className="mt-4 leading-7">{zh ? "200 组、1,000 道双语题。点选英文作答，卡住时可求助或查经。答完听美式女声，再跟读一遍。" : "Explore 200 sets and 1,000 bilingual questions. Choose an answer in English, ask for a clue or read Scripture, then listen and repeat with American English audio."}</p>
      <a href={zh ? "/library/games/bible-numbers/" : "/library/games/bible-numbers/?en"} className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-primary px-5 font-medium text-primary-foreground hover:opacity-90">{zh ? "开始个人练习 →" : "Start solo practice →"}</a>
      <a href={zh ? "/library/games/bible-numbers/live/" : "/library/games/bible-numbers/live/?en"} className="mt-5 ml-3 inline-flex min-h-12 items-center rounded-lg border px-5 font-medium text-primary hover:bg-muted">{zh ? "进入扫码抢答 →" : "Open the live quiz →"}</a>
    </section>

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
          <LiveGameLink game={game.slug === "ea" ? "ea" : "bible"} zh={zh} />
          <p className="mt-5 text-sm leading-6 text-muted-foreground">{copy.note}</p>
        </div>
      </article>;
    })}
    <p className="mt-6 max-w-3xl text-sm leading-7 text-muted-foreground">{zh ? "手机、平板和电脑都能直接玩，无需注册。请保持联网，点击播放按钮听英语。个人进度只保存在当前浏览器。税务游戏支持手动导出进度，圣经分队赛的积分仅本场有效。" : "Play on a phone, tablet or computer without signing in. Stay online for audio. Personal progress stays in this browser. The tax game supports manual exports. Bible Voyage team scores last for one session."}</p>
  </Container>;
}
