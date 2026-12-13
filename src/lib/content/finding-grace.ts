import type {ContentLanguage} from "@/types/content";
import {workPath} from "@/lib/content/works/routing";

export const findingGraceSlug = "finding-grace-in-everyday-life";
export const findingGraceId = "work-finding-grace-in-everyday-life";
export const findingGracePath = (locale: ContentLanguage) => workPath(findingGraceSlug, locale);
export const findingGraceAsset = (name: string) => `/ebooks/${findingGraceSlug}/${name}`;
export const findingGraceParts = [
  {from: 1, to: 13, "zh-CN": "一碗家乡", "en-US": "A Bowl of Home"},
  {from: 14, to: 20, "zh-CN": "家里有人等你", "en-US": "Someone’s Waiting at Home"},
  {from: 21, to: 31, "zh-CN": "在异乡重新做学生", "en-US": "Back in the Classroom, Far from Home"},
  {from: 32, to: 40, "zh-CN": "安慰有时不用说话", "en-US": "Comfort Doesn’t Always Need Words"},
  {from: 41, to: 53, "zh-CN": "把日子过得诚实", "en-US": "Living Honestly"},
] as const;

export const findingGraceCopy = {
  "zh-CN": {title: "在日常里看见恩典", otherTitle: "Finding Grace in Everyday Life", author: "张崇助", subtitle: "生活、信仰与牧养随笔", summary: "从后院的一碗丝瓜粉干，到异乡的课堂和牧养路上的相伴。五辑五十三篇随笔，写平凡生活里的信仰、感恩与爱。", read: "在线阅读", back: "封底", library: "真理资源库"},
  "en-US": {title: "Finding Grace in Everyday Life", otherTitle: "在日常里看见恩典", author: "Chongzhu “Paul” Zhang", subtitle: "Essays on Life, Faith, and Pastoral Ministry", summary: "From a bowl of rice noodles and backyard gourd to a classroom in a new country, these fifty-three essays trace faith, gratitude, and care in the course of ordinary life.", read: "Read online", back: "Back cover", library: "Truth Library"},
} as const;
