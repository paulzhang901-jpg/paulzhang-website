import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Section, SectionHeading } from "@/components/layout/section";
import { SeriesVideoPlayer } from "./approved-youtube-player";
import { englishSeriesTitle, seriesEpisodes, seriesLocales, seriesPlaylists, seriesRoute, seriesTitle } from "@/lib/content/one-phrase-one-story";
import { localizedPath } from "@/lib/i18n/routing";
import type { Locale } from "@/config/i18n";

const partZh = "第一部分：人性与选择";
const partEn = "Part I: Human Nature and Choice";

export function SeriesPage({locale}: {locale: Locale}) {
  const zh = locale === "zh-CN";
  return <Section><Container>
    <Link href={localizedPath("videos", locale)} className="text-primary underline">
      {zh ? "返回视频讲堂" : "Back to Videos"}
    </Link>
    <SectionHeading title={zh ? seriesTitle : englishSeriesTitle}>
      <p lang={zh ? "en" : "zh"}>{zh ? englishSeriesTitle : seriesTitle}</p>
      <p>{zh ? "通过英语习语，探索经典故事、历史文化与人生智慧。"
        : "Explore language, history, culture, and life lessons through memorable stories."}</p>
    </SectionHeading>
    <h2 className="mb-4 text-xl font-semibold">{zh ? partZh : partEn}
      <span className="block text-base font-normal" lang={zh ? "en" : "zh"}>{zh ? partEn : partZh}</span>
    </h2>
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {seriesEpisodes.map(episode => <li key={episode.episode}>
        <Link href={seriesRoute(locale, episode.episode)} className="block h-full overflow-hidden rounded-xl border">
          {episode.thumbnail ? <Image src={episode.thumbnail} alt="" width={960} height={540} className="h-auto w-full" /> : null}
          <div className="space-y-1 p-4">
            <p className="text-sm text-muted-foreground">{zh ? `第 ${episode.episode} 集` : `Episode ${episode.episode}`}</p>
            <h3 className="font-semibold text-primary">{zh ? episode.title_zh : episode.title_en}</h3>
            <p lang={zh ? "en" : "zh"}>{zh ? episode.title_en : episode.title_zh}</p>
          </div>
        </Link>
      </li>)}
    </ul>
  </Container></Section>;
}

export function SeriesEpisodePage({locale, episode: number}: {locale: Locale; episode: string}) {
  const index = seriesEpisodes.findIndex(item => item.episode === number);
  const episode = seriesEpisodes[index];
  if (!episode) notFound();
  const zh = locale === "zh-CN";
  const primary = episode.lessons[locale];
  const legacy = episode.legacy;
  const intro = (zh ? legacy?.introduction : undefined) ?? primary.hook;
  const zhMeaning = legacy?.meaning ?? episode.lessons["zh-CN"].meaning;
  const enMeaning = episode.lessons["en-US"].meaning;
  const background = (zh ? legacy?.background : undefined) ?? primary.background;
  const examples = legacy?.examples
    ?? [primary.example1, primary.example2].filter((example): example is string => Boolean(example))
      .map(en => ({en, zh: undefined}));
  const practice = [primary.quiz, primary.practiceintro, primary.practice1, primary.practice2]
    .filter((item): item is string => Boolean(item));
  const previous = seriesEpisodes[index - 1];
  const next = seriesEpisodes[index + 1];
  return <Section><Container>
    <Link href={seriesRoute(locale)} className="text-primary underline">{zh ? "返回系列" : "Back to the series"}</Link>
    <SectionHeading eyebrow={zh ? `第 ${number} 集 · 人性与选择` : `Episode ${number} · Human Nature and Choice`}
      title={zh ? episode.title_zh : episode.title_en}>
      <p lang={zh ? "en" : "zh"}>{zh ? episode.title_en : episode.title_zh}</p>
      {intro ? <p>{intro}</p> : null}
    </SectionHeading>
    <div className="max-w-4xl">
      <SeriesVideoPlayer locale={locale} titles={{"zh-CN": episode.title_zh, "en-US": episode.title_en}} videos={episode.youtube} />
      <ul className="mt-3 flex flex-wrap gap-x-4">
        {seriesLocales.map(language => <li key={language}>
          {episode.youtube[language] ? <a className="mr-3 inline-flex min-h-11 items-center text-primary underline"
            href={`https://www.youtube.com/watch?v=${episode.youtube[language]}`} lang={language}>
            {language === "zh-CN" ? "YouTube 中文版" : "English video on YouTube"}
          </a> : null}
          <a className="inline-flex min-h-11 items-center text-primary underline" lang={language} href={seriesPlaylists[language]}>
            {language === "zh-CN" ? "中文播放列表" : "English playlist"}
          </a>
        </li>)}
      </ul>
      {legacy && zh ? <details className="mt-4">
        <summary className="cursor-pointer text-primary underline">原有播放和字幕</summary>
        <video controls playsInline preload="none" poster={legacy.thumbnail} aria-label={legacy.title_zh}
          className="mt-4 aspect-video w-full rounded-xl bg-black" src={legacy.playback_url} />
        <p className="mt-2 text-sm text-muted-foreground">原有影片保留内嵌字幕，也可下载中英文字幕文件。</p>
        <a href={legacy.subtitles_url} download className="inline-flex min-h-11 items-center text-primary underline">下载中英文字幕</a>
      </details> : null}
      <p className="mt-3 text-sm text-muted-foreground">{zh ? "故事与教学旁白使用 Paul Zhang 授权的 AI 声音。欢迎词为真人同期原声。"
        : "Story and teaching narration use Paul Zhang’s authorized AI voice. The welcome is the original live audio."}</p>
    </div>
    <div className="mt-8 max-w-prose space-y-4">
      <h2 className="text-xl font-semibold">{zh ? "英语表达" : "English expression"}</h2>
      <p lang="en"><strong>{episode.title_en}</strong></p>
      {zhMeaning ? <p lang="zh">{zhMeaning}</p> : null}
      {enMeaning ? <p lang="en">{enMeaning}</p> : null}
      {background || primary.context ? <>
        <h2 className="text-xl font-semibold">{zh ? "故事与文化背景" : "Story and cultural background"}</h2>
        {background ? <p>{background}</p> : null}
        {primary.context ? <p>{primary.context}</p> : null}
      </> : null}
      {examples.length ? <>
        <h2 className="text-xl font-semibold">{zh ? "现代英语例句" : "Modern examples"}</h2>
        <ol className="list-decimal space-y-2 pl-6">
          {examples.map(example => <li key={example.en}>
            <p lang="en">{example.en}</p>
            {example.zh ? <p lang="zh">{example.zh}</p> : null}
          </li>)}
        </ol>
      </> : null}
      {primary.life || primary.reflection ? <>
        <h2 className="text-xl font-semibold">{zh ? "人生智慧" : "Life lesson"}</h2>
        <p>{primary.life ?? primary.reflection}</p>
      </> : null}
      {practice.length ? <>
        <h2 className="text-xl font-semibold">{zh ? "英语练习" : "English practice"}</h2>
        {practice.map(item => <p key={item}>{item}</p>)}
      </> : null}
    </div>
    <nav aria-label={zh ? "分集导航" : "Episode navigation"} className="mt-8 flex flex-wrap gap-4">
      {previous ? <Link className="inline-flex min-h-11 items-center text-primary underline" href={seriesRoute(locale, previous.episode)}>
        {zh ? `上一集 ${previous.episode}` : `Previous ${previous.episode}`}
      </Link> : null}
      {next ? <Link className="inline-flex min-h-11 items-center text-primary underline" href={seriesRoute(locale, next.episode)}>
        {zh ? `下一集 ${next.episode}` : `Next ${next.episode}`}
      </Link> : null}
    </nav>
  </Container></Section>;
}
