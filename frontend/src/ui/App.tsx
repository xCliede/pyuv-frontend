import { useState } from "preact/compat";
import WelcomePage from "../pages/WelcomePage";
import ContentPage from "../pages/ContentPage";
import UploadPage from "../pages/UploadPage";

export default function App() {
    type Page = "welcome" | "content" | "upload";
    const [page, setPage] = useState<Page>("welcome");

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
                        <button
                            className={`px-3 py-1.5 rounded-md text-sm font-medium ${
                                page === "welcome"
                                    ? "bg-white/10"
                                    : "hover:bg-white/6"
                            }`}
                            onClick={() => setPage("welcome")}
                            aria-pressed={page === "welcome"}
                        >
                            Welcome
                        </button>
                        <button
                            className={`ml-1 px-3 py-1.5 rounded-md text-sm font-medium ${
                                page === "upload"
                                    ? "bg-white/10"
                                    : "hover:bg-white/6"
                            }`}
                            onClick={() => setPage("upload")}
                            aria-pressed={page === "upload"}
                        >
                            Upload
                        </button>
                        <button
                            className={`ml-1 px-3 py-1.5 rounded-md text-sm font-medium ${
                                page === "content"
                                    ? "bg-white/10"
                                    : "hover:bg-white/6"
                            }`}
                            onClick={() => setPage("content")}
                            aria-pressed={page === "content"}
                        >
                            Content
                        </button>
                    </div>
                </nav>
            </header>

            <main className="max-w-4xl mx-auto">
                {page === "welcome" && (
                    <WelcomePage onNavigate={() => setPage("content")} />
                )}
                {page === "upload" && <UploadPage />}
                {page === "content" && <ContentPage />}
            </main>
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
