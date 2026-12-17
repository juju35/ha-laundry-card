import { STRINGS } from "./i18n/strings.js";
export const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const numeric = (v) => (v == null || String(v).trim() === "" ? NaN : Number(v));

export function languageFor(config,hass){
 const requested=config?.language && config.language!=="auto"? config.language : hass?.locale?.language || hass?.language || hass?.selectedLanguage || "en";
 const locale=String(requested).replaceAll("_","-").toLowerCase();
 const supported=Object.keys(STRINGS);
 const parts=locale.split("-");
 while(parts.length){
 const match=supported.find(code=>code.toLowerCase()===parts.join("-"));
 if(match)return match;
 parts.pop();
 }
 return "en";
}
