import { defaultLocale } from "@/lib/locale";
import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
    title: "Portfolio 2027",
    description: "My personal portfolio.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang={defaultLocale}>
            <body>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
