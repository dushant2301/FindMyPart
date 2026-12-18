export function ConnectionStatus({ loading, error, healthData, onRetry }) {
  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-md border border-white/15 bg-[#002929]/75 p-4 text-xs font-medium text-zinc-300 flex items-center gap-2.5"
      >
        <span className="h-2 w-2 rounded-full bg-[#89964E] animate-pulse" />
        Checking backend and database connection...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-400/40 bg-red-950/60 p-4 text-xs text-red-100 space-y-3"
      >
        <div>
          <p className="font-semibold text-red-200">Backend Unavailable</p>
          <p className="mt-1 text-red-200/90 leading-relaxed">{error}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded border border-red-400/30 bg-red-950/70 px-2.5 py-0.5 font-medium text-red-200">
            Backend: unavailable
          </span>
          <span className="inline-flex items-center rounded border border-red-400/30 bg-red-950/70 px-2.5 py-0.5 font-medium text-red-200">
            Database: unknown
          </span>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center rounded-md bg-[#89964E] px-3.5 py-1.5 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const isBackendRunning = healthData?.backend === 'running';
  const isDatabaseConnected = healthData?.database === 'connected';

  return (
    <div className="rounded-md border border-white/15 bg-[#002929]/75 p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">
            Backend Status
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isBackendRunning ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />
            <p
              className={`text-sm font-semibold capitalize ${
                isBackendRunning ? 'text-zinc-100' : 'text-red-300'
              }`}
            >
              {healthData?.backend ?? 'unknown'}
            </p>
          </div>
        </div>

        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">
            Database Status
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isDatabaseConnected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <p
              className={`text-sm font-semibold capitalize ${
                isDatabaseConnected ? 'text-zinc-100' : 'text-amber-300'
              }`}
            >
              {healthData?.database ?? 'unknown'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-400 pt-0.5">
        <span>
          Application:{' '}
          <strong className="font-semibold text-zinc-100">
            {healthData?.application ?? 'FindMyPart'}
          </strong>
        </span>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-md border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-white/10 transition-colors cursor-pointer"
        >
          Refresh Status
        </button>
      </div>
    </div>
  );
}
