import { BASE_PATH } from "@/lib/config";
import { defaultLocale, LOCALE_STORAGE_KEY, locales } from "./index";

/**
 * Inline-Skript für die Startseite (/) und die 404-Seite:
 * Sprache = gespeicherte Wahl (localStorage) → sonst Browsersprache (de/fr) → sonst Deutsch.
 * `keepPath`: alter Link ohne Sprachpräfix (z. B. /eltern/…) → /<lang>/eltern/…
 */
export function localeRedirectScript({ keepPath }: { keepPath: boolean }): string {
  const cfg = JSON.stringify({ base: BASE_PATH, key: LOCALE_STORAGE_KEY, locales, fallback: defaultLocale, keepPath });
  return `(function(){try{var c=${cfg};var l=null;try{l=localStorage.getItem(c.key)}catch(e){}
if(c.locales.indexOf(l)<0){l=c.fallback;var n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];
for(var i=0;i<n.length;i++){var p=String(n[i]).toLowerCase().slice(0,2);if(c.locales.indexOf(p)>=0){l=p;break}}}
var path=location.pathname;if(c.base&&path.indexOf(c.base)===0)path=path.slice(c.base.length);
var first=path.split("/")[1]||"";if(c.locales.indexOf(first)>=0)return;
var rest=c.keepPath?path.replace(/^\\/+/,""):"";
location.replace(c.base+"/"+l+"/"+rest+location.search+location.hash)}catch(e){}})();`;
}
