import type {SundayWeeklyData} from "../../data/sunday";
import type {ContentRepository} from "../content/repository";

const website = "https://paulzhang.org";
const libraryPath = /^\/library\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const maxSermons = 100;

type FeedRepository = Pick<ContentRepository, "getContentBySlug" | "resolvePublicTranslation">;

function validDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const value = new Date(date);
  return Number.isFinite(value.getTime()) && value.toISOString().slice(0, 10) === date;
}

function publicYouTubeLink(value?: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    const id = url.origin === "https://youtu.be" ? url.pathname.slice(1)
      : (url.origin === "https://www.youtube.com" || url.origin === "https://youtube.com")
        && url.pathname === "/watch" ? url.searchParams.get("v") : null;
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube.com/watch?v=${id}` : null;
  } catch {
    return null;
  }
}

export function buildChurchSermonFeed(
  weeks: readonly SundayWeeklyData[],
  repository: FeedRepository,
  asOf = new Date(),
) {
  const dateParts = new Intl.DateTimeFormat("en-US", {
    year:"numeric", month:"2-digit", day:"2-digit", timeZone:"America/Indiana/Indianapolis",
  }).formatToParts(asOf);
  const part = (type: string) => dateParts.find((p) => p.type === type)?.value;
  const localDate = `${part("year")}-${part("month")}-${part("day")}`;
  const active = (publishedAt?: Date) => publishedAt && Number.isFinite(publishedAt.getTime()) && publishedAt <= asOf;
  const seen = new Set<string>();
  const sermons = [...weeks].sort((a,b) => b.date.localeCompare(a.date)).flatMap((week) => {
    if (!validDate(week.date) || week.date > localDate) return [];
    const match = week.sermonUrl?.match(libraryPath);
    if (!match) return [];
    const chinese = repository.getContentBySlug("library", match[1], "zh-CN");
    if (!chinese || chinese.contentType !== "sermon" || !active(chinese.publishedAt) || seen.has(chinese.canonicalId)) return [];
    const english = repository.resolvePublicTranslation(chinese.canonicalId, "en-US", chinese);
    const en = english.available ? english.item : null;
    const urlEn = en && en.domain === "library" && en.contentType === "sermon" && slugPattern.test(en.slug) && active(en.publishedAt)
      ? `${website}/en/library/${en.slug}` : null;
    seen.add(chinese.canonicalId);
    return [{
      id: chinese.canonicalId,
      date: week.date,
      titleZh: week.sermonTitleZh,
      titleEn: week.sermonTitleEn,
      speakerZh: week.speakerZh,
      speakerEn: week.speakerEn,
      scriptureZh: week.scriptureZh,
      scriptureEn: week.scriptureEn,
      outlineZh: week.sermonPoints.map((point) => point.zh),
      outlineEn: week.sermonPoints.map((point) => point.en),
      urlZh: website + match[0],
      urlEn,
      youtubeUrl: publicYouTubeLink(week.youtubeUrl),
    }];
  }).slice(0,maxSermons);
  return {version:1 as const, sermons};
}
