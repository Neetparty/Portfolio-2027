"use client";

import { locales, type Locale } from "@/lib/locale";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { selectLocale, setLocale } from "@/redux/localeSlice";
import { useTranslation } from "react-i18next";

const languageNames: Record<Locale, string> = { en: "English", th: "ไทย" };

export function LocalizedIntro() {
    const { t } = useTranslation();
    const locale = useAppSelector(selectLocale);
    const dispatch = useAppDispatch();

    return (
        <div className="w-full max-w-xl space-y-4">
            <fieldset>
                <legend className="sr-only">{t("language.label")}</legend>
                <div className="flex gap-2">
                    {locales.map((language) => (
                        <button
                            key={language}
                            type="button"
                            lang={language}
                            aria-pressed={language === locale}
                            onClick={() => dispatch(setLocale(language))}
                            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-200 aria-pressed:border-zinc-900 aria-pressed:bg-zinc-900 aria-pressed:text-white"
                        >
                            {languageNames[language]}
                        </button>
                    ))}
                </div>
            </fieldset>
            <h1 className="text-4xl font-semibold tracking-tight">
                {t("home.title")}
            </h1>
            <p className="text-lg text-zinc-600">{t("home.description")}</p>
        </div>
    );
}
