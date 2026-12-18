import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Eye,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  createCataloguePart,
  fetchPartCategories,
  fetchPartDetails,
  fetchParts,
} from '../services/api';

const STATUS_BADGE = {
  verified: 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300',
  pending_review: 'border-amber-500/40 bg-amber-950/60 text-amber-300',
  rejected: 'border-red-500/40 bg-red-950/60 text-red-300',
};

const INITIAL_FORM = {
  part_name: '',
  category_code: 'BRG',
  manufacturer: '',
  model_number: '',
  manufacturer_part_number: '',
  description: '',
  technical_specifications: '',
  reference_image_url: '',
};

export function PartCataloguePage() {
  const [categories, setCategories] = useState([]);
  const [parts, setParts] = useState([]);
  const [totalParts, setTotalParts] = useState(0);
  const [totalCategories, setTotalCategories] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const [selectedPart, setSelectedPart] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [createdBanner, setCreatedBanner] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchPartCategories()
      .then((res) => {
        if (cancelled) return;
        setCategories(res.categories || []);
        setTotalCategories(res.total || (res.categories || []).length);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      fetchParts({ q: searchQuery, category: selectedCategory })
        .then((res) => {
          if (cancelled) return;
          setParts(res.parts || []);
          setTotalParts(res.total ?? (res.parts || []).length);
          if (typeof res.categories_count === 'number') {
            setTotalCategories(res.categories_count);
          }
          setListError('');
        })
        .catch((err) => {
          if (cancelled) return;
          setListError(err.message || 'Unable to load spare-part catalogue from backend.');
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedCategory, reloadTick]);

  const handleViewDetails = async (partCode) => {
    setDetailsLoading(true);
    try {
      const res = await fetchPartDetails(partCode);
      setSelectedPart(res.part);
    } catch (err) {
      setListError(err.message || 'Failed to load part details.');
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSubmitPart = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!form.part_name.trim() || !form.category_code) {
      setFormError('Part name and category are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createCataloguePart(form);
      setCreatedBanner({
        message: res.reused
          ? 'Existing Verified Part Matched'
          : 'Spare Part Registered Successfully',
        partCode: res.part_code,
        partName: res.part?.part_name || form.part_name,
        reused: Boolean(res.reused),
      });
      setForm(INITIAL_FORM);
      setShowAddModal(false);
      setLoading(true);
      setReloadTick((t) => t + 1);
    } catch (err) {
      setFormError(err.message || 'Failed to register spare part.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#001B1B]/80 text-[#b8c675]">
            <Database className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">
              Spare Part Catalogue &amp; Unique IDs
            </h1>
            <p className="text-xs text-zinc-300">
              Live SQLite catalogue powered by Flask APIs with sequential{' '}
              <span className="font-mono font-medium text-zinc-100">PL-CODE-00001</span> identifiers.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError('');
            setShowAddModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Add New Part
        </button>
      </header>

      {/* Success Banner with Prominent Part ID */}
      {createdBanner && (
        <div
          role="status"
          className="rounded-md border border-emerald-500/40 bg-emerald-950/60 p-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" strokeWidth={1.75} />
            <div>
              <p className="text-sm font-semibold text-zinc-100">{createdBanner.message}</p>
              <p className="text-xs text-zinc-300">
                Catalogue entry: <strong className="text-zinc-100">{createdBanner.partName}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="rounded-md border border-white/15 bg-[#001B1B] px-3 py-1.5 font-mono text-sm font-semibold text-[#b8c675]">
              {createdBanner.partCode}
            </span>
            <button
              type="button"
              onClick={() => setCreatedBanner(null)}
              className="rounded-md p-1 text-zinc-300 hover:bg-white/10 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Total Registered Parts
          </p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">{totalParts}</p>
        </div>

        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Total Categories
          </p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">{totalCategories}</p>
        </div>

        <div className="rounded-md border border-white/15 bg-[#002929]/75 p-5 sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            ID Format Standard
          </p>
          <p className="mt-2 font-mono text-lg font-semibold text-[#b8c675]">
            PL-&#123;CODE&#125;-00001
          </p>
        </div>
      </section>

      {/* Search & Category Filter */}
      <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setLoading(true);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search by part name, Part ID (PL-BRG-00001), manufacturer, or model..."
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 pl-9 pr-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
            />
          </div>

          <select
            aria-label="Category filter"
            value={selectedCategory}
            onChange={(e) => {
              setLoading(true);
              setSelectedCategory(e.target.value);
            }}
            className="rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-xs font-medium text-zinc-100 outline-none focus:border-[#89964E]"
          >
            <option value="All">All Categories ({totalCategories})</option>
            {categories.map((cat) => (
              <option key={cat.category_code} value={cat.category_code}>
                {cat.category_name} ({cat.category_code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {listError && (
        <div
          role="alert"
          className="rounded-md border border-red-400/40 bg-red-950/70 px-4 py-3 text-xs font-medium text-red-200"
        >
          {listError}
        </div>
      )}

      {/* Catalogue Table */}
      <div className="overflow-x-auto rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-white/15 bg-[#002929]/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
            <tr>
              <th className="px-4 py-3">Unique Part ID</th>
              <th className="px-4 py-3">Part Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Manufacturer</th>
              <th className="px-4 py-3">Model Number</th>
              <th className="px-4 py-3">Identification Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-zinc-400">
                  Loading spare-part catalogue from SQLite...
                </td>
              </tr>
            ) : parts.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-zinc-400">
                  No spare parts match your search or category filter.
                </td>
              </tr>
            ) : (
              parts.map((part) => (
                <tr key={part.part_code} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#b8c675]">
                        {part.part_code}
                      </span>
                      {part.is_demo && (
                        <span className="rounded border border-white/15 bg-[#002929] px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                          Demo
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-zinc-100">{part.part_name}</td>
                  <td className="px-4 py-3 text-zinc-300">
                    {part.category_name} ({part.category_code})
                  </td>
                  <td className="px-4 py-3 text-zinc-200">
                    {part.manufacturer || <span className="text-zinc-500">Not specified</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-200">
                    {part.model_number || <span className="text-zinc-500">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE[part.identification_status] ??
                        'border-white/15 bg-[#002929] text-zinc-300'
                      }`}
                    >
                      {part.identification_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleViewDetails(part.part_code)}
                      disabled={detailsLoading}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-100 hover:bg-white/10 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-zinc-300" />
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Part Details Modal */}
      {selectedPart && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="w-full max-w-lg rounded-md border border-white/20 bg-[#001F1F] p-6 space-y-4 text-zinc-100">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#b8c675]">
                    {selectedPart.part_code}
                  </span>
                  {selectedPart.is_demo && (
                    <span className="rounded border border-white/15 bg-[#002929] px-2 py-0.5 text-[10px] font-medium text-zinc-300">
                      Demonstration Entry
                    </span>
                  )}
                </div>
                <h2 className="mt-1 text-lg font-semibold text-zinc-50">
                  {selectedPart.part_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                className="rounded-md p-1 text-zinc-400 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="divide-y divide-white/10 text-xs sm:text-sm">
              <div className="flex justify-between py-2 gap-4">
                <dt className="text-zinc-400 font-medium">Category</dt>
                <dd className="font-medium text-zinc-100 text-right">
                  {selectedPart.category_name} ({selectedPart.category_code})
                </dd>
              </div>
              <div className="flex justify-between py-2 gap-4">
                <dt className="text-zinc-400 font-medium">Manufacturer</dt>
                <dd className="font-medium text-zinc-100 text-right">
                  {selectedPart.manufacturer || 'Not specified'}
                </dd>
              </div>
              <div className="flex justify-between py-2 gap-4">
                <dt className="text-zinc-400 font-medium">Model Number</dt>
                <dd className="font-mono font-medium text-zinc-100 text-right">
                  {selectedPart.model_number || '—'}
                </dd>
              </div>
              <div className="flex justify-between py-2 gap-4">
                <dt className="text-zinc-400 font-medium">Manufacturer Part No.</dt>
                <dd className="font-mono font-medium text-zinc-100 text-right">
                  {selectedPart.manufacturer_part_number || '—'}
                </dd>
              </div>
              <div className="flex justify-between py-2 gap-4">
                <dt className="text-zinc-400 font-medium">Identification Status</dt>
                <dd className="font-medium text-zinc-100 text-right">
                  {selectedPart.identification_status}
                </dd>
              </div>
            </dl>

            <div className="rounded-md border border-white/15 bg-[#002929]/75 p-3.5 text-xs space-y-2">
              <div>
                <p className="font-semibold text-zinc-100">Description</p>
                <p className="mt-0.5 text-zinc-300">
                  {selectedPart.description || 'No description provided.'}
                </p>
              </div>
              <div>
                <p className="font-semibold text-zinc-100">Technical Specifications</p>
                <p className="mt-0.5 text-zinc-300">
                  {selectedPart.technical_specifications || 'No specifications provided.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                className="rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Part Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSubmitPart}
            className="w-full max-w-xl rounded-md border border-white/20 bg-[#001F1F] p-6 space-y-4 my-8 text-zinc-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-zinc-50">Register New Spare Part</h2>
                <p className="text-xs text-zinc-400">
                  Generates a unique sequential FindMyPart ID in SQLite (authentication required).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-md p-1 text-zinc-400 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-md border border-red-400/40 bg-red-950/70 px-3.5 py-2.5 text-xs font-medium text-red-200"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-zinc-300 space-y-1 sm:col-span-2">
                <span>Part Name *</span>
                <input
                  type="text"
                  value={form.part_name}
                  onChange={(e) => setForm({ ...form, part_name: e.target.value })}
                  placeholder="e.g., Deep Groove Ball Bearing 6206-2RS"
                  required
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Category *</span>
                <select
                  value={form.category_code}
                  onChange={(e) => setForm({ ...form, category_code: e.target.value })}
                  className="w-full rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                >
                  {categories.map((cat) => (
                    <option key={cat.category_code} value={cat.category_code}>
                      {cat.category_name} ({cat.category_code})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Manufacturer</span>
                <input
                  type="text"
                  value={form.manufacturer}
                  onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                  placeholder="e.g., SKF"
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Model Number</span>
                <input
                  type="text"
                  value={form.model_number}
                  onChange={(e) => setForm({ ...form, model_number: e.target.value })}
                  placeholder="e.g., 6206-2RS1"
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Manufacturer Part Number (MPN)</span>
                <input
                  type="text"
                  value={form.manufacturer_part_number}
                  onChange={(e) =>
                    setForm({ ...form, manufacturer_part_number: e.target.value })
                  }
                  placeholder="e.g., SKF-6206-2RS1"
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1 sm:col-span-2">
                <span>Description</span>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief component overview..."
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1 sm:col-span-2">
                <span>Technical Specifications</span>
                <textarea
                  rows={2}
                  value={form.technical_specifications}
                  onChange={(e) =>
                    setForm({ ...form, technical_specifications: e.target.value })
                  }
                  placeholder="e.g., Bore ID, OD, width, voltage, pressure rating..."
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1 sm:col-span-2">
                <span>Reference Image URL</span>
                <input
                  type="url"
                  value={form.reference_image_url}
                  onChange={(e) =>
                    setForm({ ...form, reference_image_url: e.target.value })
                  }
                  placeholder="https://example.com/part-reference.jpg"
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-md border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-100 hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Registering Part...' : 'Register Spare Part'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
