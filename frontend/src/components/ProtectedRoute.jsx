import { useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useFindMyPartAuth } from '../context/authContextObject';

export function ProtectedRoute({
  requiredView,
  onRequireLogin,
  onFallbackDashboard,
  children,
}) {
  const { isLoaded, isSignedIn, authLoading, authError, permissions, refreshProfile } =
    useFindMyPartAuth();

  useEffect(() => {
    if (isLoaded && !authLoading && !isSignedIn && !authError && onRequireLogin) {
      onRequireLogin();
    }
  }, [isLoaded, authLoading, isSignedIn, authError, onRequireLogin]);

  if (!isLoaded || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent p-6">
        <div className="rounded-md border border-white/15 bg-[#001B1B]/85 backdrop-blur-xs px-8 py-6 text-center space-y-2.5">
          <div className="mx-auto h-5 w-5 rounded-full border-2 border-[#89964E] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-zinc-100">
            Verifying session &amp; loading workspace...
          </p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent p-6">
        <div className="max-w-md w-full rounded-md border border-red-400/40 bg-[#001B1B]/90 backdrop-blur-xs p-8 text-center space-y-4">
          <h2 className="text-lg font-semibold text-red-300">Session Verification Error</h2>
          <p className="text-sm text-zinc-300">{authError}</p>
          <div className="flex justify-center gap-2.5">
            <button
              type="button"
              onClick={refreshProfile}
              className="rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={onRequireLogin}
              className="rounded-md border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-100 hover:bg-white/10 cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent p-6">
        <div className="max-w-md w-full rounded-md border border-white/15 bg-[#001B1B]/85 backdrop-blur-xs p-8 text-center space-y-4">
          <h2 className="text-lg font-semibold text-zinc-100">Authentication Required</h2>
          <p className="text-sm text-zinc-300">
            Please sign in with your User ID and password to access the FindMyPart workspace.
          </p>
          <button
            type="button"
            onClick={onRequireLogin}
            className="rounded-md bg-[#89964E] px-5 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (requiredView && !permissions.allowed_views.includes(requiredView)) {
    return (
      <div className="rounded-md border border-white/15 bg-[#001B1B]/85 backdrop-blur-xs p-8 text-center space-y-3">
        <ShieldAlert className="mx-auto h-8 w-8 text-zinc-300" strokeWidth={1.75} />
        <h2 className="text-base font-semibold text-zinc-100">Access Restricted by Role Policy</h2>
        <p className="text-xs text-zinc-300">
          Your current role ({permissions.role || permissions.account_type}) and capabilities do
          not permit access to this section.
        </p>
        <button
          type="button"
          onClick={onFallbackDashboard}
          className="rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return children;
}
