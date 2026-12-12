import type {ContentLanguage} from "@/types/content";
import {workPath} from "@/lib/content/works/routing";

export const faithThatWorksId = "work-book-001-faith-that-works";
export const faithThatWorksPath = (locale: ContentLanguage) => workPath("faith-that-works", locale);
export const faithThatWorksAsset = (name: string) => `/ebooks/faith-that-works/${name}`;

export const faithThatWorksCopy = {
  "zh-CN": {
    title: "《活出来的信仰》",
    alternateTitle: "Faith That Works",
    author: "张崇助牧师",
    summary: "以雅各书为基础，通过十四课问题式归纳查经，引导读者从认识圣经走向实践真理，在试炼、言语、人际关系、财富、祷告和群体生活中活出真实的信仰。",
    recommendation: "一本从真实教会小组生活中形成的雅各书查经教材，以问题引导思考，以圣经解释问题，以信仰回应生活。",
    read: "在线阅读",
    library: "真理资源库",
  },
  "en-US": {
    title: "Faith That Works",
    alternateTitle: "《活出来的信仰》",
    author: "Chongzhu Paul Zhang",
    summary: "A fourteen-lesson, question-based study of James that connects Scripture with trials, speech, relationships, wealth, prayer, and life together.",
    recommendation: "A study of James shaped by the life of a church small group. Its questions lead readers to Scripture and invite them to respond in faith.",
    read: "Read online",
    library: "Truth Library",
  },
} as const;
