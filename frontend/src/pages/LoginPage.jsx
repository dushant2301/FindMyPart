import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../components/BrandMark';
import { useFindMyPartAuth } from '../context/authContextObject';

export function LoginPage({ onBackToLanding, onGoRegister, onLoginSuccess, sessionExpired }) {
  const { login } = useFindMyPartAuth();

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!userId.trim() || !password) {
      setError('User ID and Password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ user_id: userId.trim(), password });
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setError(err.message || 'Invalid User ID or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-zinc-100 flex flex-col justify-between p-6">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-white/15 pb-4">
        <button type="button" onClick={onBackToLanding} className="cursor-pointer">
          <BrandLogo />
        </button>

        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-[#001B1B]/70 px-3.5 py-2 text-xs font-medium text-zinc-100 hover:bg-white/10 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" />
          Back to Home
        </button>
      </header>

      <main className="mx-auto my-10 w-full max-w-sm space-y-5">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
            Sign in to FindMyPart
          </h1>
          <p className="text-xs text-zinc-300">
            Enter your User ID and password to access the workspace.
          </p>
        </div>

        {sessionExpired && (
          <div
            role="alert"
            className="rounded-md border border-red-400/40 bg-red-950/70 px-4 py-3 text-xs font-medium text-red-200"
          >
            Your previous session expired. Sign in again to restore access.
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-md border border-white/15 bg-[#001B1B]/85 backdrop-blur-xs p-6 space-y-4"
        >
          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-400/40 bg-red-950/70 px-3.5 py-2.5 text-xs font-medium text-red-200"
            >
              {error}
            </div>
          )}

          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>User ID</span>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="admin"
              autoComplete="username"
              required
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
            />
          </label>

          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-[#89964E] px-4 py-2 text-sm font-semibold text-[#001A1A] hover:bg-[#9AA85A] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>

          <div className="rounded-md border border-white/15 bg-[#002929]/75 px-3 py-2 text-[11px] text-zinc-300">
            Demo account — User ID: <span className="font-mono font-semibold text-zinc-100">admin</span>{' '}
            &bull; Password: <span className="font-mono font-semibold text-zinc-100">password123</span>
          </div>
        </form>

        <p className="text-center text-xs text-zinc-300">
          New factory, dealer, or repair shop?{' '}
          <button
            type="button"
            onClick={onGoRegister}
            className="font-medium text-[#b8c675] underline hover:text-[#d0de8d] cursor-pointer"
          >
            Create an account
          </button>
        </p>
      </main>

      <footer className="text-center text-xs text-zinc-400">
        FindMyPart Industrial B2B Platform
      </footer>
    </div>
  );
}
