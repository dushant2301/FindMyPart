import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../components/BrandMark';
import { useFindMyPartAuth } from '../context/authContextObject';

const ROLES = [
  { id: 'factory', label: 'Factory / Manufacturer' },
  { id: 'dealer_supplier', label: 'Dealer / Supplier' },
  { id: 'repair_shop', label: 'Repair Shop' },
];

export function RegisterPage({ onBackToLanding, onGoLogin, onRegisterSuccess }) {
  const { register } = useFindMyPartAuth();

  const [form, setForm] = useState({
    user_id: '',
    name: '',
    role: 'factory',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.user_id.trim().length < 2) {
      setError('User ID must be at least 2 characters.');
      return;
    }
    if (!form.name.trim()) {
      setError('Full Name is required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        user_id: form.user_id.trim(),
        name: form.name.trim(),
        role: form.role,
        password: form.password,
      });
      if (onRegisterSuccess) onRegisterSuccess();
    } catch (err) {
      setError(err.message || 'Failed to register account.');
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

      <main className="mx-auto my-8 w-full max-w-sm space-y-5">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
            Create your Account
          </h1>
          <p className="text-xs text-zinc-300">
            Register a local B2B account stored in FindMyPart SQLite.
          </p>
        </div>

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
            <span>User ID *</span>
            <input
              type="text"
              value={form.user_id}
              onChange={(e) => setForm({ ...form, user_id: e.target.value })}
              placeholder="e.g., autoline_hingna"
              autoComplete="username"
              required
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
            />
          </label>

          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Full Name *</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Varun Deshmukh"
              required
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
            />
          </label>

          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Account Role *</span>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            >
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Password *</span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              required
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
            />
          </label>

          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Confirm Password *</span>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Re-enter password"
              autoComplete="new-password"
              required
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-[#89964E] px-4 py-2 text-sm font-semibold text-[#001A1A] hover:bg-[#9AA85A] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-zinc-300">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onGoLogin}
            className="font-medium text-[#b8c675] underline hover:text-[#d0de8d] cursor-pointer"
          >
            Sign in
          </button>
        </p>
      </main>

      <footer className="text-center text-xs text-zinc-400">
        FindMyPart Industrial B2B Platform
      </footer>
    </div>
  );
}
