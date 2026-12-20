import type { MetadataRoute } from "next";
import { localizedPath, routes } from "@/lib/i18n/routing";
import { siteUrl } from "@/lib/seo/metadata";
import { journeyIds, journeyPath } from "@/config/product";
import { getContentWorkRepository } from "@/lib/content/works/repository";
import { unitPath, workPath } from "@/lib/content/works/routing";
import { fictionPath, getFictionWorks } from "@/lib/fiction/repository";
import { getContentRepository } from "@/lib/content/repository";
import { contentPath } from "@/lib/content/paths";
import { getPublishedVideos } from "@/lib/content/published-videos";

import { seriesEpisodes, seriesLocales, seriesRoute } from "@/lib/content/one-phrase-one-story";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const gameLanguages = {"zh-CN": new URL("/library/games", siteUrl).href, "en-US": new URL("/en/library/games", siteUrl).href};
  const gameEntries = [{url: new URL("/library/games/john/", siteUrl).href}, {url: new URL("/library/games/us-citizenship/", siteUrl).href}, ...Object.values(gameLanguages).map(url => ({url, alternates: {languages: gameLanguages}}))];
  const routeEntries = routes.flatMap((route) => (["zh-CN", "en-US"] as const).map((locale) => ({
    url: new URL(localizedPath(route.id, locale), siteUrl).toString(),
    alternates: {languages: {
      "zh-CN": new URL(localizedPath(route.id, "zh-CN"), siteUrl).toString(),
      "en-US": new URL(localizedPath(route.id, "en-US"), siteUrl).toString(),
    }},
  })));
  const journeyEntries = journeyIds.flatMap((journey) => (["zh-CN", "en-US"] as const).map((locale) => ({url: new URL(journeyPath(journey, locale), siteUrl).toString(), alternates: {languages: {"zh-CN": new URL(journeyPath(journey, "zh-CN"), siteUrl).toString(), "en-US": new URL(journeyPath(journey, "en-US"), siteUrl).toString()}}})));
  const repository = await getContentWorkRepository();
  const workEntries = (["zh-CN", "en-US"] as const).flatMap((locale) => repository.getPublishedWorks(locale).flatMap(({work, representation}) => [
    {url: new URL(workPath(representation.slug, locale), siteUrl).toString()},
    ...repository.getOrderedUnits(work.canonicalId, locale).map((unit) => ({url: new URL(unitPath(representation.slug, unit.slug, locale), siteUrl).toString()})),
  ]));
  const fictionEntries = (["zh-CN", "en-US"] as const).flatMap((locale) => getFictionWorks().map((work) => ({url: new URL(fictionPath(work.slug, locale), siteUrl).toString()})));
  const contentRepository = await getContentRepository();
  const contentEntries = contentRepository.getPublishedContent().map((item) => ({url: new URL(contentPath(item), siteUrl).toString()}));
  const videoEntries = (["zh-CN", "en-US"] as const).flatMap(locale => getPublishedVideos(contentRepository, locale).flatMap(video => video.detail ? [{url: new URL(video.detail, siteUrl).toString()}] : []));
  const seriesEntries = [undefined, ...seriesEpisodes.map(({episode}) => episode)]
    .flatMap(episode => seriesLocales.map(locale => ({url: new URL(seriesRoute(locale, episode), siteUrl).toString()})));
  return [...new Map([...gameEntries, ...seriesEntries, ...videoEntries, ...routeEntries, ...journeyEntries, ...workEntries, ...fictionEntries, ...contentEntries].map((entry) => [entry.url, entry])).values()];
}
