export default function App() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-purple-700 via-pink-600 to-indigo-900 text-white p-6">
      <div className="max-w-md w-full text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-4">Happy Birthday Yuval</h1>
        <p className="text-lg sm:text-xl opacity-90 mb-6">Wishing you a day full of joy and code that compiles on the first try 🎉</p>
        <div className="flex justify-center">
          <button className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full text-white font-semibold backdrop-blur-sm">Celebrate</button>
        </div>
      </div>
    </main>
  );
}
