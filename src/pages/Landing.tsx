import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../lib/auth';

export default function Landing() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSignIn = () => {
    login();
    navigate('/assessment');
  };

  return (
    <>
      <Helmet>
        <title>Chinese Listening Lab - Master Chinese Listening with AI Audio</title>
        <meta name="description" content="Master Chinese listening comprehension with AI-generated audio conversations, adaptive vocabulary placement, and personalized lesson paths. Free practice for HSK 1-5." />
        <meta property="og:title" content="Chinese Listening Lab - Master Chinese Listening with AI Audio" />
        <meta property="og:description" content="Master Chinese listening comprehension with AI-generated audio conversations, adaptive vocabulary placement, and personalized lesson paths. Free practice for HSK 1-5." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://chineselisteninglab.com" />
        <meta property="og:image" content="https://chineselisteninglab.com/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Chinese Listening Lab - Master Chinese Listening with AI Audio" />
        <meta name="twitter:description" content="Master Chinese listening comprehension with AI-generated audio conversations, adaptive vocabulary placement, and personalized lesson paths. Free practice for HSK 1-5." />
      </Helmet>
      <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 relative overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span lang="zh" className="text-[20rem] font-black text-white/5 select-none">学</span>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="px-4 md:px-6 py-4">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <span lang="zh" className="text-white font-bold">学</span>
              </div>
              <span className="text-white font-semibold">Chinese Listening Lab</span>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 md:px-6">
          <div className="max-w-5xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6">
              Chinese Listening Lab
            </h1>
            <p className="text-lg text-indigo-200 max-w-md mx-auto mb-8">
              Master Chinese listening comprehension through adaptive lessons, 
              AI-generated audio conversations, and personalized vocabulary placement.
            </p>
            <button
              onClick={handleSignIn}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-8 py-4 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98] w-full md:w-auto"
            >
              Sign in to Get Started
            </button>
          </div>
        </main>

        <section className="bg-white dark:bg-zinc-900 px-4 md:px-6 py-12">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.07 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Adaptive Learning</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Vocabulary quiz places you at the perfect difficulty level for your current skill.</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">AI Audio</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Natural Chinese conversations generated with realistic voices for authentic listening practice.</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Track Progress</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Earn XP, unlock new worlds, and watch your Chinese comprehension improve over time.</p>
              </div>
            </div>
          </div>
        </section>
        </div>
      </div>
    </>
  );
}
