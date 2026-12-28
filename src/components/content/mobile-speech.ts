/** Pure speech helpers; no browser globals at import time (SSR-safe). */
export type SpeechPlaybackState = "idle" | "loading" | "playing" | "paused" | "completed" | "error";
export type SpeechPlaybackEvent = "request" | "start" | "pause" | "resume" | "complete" | "fail" | "reset";

export function nextSpeechState(state: SpeechPlaybackState, event: SpeechPlaybackEvent): SpeechPlaybackState {
  switch (event) {
    case "request": return "loading";
    case "start": return state === "loading" ? "playing" : state;
    case "pause": return state === "playing" ? "paused" : state;
    case "resume": return state === "paused" ? "playing" : state;
    case "complete": return "completed";
    case "fail": return "error";
    case "reset": return "idle";
  }
}

export function compatibleVoice<T extends Pick<SpeechSynthesisVoice, "lang">>(
  voice: T | null, locale: string,
): T | null {
  if (!voice) return null;
  const language = locale.split("-")[0].toLowerCase();
  return voice.lang.toLowerCase().split(/[-_]/)[0] === language ? voice : null;
}

export type ChineseVoice = Pick<SpeechSynthesisVoice, "name" | "lang" | "voiceURI" | "localService" | "default">;
export const CHINESE_VOICE_STORAGE_KEY = "readAloudChineseVoiceURI";

// Gender and quality are not exposed by Web Speech; use known voice names and
// explicit labels, and retain language-compatible fallback/choice on each device.
const chineseMale = /\b(yunxi|yunyang|yunjian|yunze|yunhao|yunfeng|yunye|yunxia|yunting|yunfan|li-mu|eddy|reed|rocko|male)\b|云[希扬健泽皓枫野夏廷帆]|男声|男聲/i;
const chineseQuality = /\b(natural|neural|premium|enhanced)\b|高品质|高品質|增强|增強|神经网络|神經網絡/i;
const chineseEffects = /\b(grandpa|grandma|novelty|robot|whisper)\b|机器人|機器人/i;

export function rankChineseVoices<T extends ChineseVoice>(voices: readonly T[], locale = "zh-CN"): T[] {
  const normalize = (lang: string) => lang.toLowerCase().replaceAll("_", "-");
  const score = (v: T) => {
    const lang = normalize(v.lang), name = v.name + " " + v.voiceURI;
    // Prefer Mandarin to Cantonese; a known Mandarin male is the primary default.
    const mandarin = /^(zh-cn|zh-tw|zh-sg|zh-hans|zh-hant|cmn)(-|$)/.test(lang) || lang === "zh";
    return (mandarin ? 500 : 0) + (lang === normalize(locale) ? 100 : 0)
      + (chineseMale.test(name) ? 300 : 0) + (chineseQuality.test(name) ? 120 : 0)
      + (/\breed\b/i.test(v.name) ? 10 : 0)
      + (v.localService ? 5 : 0) + (v.default ? 1 : 0) - (chineseEffects.test(name) ? 1000 : 0);
  };
  return voices.filter((v) => /^zh(?:[-_]|$)/i.test(v.lang)).sort((a,b) => score(b)-score(a)
    || a.name.localeCompare(b.name, "en") || a.voiceURI.localeCompare(b.voiceURI, "en"));
}

export function chooseChineseVoice<T extends ChineseVoice>(voices: readonly T[], locale: string, savedVoiceURI: string | null = null): T | null {
  const ranked = rankChineseVoices(voices, locale);
  return ranked.find((v) => v.voiceURI === savedVoiceURI) ?? ranked[0] ?? null;
}

export function speechErrorMessage(locale: string, error?: string): string {
  if (error === "not-allowed") return locale === "zh-CN"
    ? "浏览器未允许朗读，请再次点击播放。" : "Speech was blocked. Tap Play again.";
  if (error === "voice-unavailable" || error === "language-unavailable") return locale === "zh-CN"
    ? "当前语音不可用，请尝试设备默认语音。" : "This voice is unavailable. Try your device's default voice.";
  return locale === "zh-CN"
    ? "朗读未能启动，请重试并检查手机音量或音频输出设备。" : "Speech could not start. Retry and check volume or audio output.";
}

/** On iOS WebKit, avoid cancel() immediately before a fresh, idle speak() call. */
export function needsSpeechQueueReset(active: boolean, speaking: boolean, pending: boolean, paused: boolean): boolean {
  return active || speaking || pending || paused;
}
