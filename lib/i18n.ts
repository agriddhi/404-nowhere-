/**
 * Side quest 06 · Lost in three languages.
 * Minimal, dependency-free localisation. English + French + Spanish.
 * Only the way home and the core 404 message are translated — the
 * journey itself stays in-world. Locale is remembered on-device.
 */

export type Locale = "en" | "fr" | "es";

export const LOCALES: Locale[] = ["en", "fr", "es"];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  fr: "FR",
  es: "ES",
};

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  es: "Español",
};

export type StringKey =
  | "back"
  | "home"
  | "goBack"
  | "headline"
  | "explain"
  | "cue"
  | "didYouMean"
  | "soundOn"
  | "soundOff"
  | "lang"
  | "journeyContinues"
  | "suggestSub"
  | "arrived";

const STRINGS: Record<Locale, Record<StringKey, string>> = {
  en: {
    back: "← Back",
    home: "Take me home",
    goBack: "Go back",
    headline: "This destination does not exist.",
    explain:
      "The page you asked for was never built — or the line closed before it opened. Nothing is wrong with you; the address is.",
    cue: "The journey continues below",
    didYouMean: "Did you mean",
    soundOn: "Sound: on",
    soundOff: "Sound: off",
    lang: "Language",
    journeyContinues: "The journey continues below",
    suggestSub: "— a real place. This one did not make it.",
    arrived: "You have arrived at the only station that was ever really yours.",
  },
  fr: {
    back: "← Retour",
    home: "Rentrer chez moi",
    goBack: "Revenir en arrière",
    headline: "Cette destination n’existe pas.",
    explain:
      "La page demandée n’a jamais été construite — ou la ligne a fermé avant d’ouvrir. Rien ne va de travers chez vous ; c’est l’adresse.",
    cue: "Le voyage continue plus bas",
    didYouMean: "Vouliez-vous dire",
    soundOn: "Son : activé",
    soundOff: "Son : coupé",
    lang: "Langue",
    journeyContinues: "Le voyage continue plus bas",
    suggestSub: "— un vrai endroit. Celui-ci n’a pas survécu.",
    arrived: "Vous êtes arrivé à la seule station qui fut toujours vraiment la vôtre.",
  },
  es: {
    back: "← Volver",
    home: "Llévame a casa",
    goBack: "Retroceder",
    headline: "Este destino no existe.",
    explain:
      "La página que pediste nunca se construyó — o la línea cerró antes de abrir. No pasa nada contigo; pasa con la dirección.",
    cue: "El viaje continúa más abajo",
    didYouMean: "¿Quisiste decir",
    soundOn: "Sonido: activado",
    soundOff: "Sonido: apagado",
    lang: "Idioma",
    journeyContinues: "El viaje continúa más abajo",
    suggestSub: "— un lugar real. Este no lo consiguió.",
    arrived: "Has llegado a la única estación que siempre fue verdaderamente tuya.",
  },
};

export function t(locale: Locale, key: StringKey): string {
  return STRINGS[locale]?.[key] ?? STRINGS.en[key];
}
