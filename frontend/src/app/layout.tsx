import { useNavigation } from "@hooks/useNavigation";
import type { Page } from "./navigation-provider";

type Props = {
    children: React.ReactNode;
};

export function Layout(props: Props) {
    const { children } = props;
    const { page, navigate } = useNavigation();

    const navigationOptions: { label: string; value: Page }[] = [
        { label: "Welcome", value: "welcome" },
        { label: "Upload", value: "upload" },
        { label: "Content", value: "content" },
    ];

    return (
        <div
            className="min-h-screen bg-gradient-to-b from-purple-700 via-pink-600 to-indigo-900 text-white p-4"
            style={{
                paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1rem)",
            }}
        >
            <header className="max-w-4xl mx-auto mb-6">
                <nav className="bg-white/6 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <strong className="text-sm tracking-wide">
                            Yuval's Birthday Present
                        </strong>
                    </div>

                    <div className="inline-flex rounded-md bg-white/3 p-1">
                        {navigationOptions.map((option) => (
                            <button
                                key={option.value}
                                className={`px-3 py-1.5 rounded-md text-sm font-medium ${
                                    page === option.value
                                        ? "bg-white/10"
                                        : "hover:bg-white/6"
                                }`}
                                onClick={() => navigate(option.value)}
                                aria-pressed={page === option.value}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </nav>
            </header>

            <main className="max-w-4xl mx-auto">{children}</main>
            <footer className="mt-8">
                <div className="max-w-4xl mx-auto py-4 px-4 bg-white/4 backdrop-blur-sm rounded-lg flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-sm text-white/60">
                        <span>
                            &copy; {new Date().getFullYear()} Yuval's Birthday
                            Present
                        </span>
                        <span className="hidden sm:inline">
                            &nbsp;|&nbsp; Developed by Gregorie Zalevskie &
                            Yaniv Kritser. All rights reserved.
                        </span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
