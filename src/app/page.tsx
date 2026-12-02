import { LocalizedIntro } from "./localized-intro";

export default function Home() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 text-zinc-950">
            <LocalizedIntro />
        </main>
    );
}
