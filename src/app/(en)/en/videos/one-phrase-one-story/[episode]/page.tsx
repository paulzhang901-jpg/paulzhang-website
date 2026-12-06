import { SeriesEpisodePage } from "@/components/content/one-phrase-one-story-series";
import { episodeMetadata, episodeParams } from "@/lib/content/one-phrase-one-story";

type Props = {params: Promise<{episode: string}>};

export async function generateMetadata({params}: Props) {
  const {episode} = await params;
  return episodeMetadata("en-US", episode);
}

export function generateStaticParams() {
  return episodeParams();
}

export default async function Page({params}: Props) {
  const {episode} = await params;
  return <SeriesEpisodePage locale="en-US" episode={episode} />;
}
