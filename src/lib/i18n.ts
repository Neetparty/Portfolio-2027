import en from "@translate/en.json";
import th from "@translate/th.json";
import { createInstance } from "i18next";
import { defaultLocale, locales, type Locale } from "./locale";

const resources = {
    en: { translation: en },
    th: { translation: th },
} satisfies Record<Locale, { translation: typeof en }>;

declare module "i18next" {
    interface CustomTypeOptions {
        defaultNS: "translation";
        resources: (typeof resources)["en"];
    }
}

export function createI18n() {
    const i18n = createInstance();

    // Bundled dictionaries are available for the initial server and client render.
    void i18n.init({
        resources,
        lng: defaultLocale,
        fallbackLng: defaultLocale,
        supportedLngs: [...locales],
        initAsync: false,
        interpolation: { escapeValue: false },
    });

    return i18n;
}
