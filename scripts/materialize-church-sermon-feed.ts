import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { sundayWeeklyHistory } from "../src/data/sunday";
import { getContentRepository } from "../src/lib/content/repository";
import { buildChurchSermonFeed } from "../src/lib/sermons/church-feed";

const output = process.argv[2] ?? "out";
if (!existsSync(join(output, "community/sunday.html"))) {
  throw new Error("Build the public Sunday page before materializing the sermon feed.");
}
const feed = buildChurchSermonFeed(sundayWeeklyHistory, await getContentRepository());
if (!feed.sermons.length) throw new Error("No published Sunday sermons are available for the App.");
const destination = join(output, "community/sunday/sermons.json");
mkdirSync(dirname(destination), {recursive:true});
writeFileSync(destination, JSON.stringify(feed) + "\n", "utf8");
console.log(`Church sermon feed: ${feed.sermons.length} entries, latest ${feed.sermons[0].date}.`);
