import type { Metadata, Route } from "next";
import type { Locale } from "@/config/i18n";
import episode001 from "../../../config/one-phrase-one-story/001.json";
import episode002 from "../../../config/one-phrase-one-story/002.json";
import episode003 from "../../../config/one-phrase-one-story/003.json";
import partOne from "../../../config/one-phrase-one-story/part-1.json";

export const seriesPath = "/videos/one-phrase-one-story";
export const seriesTitle = "一句英语，一个故事";
export const englishSeriesTitle = "One Phrase, One Story";
export const seriesLocales = ["zh-CN", "en-US"] as const;
export const seriesPlaylists = {
  "zh-CN": "https://www.youtube.com/playlist?list=PLAffNVwI07cE",
  "en-US": "https://www.youtube.com/playlist?list=PLDQhBtcJAies",
} as const;

type Lesson = Partial<Record<"hook" | "meaning" | "background" | "context" |
  "example1" | "example2" | "reflection" | "life" | "quiz" | "practiceintro" | "practice1" | "practice2", string>>;

export type SeriesEpisode = {
  episode: string;
  title_zh: string;
  title_en: string;
  thumbnail?: string;
  youtube: Partial<Record<Locale, string>>;
  lessons: Record<Locale, Lesson>;
  legacy?: Pick<typeof episode001, "title_zh" | "thumbnail" | "playback_url" | "subtitles_url" | "introduction" | "meaning" | "background" | "examples">;
};

const existingReleases = new Map<string, typeof episode001 | typeof episode002 | typeof episode003>(
  [episode001, episode002, episode003].map(episode => [episode.episode, episode]),
);

export const seriesEpisodes: SeriesEpisode[] = partOne.map(episode => {
  const legacy = existingReleases.get(episode.episode);
  if (legacy) return {...legacy, ...episode, title_zh: legacy.title_zh, title_en: legacy.title_en, legacy};
  if (!episode.title_zh || !episode.title_en) throw new Error(`Missing course titles for ${episode.episode}`);
  return {...episode, title_zh: episode.title_zh, title_en: episode.title_en};
});

export function seriesRoute(locale: Locale, episode?: string): Route {
  return ((locale === "en-US" ? "/en" : "") + seriesPath + (episode ? "/" + episode : "")) as Route;
}

export function episodeMetadata(locale: Locale, number?: string): Metadata {
  const series = locale === "zh-CN" ? seriesTitle : englishSeriesTitle;
  const episode = seriesEpisodes.find(item => item.episode === number);
  const title = episode ? (locale === "zh-CN" ? episode.title_zh : episode.title_en) + " · " + series : series;
  return {title, alternates: {
    canonical: seriesRoute(locale, number),
    languages: {
      "zh-CN": seriesRoute("zh-CN", number),
      "en-US": seriesRoute("en-US", number),
    },
  }};
}

export function episodeParams() {
  return seriesEpisodes.map(({episode}) => ({episode}));
}
