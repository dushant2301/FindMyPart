import { useMemo, useState } from 'react';
import { ClipboardList, Eye, X } from 'lucide-react';

const TABS = ['All Requests', 'Pending', 'Accepted', 'Completed', 'Rejected'];

const STATUS_STYLE = {
  Pending: 'border-amber-500/40 bg-amber-950/60 text-amber-300',
  Accepted: 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300',
  Completed: 'border-white/20 bg-[#002929] text-zinc-200',
  Rejected: 'border-red-500/40 bg-red-950/60 text-red-300',
};

export function RequestsPage({ requests }) {
  const [activeTab, setActiveTab] = useState('All Requests');
  const [selectedRequest, setSelectedRequest] = useState(null);

  const counts = useMemo(() => {
    const map = {
      'All Requests': requests.length,
      Pending: 0,
      Accepted: 0,
      Completed: 0,
      Rejected: 0,
    };
    requests.forEach((req) => {
      if (req.status in map) map[req.status] += 1;
    });
    return map;
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (activeTab === 'All Requests') return requests;
    return requests.filter((req) => req.status === activeTab);
  }, [requests, activeTab]);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#001B1B]/80 text-[#b8c675]">
            <ClipboardList className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">My Requests</h1>
            <p className="text-xs text-zinc-300">
              Procurement request management (Demonstration Data).
            </p>
          </div>
        </div>
      </header>

      <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs overflow-hidden">
        <div className="flex flex-wrap gap-6 border-b border-white/15 px-5 pt-3">
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#89964E] text-zinc-50'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab} ({counts[tab]})
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-white/10">
          {filteredRequests.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-400">
              No {activeTab.toLowerCase()} requests available.
            </div>
          ) : (
            filteredRequests.map((req) => (
              <div
                key={req.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-white/5 transition-colors"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1 text-xs">
                  <div>
                    <p className="font-mono font-semibold text-[#b8c675]">{req.id}</p>
                    <p className="mt-0.5 text-sm font-medium text-zinc-100">{req.partName}</p>
                  </div>
                  <div>
                    <p className="text-zinc-400 font-medium uppercase text-[10px] tracking-wider">
                      Quantity
                    </p>
                    <p className="mt-0.5 font-medium text-zinc-100">{req.qty} units</p>
                  </div>
                  <div>
                    <p className="text-zinc-400 font-medium uppercase text-[10px] tracking-wider">
                      Requesting Factory
                    </p>
                    <p className="mt-0.5 font-medium text-zinc-100">{req.factory}</p>
                  </div>
                  <div>
                    <p className="text-zinc-400 font-medium uppercase text-[10px] tracking-wider">
                      Supplier &amp; Date
                    </p>
                    <p className="mt-0.5 font-medium text-zinc-100">
                      {req.supplier} &bull; {req.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0">
                  <span
                    className={`rounded border px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_STYLE[req.status] ??
                      'border-white/15 bg-[#002929] text-zinc-300'
                    }`}
                  >
                    {req.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedRequest(req)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-white/10 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5 text-zinc-300" />
                    View Details
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Request Details Modal */}
      {selectedRequest && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-white/20 bg-[#001F1F] p-6 space-y-4 text-zinc-100">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-[#b8c675]">
                  {selectedRequest.id}
                </p>
                <h2 className="text-base font-semibold text-zinc-50">
                  {selectedRequest.partName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-md p-1 text-zinc-400 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="divide-y divide-white/10 text-xs space-y-1">
              <div className="flex justify-between py-2">
                <dt className="text-zinc-400 font-medium">Quantity</dt>
                <dd className="font-medium text-zinc-100">{selectedRequest.qty} units</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-zinc-400 font-medium">Requesting Factory</dt>
                <dd className="font-medium text-zinc-100">{selectedRequest.factory}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-zinc-400 font-medium">Supplier</dt>
                <dd className="font-medium text-zinc-100">{selectedRequest.supplier}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-zinc-400 font-medium">Request Date</dt>
                <dd className="font-medium text-zinc-100">{selectedRequest.date}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-zinc-400 font-medium">Status</dt>
                <dd className="font-medium text-zinc-100">{selectedRequest.status}</dd>
              </div>
            </dl>

            <div className="rounded-md border border-white/15 bg-[#002929]/75 p-3 text-xs text-zinc-300">
              <p className="font-semibold text-zinc-100">Requirement Note</p>
              <p className="mt-1">{selectedRequest.note}</p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
