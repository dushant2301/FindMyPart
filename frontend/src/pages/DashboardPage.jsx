import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardList,
  MapPin,
  Users,
} from 'lucide-react';
import { BearingIllustration } from '../components/BrandMark';
import { ConnectionStatus } from '../components/ConnectionStatus';

export function DashboardPage({
  onNavigate,
  inventory,
  suppliers,
  requests,
  healthState,
  onRetryHealth,
}) {
  const activeRequestCount = requests.filter(
    (req) => req.status === 'Pending' || req.status === 'Accepted'
  ).length;

  const kpis = [
    {
      label: 'Parts Listed',
      value: String(inventory.length),
      icon: Boxes,
    },
    {
      label: 'Nearby Suppliers',
      value: String(suppliers.length),
      icon: Users,
    },
    {
      label: 'Active Requests',
      value: String(activeRequestCount),
      icon: ClipboardList,
    },
    {
      label: 'Successful Matches',
      value: '96%',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
            Welcome to FindMyPart
          </h1>
          <p className="text-sm text-zinc-300">
            Your industrial spare-part discovery network.
          </p>
        </div>

        <span className="inline-flex items-center rounded-md border border-white/15 bg-[#001B1B]/80 px-3 py-1 text-xs font-medium text-zinc-300">
          Workspace Metrics: Demonstration Data
        </span>
      </header>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-zinc-400">{item.label}</p>
                <Icon className="h-4 w-4 text-[#b8c675]" strokeWidth={1.75} />
              </div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-50">{item.value}</p>
            </div>
          );
        })}
      </section>

      {/* A. Find My Part Feature Card */}
      <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#b8c675]">
              AI Spare-Part Discovery
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-50">
              Find any spare part in seconds.
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Upload a component photograph to preview identification details and locate nearby
              suppliers in MIDC and MIHAN.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('find-part')}
                className="inline-flex items-center gap-2 rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
              >
                Find My Part
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="shrink-0 flex justify-center rounded-md border border-white/15 bg-[#002929]/75 p-4">
            <BearingIllustration className="h-28 w-28" />
          </div>
        </div>
      </section>

      {/* B. Recent Requests & C. Nearby Suppliers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Recent Requests</h3>
              <p className="text-xs text-zinc-400">Demonstration procurement activity</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('requests')}
              className="text-xs font-medium text-[#b8c675] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="divide-y divide-white/10">
            {requests.slice(0, 3).map((req) => (
              <div key={req.id} className="flex items-center justify-between py-3 gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-100">{req.partName}</p>
                  <p className="truncate text-xs text-zinc-400">
                    {req.id} &bull; Qty {req.qty} &bull; {req.supplier}
                  </p>
                </div>
                <span className="shrink-0 rounded border border-white/15 bg-[#002929]/75 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Nearby Suppliers</h3>
              <p className="text-xs text-zinc-400">Sample Nagpur industrial cluster</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('suppliers')}
              className="text-xs font-medium text-[#b8c675] hover:underline cursor-pointer"
            >
              Explore Map
            </button>
          </div>

          <div className="divide-y divide-white/10">
            {suppliers.slice(0, 3).map((sup) => (
              <div key={sup.id} className="flex items-center justify-between py-3 gap-3">
                <div className="min-w-0 flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/15 bg-[#002929]/75 text-[#b8c675]">
                    <MapPin className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-100">{sup.name}</p>
                    <p className="truncate text-xs text-zinc-400">
                      {sup.distanceKm} km &bull; {sup.location}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-zinc-100">
                  ₹{sup.price}/pc
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* D. Inventory Overview + Live Flask Health Check */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Inventory Overview</h3>
              <p className="text-xs text-zinc-400">Recently listed components (Demo)</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="text-xs font-medium text-[#b8c675] hover:underline cursor-pointer"
            >
              Manage Inventory
            </button>
          </div>

          <div className="divide-y divide-white/10">
            {inventory.slice(0, 4).map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2.5 gap-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-zinc-100">{item.name}</p>
                  <p className="text-xs text-zinc-400">
                    {item.id} &bull; {item.modelNumber}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold text-zinc-100">{item.qty} pcs</p>
                  <p className="text-[11px] text-zinc-400">{item.status}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-100">Live System Connection</h3>
            <span className="rounded border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              Real API
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Status fetched live from Flask <code className="font-mono text-zinc-200">/api/health</code> &amp; SQLite.
          </p>
          <ConnectionStatus
            loading={healthState.loading}
            error={healthState.error}
            healthData={healthState.data}
            onRetry={onRetryHealth}
          />
        </section>
      </div>
    </div>
  );
}
