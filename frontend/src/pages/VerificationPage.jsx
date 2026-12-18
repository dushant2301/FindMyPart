import { useState } from 'react';
import { FileText, ShieldCheck, Upload, X } from 'lucide-react';
import { INITIAL_VERIFICATIONS } from '../data/mockData';

const STATUS_BADGE = {
  'Not Submitted': 'border-white/15 bg-[#002929] text-zinc-300',
  Pending: 'border-amber-500/40 bg-amber-950/60 text-amber-300',
  Verified: 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300',
  Rejected: 'border-red-500/40 bg-red-950/60 text-red-300',
};

export function VerificationPage() {
  const [items, setItems] = useState(INITIAL_VERIFICATIONS);
  const [activeCategory, setActiveCategory] = useState(null);
  const [docNameInput, setDocNameInput] = useState('');
  const [formError, setFormError] = useState('');

  const verifiedCount = items.filter((item) => item.status === 'Verified').length;
  const progressPct = Math.round((verifiedCount / items.length) * 100);

  const handleSubmitDoc = (event) => {
    event.preventDefault();
    if (!docNameInput.trim()) {
      setFormError('Please enter or select a document filename.');
      return;
    }

    setItems((prev) =>
      prev.map((item) =>
        item.id === activeCategory.id
          ? {
              ...item,
              documentName: docNameInput.trim(),
              status: 'Pending',
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : item
      )
    );
    setActiveCategory(null);
    setDocNameInput('');
    setFormError('');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#001B1B]/80 text-[#b8c675]">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">
              Business Verification
            </h1>
            <p className="text-xs text-zinc-300">
              Document submission status preview (Demonstration Data — no government API verification).
            </p>
          </div>
        </div>
      </header>

      {/* Verification Progress Card */}
      <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Verification Progress</h2>
            <p className="text-xs text-zinc-400">
              {verifiedCount} of {items.length} categories marked Verified in demonstration data.
            </p>
          </div>
          <span className="text-base font-semibold text-[#b8c675]">{progressPct}%</span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-sm bg-[#002929]">
          <div
            className="h-full rounded-sm bg-[#89964E] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Document Submission Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-100">{item.category}</h3>
                <span
                  className={`shrink-0 rounded border px-2 py-0.5 text-[11px] font-medium ${
                    STATUS_BADGE[item.status] ??
                    'border-white/15 bg-[#002929] text-zinc-300'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed">{item.description}</p>

              <div className="flex items-center gap-2 rounded-md border border-white/15 bg-[#002929]/75 px-3 py-2 text-xs text-zinc-100">
                <FileText className="h-4 w-4 shrink-0 text-[#b8c675]" strokeWidth={1.75} />
                <span className="truncate font-medium">{item.documentName}</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
              <span className="text-zinc-400">Updated: {item.updatedAt}</span>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory(item);
                  setDocNameInput('');
                  setFormError('');
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#89964E] px-3 py-1.5 font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                {item.status === 'Not Submitted' ? 'Submit Document' : 'Update Document'}
              </button>
            </div>
          </div>
        ))}
      </section>

      {activeCategory && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <form
            onSubmit={handleSubmitDoc}
            className="w-full max-w-md rounded-md border border-white/20 bg-[#001F1F] p-6 space-y-4 text-zinc-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-zinc-50">{activeCategory.category}</h2>
                <p className="text-xs text-zinc-400">
                  Submit a sample document reference (Demonstration mode only).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                className="rounded-md p-1 text-zinc-400 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <p className="rounded-md border border-red-400/40 bg-red-950/70 px-3 py-2 text-xs font-medium text-red-200">
                {formError}
              </p>
            )}

            <label className="block text-xs font-medium text-zinc-300 space-y-1">
              <span>Choose File or Enter Document Name</span>
              <input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setDocNameInput(file.name);
                }}
                className="block w-full text-xs text-zinc-300 file:mr-3 file:rounded-md file:border file:border-white/15 file:bg-[#002929] file:px-3 file:py-1.5 file:font-medium file:text-zinc-100"
              />
              <input
                type="text"
                value={docNameInput}
                onChange={(e) => setDocNameInput(e.target.value)}
                placeholder="e.g., Udyam_Registration_2026.pdf"
                className="mt-2 w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                className="rounded-md border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-100 hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] cursor-pointer"
              >
                Mark as Pending
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
