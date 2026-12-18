import { BarChart3 } from 'lucide-react';

const INVENTORY_DISTRIBUTION = [
  { label: 'Mechanical / Bearings', count: 420, pct: 34, color: '#89964E' },
  { label: 'Hydraulic & Pneumatic', count: 310, pct: 25, color: '#73823D' },
  { label: 'Industrial Sensors', count: 248, pct: 20, color: '#5F6E32' },
  { label: 'Motors & Drives', count: 162, pct: 13, color: '#4B5928' },
  { label: 'Conveyor Systems', count: 108, pct: 8, color: '#39451E' },
];

const MONTHLY_MATCHES = [
  { month: 'Jul', matches: 52 },
  { month: 'Aug', matches: 64 },
  { month: 'Sep', matches: 71 },
  { month: 'Oct', matches: 83 },
  { month: 'Nov', matches: 92 },
  { month: 'Dec', matches: 108 },
];

const TOP_PARTS = [
  { name: 'Deep Groove Ball Bearing (6205-2RS)', requests: 48 },
  { name: 'Inductive Proximity Sensor (M12)', requests: 34 },
  { name: '2/2 Hydraulic Solenoid Valve', requests: 27 },
  { name: 'Three-Phase AC Motor (1 HP)', requests: 19 },
];

const SUPPLIER_ACTIVITY = [
  { zone: 'MIDC Hingna', enquiries: 68, responseRate: '94%' },
  { zone: 'MIHAN', enquiries: 45, responseRate: '91%' },
  { zone: 'Butibori MIDC', enquiries: 39, responseRate: '88%' },
  { zone: 'Kalmeshwar MIDC', enquiries: 22, responseRate: '85%' },
];

export function AnalyticsPage({ inventoryCount, requestsCount }) {
  const maxMatch = Math.max(...MONTHLY_MATCHES.map((m) => m.matches));
  const maxPartReq = Math.max(...TOP_PARTS.map((p) => p.requests));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#001B1B]/80 text-[#b8c675]">
            <BarChart3 className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">
              Industrial Analytics
            </h1>
            <p className="text-xs text-zinc-300">
              Procurement &amp; inventory intelligence (Demonstration Data).
            </p>
          </div>
        </div>
        <span className="rounded-md border border-white/15 bg-[#001B1B]/80 px-3 py-1 text-xs font-medium text-zinc-300">
          Demonstration Analytics
        </span>
      </header>

      {/* KPI Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5">
          <p className="text-xs font-medium text-zinc-400">Total Parts Listed</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">
            {(1243 + inventoryCount).toLocaleString()}
          </p>
        </div>
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5">
          <p className="text-xs font-medium text-zinc-400">Active Procurement Requests</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">{24 + requestsCount}</p>
        </div>
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5">
          <p className="text-xs font-medium text-zinc-400">Successful Matches</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">470</p>
        </div>
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5">
          <p className="text-xs font-medium text-zinc-400">Avg. Match Confidence</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">96%</p>
        </div>
      </section>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Inventory Distribution */}
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Inventory Distribution</h2>
            <p className="text-xs text-zinc-400">Share of listed components by category (Demo)</p>
          </div>

          <div className="space-y-3">
            {INVENTORY_DISTRIBUTION.map((cat) => (
              <div key={cat.label} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-zinc-100">{cat.label}</span>
                  <span className="text-zinc-400">
                    {cat.count} parts ({cat.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-sm bg-[#002929] overflow-hidden">
                  <div
                    className="h-full rounded-sm"
                    style={{ width: `${cat.pct}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Successful Matches Bar Chart */}
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Successful Matches Trend</h2>
            <p className="text-xs text-zinc-400">Monthly matched spare-part enquiries (Demo)</p>
          </div>

          <div className="flex items-end justify-between gap-3 h-44 pt-4 border-b border-white/15 pb-2">
            {MONTHLY_MATCHES.map((m) => {
              const heightPct = Math.round((m.matches / maxMatch) * 100);
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-medium text-zinc-200">{m.matches}</span>
                  <div
                    className="w-full max-w-[36px] rounded-t-sm bg-[#89964E]"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-xs font-medium text-zinc-400">{m.month}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Row: Most Requested Spare Parts & Supplier Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-100">Most Requested Spare Parts</h2>
          <div className="space-y-3">
            {TOP_PARTS.map((part) => (
              <div key={part.name} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-zinc-100">{part.name}</span>
                  <span className="text-[#b8c675]">{part.requests} requests</span>
                </div>
                <div className="h-2 w-full rounded-sm bg-[#002929] overflow-hidden">
                  <div
                    className="h-full rounded-sm bg-[#89964E]"
                    style={{ width: `${Math.round((part.requests / maxPartReq) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-100">Supplier Activity by Zone</h2>
          <div className="divide-y divide-white/10 text-xs sm:text-sm">
            {SUPPLIER_ACTIVITY.map((row) => (
              <div key={row.zone} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-zinc-100">{row.zone}</p>
                  <p className="text-xs text-zinc-400">{row.enquiries} enquiries handled</p>
                </div>
                <span className="rounded border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                  {row.responseRate} response
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
