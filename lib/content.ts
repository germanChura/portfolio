import type { Lang } from "./lang";
import * as es from "./data";
import * as en from "./data-en";

export function getContent(lang: Lang) {
  return lang === "en" ? en : es;
}
