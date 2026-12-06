import { SeriesPage } from "@/components/content/one-phrase-one-story-series";
import { episodeMetadata } from "@/lib/content/one-phrase-one-story";

export const metadata = episodeMetadata("en-US");

export default function Page() {
  return <SeriesPage locale="en-US" />;
}
