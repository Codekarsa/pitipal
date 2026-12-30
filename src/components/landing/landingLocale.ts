import type { LandingLocale } from "./landingCopy";

export const landingLanguages: {
  locale: LandingLocale;
  code: string;
  name: string;
  path: string;
}[] = [
  { locale: "en", code: "EN", name: "English", path: "/" },
  { locale: "id", code: "ID", name: "Bahasa Indonesia", path: "/id" },
];

const storageKey = "pitipal-landing-locale";

// Every IANA zone in Indonesia (WIB, WITA, WIT), plus Makassar's old name.
// Match zones, not UTC offsets: Singapore and Perth share WITA's offset.
const indonesianTimeZones = [
  "Asia/Jakarta",
  "Asia/Pontianak",
  "Asia/Makassar",
  "Asia/Ujung_Pandang",
  "Asia/Jayapura",
];

export const saveLandingLocale = (locale: LandingLocale) =>
  localStorage.setItem(storageKey, locale);

// The language to show at "/": the visitor's own choice if they made one,
// otherwise Indonesian when their device is set to an Indonesian time zone.
export function preferredLandingLocale(): LandingLocale {
  const saved = localStorage.getItem(storageKey);
  if (saved === "en" || saved === "id") return saved;
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  return indonesianTimeZones.includes(timeZone) ? "id" : "en";
}
