import { LearningGames, gamesMetadata } from "@/components/content/learning-games";

export const metadata = gamesMetadata("zh-CN");

export default function Page() {
  return <LearningGames locale="zh-CN" />;
}
