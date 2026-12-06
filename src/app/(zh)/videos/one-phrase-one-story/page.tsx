import { SeriesPage } from "@/components/content/one-phrase-one-story-series";
import { episodeMetadata } from "@/lib/content/one-phrase-one-story";

export const metadata = episodeMetadata("zh-CN");

export default function Page() {
  return <SeriesPage locale="zh-CN" />;
}
