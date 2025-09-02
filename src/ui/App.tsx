import { useState } from "preact/compat";
import WelcomePage from "./WelcomePage";
import ContentPage from "./ContentPage";

export default function App() {
  type Page = "welcome" | "content";
  const [page, setPage] = useState<Page>("welcome");

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-700 via-pink-600 to-indigo-900 text-white p-4">
      <header className="max-w-4xl mx-auto mb-6">
        <nav className="bg-white/6 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <strong className="text-sm tracking-wide">Yuval's Birthday Present</strong>
          </div>

          <div className="inline-flex rounded-md bg-white/3 p-1">
            <button
              className={`px-3 py-1.5 rounded-md text-sm font-medium ${
                page === "welcome" ? "bg-white/10" : "hover:bg-white/6"
              }`}
              onClick={() => setPage("welcome")}
              aria-pressed={page === "welcome"}
            >
              Welcome
            </button>
            <button
              className={`ml-1 px-3 py-1.5 rounded-md text-sm font-medium ${
                page === "content" ? "bg-white/10" : "hover:bg-white/6"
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
        {page === "content" && <ContentPage />}
      </main>
    </div>
  );
}
