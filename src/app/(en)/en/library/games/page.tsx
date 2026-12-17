import { LearningGames, gamesMetadata } from "@/components/content/learning-games";

export const metadata = gamesMetadata("en-US");

export default function Page() {
  return <LearningGames locale="en-US" />;
}
