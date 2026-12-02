"use client";

import { createI18n } from "@/lib/i18n";
import { useAppSelector } from "@/redux/hooks";
import { selectLocale } from "@/redux/localeSlice";
import { makeStore } from "@/redux/store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { Provider as ReduxProvider } from "react-redux";

type ProviderProps = {
    readonly children: ReactNode;
};

function LocaleProvider({ children }: ProviderProps) {
    const locale = useAppSelector(selectLocale);
    const [i18n] = useState(createI18n);

    useEffect(() => {
        void i18n.changeLanguage(locale);
        document.documentElement.lang = locale;
    }, [i18n, locale]);

    return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}

export function Providers({ children }: ProviderProps) {
    const [store] = useState(makeStore);
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 60 * 1000,
                    },
                },
            }),
    );

    return (
        <ReduxProvider store={store}>
            <QueryClientProvider client={queryClient}>
                <LocaleProvider>{children}</LocaleProvider>
            </QueryClientProvider>
        </ReduxProvider>
    );
}
