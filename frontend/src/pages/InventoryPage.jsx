import { useMemo, useState } from 'react';
import { Boxes, Plus, Search, Trash2, X } from 'lucide-react';

const STOCK_BADGE = {
  'In Stock': 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300',
  'Low Stock': 'border-amber-500/40 bg-amber-950/60 text-amber-300',
  'Out of Stock': 'border-red-500/40 bg-red-950/60 text-red-300',
};

export function InventoryPage({ inventory, onAddPart, onDeletePart }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'Mechanical / Bearings',
    manufacturer: '',
    modelNumber: '',
    qty: '10',
    price: '500',
  });
  const [formError, setFormError] = useState('');

  const filteredInventory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory
      .filter((item) => (categoryFilter === 'All' ? true : item.category === categoryFilter))
      .filter((item) =>
        availabilityFilter === 'All' ? true : item.status === availabilityFilter
      )
      .filter((item) =>
        !q
          ? true
          : item.id.toLowerCase().includes(q) ||
            item.name.toLowerCase().includes(q) ||
            item.manufacturer.toLowerCase().includes(q) ||
            item.modelNumber.toLowerCase().includes(q)
      );
  }, [inventory, searchQuery, categoryFilter, availabilityFilter]);

  const totalUnits = inventory.reduce((sum, item) => sum + item.qty, 0);
  const lowStockCount = inventory.filter(
    (item) => item.status === 'Low Stock' || item.status === 'Out of Stock'
  ).length;
  const totalValue = inventory.reduce((sum, item) => sum + item.qty * item.price, 0);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.manufacturer.trim() || !form.modelNumber.trim()) {
      setFormError('Part Name, Manufacturer, and Model Number are required.');
      return;
    }
    const qty = Number(form.qty);
    const price = Number(form.price);
    if (!Number.isFinite(qty) || qty < 0 || !Number.isFinite(price) || price <= 0) {
      setFormError('Enter a valid non-negative quantity and positive unit price.');
      return;
    }

    const status = qty === 0 ? 'Out of Stock' : qty <= 10 ? 'Low Stock' : 'In Stock';
    onAddPart({
      id: `PL-PRT-${String(100 + inventory.length + 1).padStart(5, '0')}`,
      name: form.name.trim(),
      category: form.category,
      manufacturer: form.manufacturer.trim(),
      modelNumber: form.modelNumber.trim(),
      qty,
      price,
      status,
      lastUpdated: new Date().toISOString().slice(0, 10),
    });

    setForm({
      name: '',
      category: 'Mechanical / Bearings',
      manufacturer: '',
      modelNumber: '',
      qty: '10',
      price: '500',
    });
    setFormError('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#001B1B]/80 text-[#b8c675]">
            <Boxes className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">My Inventory</h1>
            <p className="text-xs text-zinc-300">
              Demonstration inventory data until backend persistence is added.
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
          Add Part
        </button>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-4">
          <p className="text-xs font-medium text-zinc-400">Total Listed Parts (Demo)</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">{inventory.length}</p>
        </div>
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-4">
          <p className="text-xs font-medium text-zinc-400">Total Stock Units</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">{totalUnits}</p>
        </div>
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-4">
          <p className="text-xs font-medium text-zinc-400">Low / Out of Stock Alerts</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">{lowStockCount}</p>
        </div>
        <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-4">
          <p className="text-xs font-medium text-zinc-400">Estimated Stock Value</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">
            ₹{totalValue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Part ID, name, manufacturer, or model..."
            className="w-full rounded-md border border-white/15 bg-[#002929]/80 pl-9 pr-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
          />
        </div>

        <select
          aria-label="Category filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-xs font-medium text-zinc-100 outline-none focus:border-[#89964E]"
        >
          <option value="All">All Categories</option>
          <option value="Mechanical / Bearings">Mechanical / Bearings</option>
          <option value="Hydraulic & Pneumatic Valves">Hydraulic &amp; Pneumatic Valves</option>
          <option value="Industrial Sensors">Industrial Sensors</option>
          <option value="Industrial Motors">Industrial Motors</option>
          <option value="Conveyor Systems">Conveyor Systems</option>
        </select>

        <select
          aria-label="Availability filter"
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          className="rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-xs font-medium text-zinc-100 outline-none focus:border-[#89964E]"
        >
          <option value="All">All Stock Statuses</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-white/15 bg-[#002929]/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
            <tr>
              <th className="px-4 py-3">Part ID</th>
              <th className="px-4 py-3">Part Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Manufacturer</th>
              <th className="px-4 py-3">Model Number</th>
              <th className="px-4 py-3">Quantity</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock Status</th>
              <th className="px-4 py-3">Last Updated</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filteredInventory.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-sm text-zinc-400">
                  No inventory components match your current filters.
                </td>
              </tr>
            ) : (
              filteredInventory.map((row) => (
                <tr key={row.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#b8c675]">
                    {row.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-zinc-100">{row.name}</td>
                  <td className="px-4 py-3 text-zinc-300">{row.category}</td>
                  <td className="px-4 py-3 text-zinc-200">{row.manufacturer}</td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-200">
                    {row.modelNumber}
                  </td>
                  <td className="px-4 py-3 font-medium text-zinc-100">{row.qty}</td>
                  <td className="px-4 py-3 font-medium text-zinc-100">
                    ₹{row.price.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${
                        STOCK_BADGE[row.status] ??
                        'border-white/15 bg-[#002929] text-zinc-300'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-400">{row.lastUpdated}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onDeletePart(row.id)}
                      aria-label={`Remove ${row.name}`}
                      className="rounded-md p-1.5 text-zinc-400 hover:bg-red-950/60 hover:text-red-300 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Part Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-md border border-white/20 bg-[#001F1F] p-6 space-y-4 text-zinc-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-zinc-50">Add Spare Part (Demo)</h2>
                <p className="text-xs text-zinc-400">
                  List surplus or dealer stock to the demonstration inventory table.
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
              <p className="rounded-md border border-red-400/40 bg-red-950/70 px-3 py-2 text-xs font-medium text-red-200">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-zinc-300 space-y-1 sm:col-span-2">
                <span>Part Name *</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Tapered Roller Bearing"
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1 sm:col-span-2">
                <span>Category</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                >
                  <option value="Mechanical / Bearings">Mechanical / Bearings</option>
                  <option value="Hydraulic & Pneumatic Valves">
                    Hydraulic &amp; Pneumatic Valves
                  </option>
                  <option value="Industrial Sensors">Industrial Sensors</option>
                  <option value="Industrial Motors">Industrial Motors</option>
                  <option value="Conveyor Systems">Conveyor Systems</option>
                </select>
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Manufacturer *</span>
                <input
                  type="text"
                  value={form.manufacturer}
                  onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                  placeholder="e.g., SKF"
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Model Number *</span>
                <input
                  type="text"
                  value={form.modelNumber}
                  onChange={(e) => setForm({ ...form, modelNumber: e.target.value })}
                  placeholder="e.g., 30206-J2/Q"
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Quantity *</span>
                <input
                  type="number"
                  min="0"
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: e.target.value })}
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Unit Price (₹) *</span>
                <input
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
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
                className="rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] cursor-pointer"
              >
                Save to Demo Inventory
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
