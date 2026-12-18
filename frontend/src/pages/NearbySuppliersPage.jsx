import { useMemo, useState } from 'react';
import { Building2, Mail, MapPin, Phone, Search, Send, X } from 'lucide-react';

const VERIFICATION_STYLE = {
  'Demo Verified': 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300',
  'Pending Review': 'border-amber-500/40 bg-amber-950/60 text-amber-300',
  Unverified: 'border-white/15 bg-[#002929] text-zinc-300',
};

export function NearbySuppliersPage({ suppliers, activePart, onSendEnquiry }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [distanceFilter, setDistanceFilter] = useState(25);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [verificationFilter, setVerificationFilter] = useState('All');

  const [contactSupplier, setContactSupplier] = useState(null);
  const [enquirySupplier, setEnquirySupplier] = useState(null);
  const [enquiryQty, setEnquiryQty] = useState(10);
  const [enquiryNote, setEnquiryNote] = useState('');
  const [enquiryError, setEnquiryError] = useState('');

  const filteredSuppliers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return suppliers
      .filter((sup) => (locationFilter === 'All' ? true : sup.location === locationFilter))
      .filter((sup) => sup.distanceKm <= distanceFilter)
      .filter((sup) => (categoryFilter === 'All' ? true : sup.category === categoryFilter))
      .filter((sup) =>
        availabilityFilter === 'All' ? true : sup.availability === availabilityFilter
      )
      .filter((sup) =>
        verificationFilter === 'All' ? true : sup.verificationStatus === verificationFilter
      )
      .filter((sup) =>
        !q
          ? true
          : sup.name.toLowerCase().includes(q) ||
            sup.location.toLowerCase().includes(q) ||
            sup.availableInventory.toLowerCase().includes(q)
      )
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [
    suppliers,
    searchQuery,
    locationFilter,
    distanceFilter,
    categoryFilter,
    availabilityFilter,
    verificationFilter,
  ]);

  const handleSubmitEnquiry = (event) => {
    event.preventDefault();
    const numericQty = Number(enquiryQty);
    if (!Number.isFinite(numericQty) || numericQty < 1) {
      setEnquiryError('Quantity must be at least 1 unit.');
      return;
    }
    setEnquiryError('');
    onSendEnquiry({
      supplier: enquirySupplier,
      partName: activePart
        ? `${activePart.partName} (${activePart.modelNumber})`
        : 'Deep Groove Ball Bearing (6205-2RS)',
      qty: numericQty,
      note: enquiryNote.trim() || 'Urgent industrial line maintenance requirement.',
    });
    setEnquirySupplier(null);
    setEnquiryQty(10);
    setEnquiryNote('');
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#001B1B]/80 text-[#b8c675]">
            <MapPin className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">
              Nearby Suppliers
            </h1>
            <p className="text-xs text-zinc-300">
              {activePart
                ? `Matching context: ${activePart.partName} (${activePart.modelNumber})`
                : 'Discover nearby industrial stockists, dealers, and SMEs.'}
            </p>
          </div>
        </div>

        <span className="rounded-md border border-white/15 bg-[#001B1B]/80 px-3 py-1 text-xs font-medium text-zinc-300">
          Sample Nagpur Suppliers (Demonstration Data)
        </span>
      </header>

      {/* Search & Filters */}
      <div className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by supplier name, MIDC / MIHAN area, or spare part..."
            className="w-full rounded-md border border-white/15 bg-[#002929]/80 pl-9 pr-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs font-medium">
          <select
            aria-label="Location filter"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-zinc-100 outline-none focus:border-[#89964E]"
          >
            <option value="All">All Locations</option>
            <option value="MIDC, Hingna">MIDC, Hingna</option>
            <option value="MIHAN">MIHAN</option>
            <option value="Butibori MIDC">Butibori MIDC</option>
            <option value="Kalmeshwar MIDC">Kalmeshwar MIDC</option>
          </select>

          <select
            aria-label="Distance filter"
            value={distanceFilter}
            onChange={(e) => setDistanceFilter(Number(e.target.value))}
            className="rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-zinc-100 outline-none focus:border-[#89964E]"
          >
            <option value={5}>Within 5 km</option>
            <option value={10}>Within 10 km</option>
            <option value={25}>Within 25 km</option>
          </select>

          <select
            aria-label="Part category filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-zinc-100 outline-none focus:border-[#89964E]"
          >
            <option value="All">All Categories</option>
            <option value="Mechanical / Bearings">Mechanical / Bearings</option>
            <option value="Hydraulic & Pneumatic Valves">Hydraulic &amp; Pneumatic Valves</option>
            <option value="Industrial Sensors">Industrial Sensors</option>
          </select>

          <select
            aria-label="Availability filter"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-zinc-100 outline-none focus:border-[#89964E]"
          >
            <option value="All">All Availability</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
          </select>

          <select
            aria-label="Verification filter"
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
            className="rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-zinc-100 outline-none focus:border-[#89964E]"
          >
            <option value="All">All Verification</option>
            <option value="Demo Verified">Demo Verified</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Unverified">Unverified</option>
          </select>
        </div>
      </div>

      {/* Supplier Cards + Nagpur Map Placeholder */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          {filteredSuppliers.length === 0 ? (
            <div className="rounded-md border border-white/15 bg-[#001B1B]/80 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-zinc-100">No matching suppliers found</p>
              <p className="text-xs text-zinc-400">
                Try clearing one of your filters or increasing the search distance.
              </p>
            </div>
          ) : (
            filteredSuppliers.map((sup) => (
              <div
                key={sup.id}
                className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-4 hover:border-[#89964E]/60 transition-colors space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/15 bg-[#002929]/75 text-[#b8c675]">
                      <Building2 className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-zinc-100">{sup.name}</h2>
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                            VERIFICATION_STYLE[sup.verificationStatus] ??
                            'border-white/15 bg-[#002929] text-zinc-300'
                          }`}
                        >
                          {sup.verificationStatus}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400">
                        {sup.businessType} &bull; {sup.distanceKm} km &bull; {sup.location}
                      </p>
                      <p className="text-xs text-zinc-200">
                        <span className="font-medium text-zinc-400">Available Inventory:</span>{' '}
                        {sup.availableInventory}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <span className="text-xs font-semibold text-zinc-100">
                    Indicative Price: ₹{sup.price}/pc &bull; {sup.availability}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setContactSupplier(sup)}
                      className="rounded-md border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-100 hover:bg-white/10 cursor-pointer"
                    >
                      Contact
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEnquiryError('');
                        setEnquirySupplier(sup);
                      }}
                      className="rounded-md bg-[#89964E] px-3.5 py-1.5 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] cursor-pointer"
                    >
                      Send Enquiry
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Map Placeholder */}
        <div className="lg:col-span-5">
          <div className="relative h-80 lg:h-full min-h-[340px] overflow-hidden rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs">
            <div className="absolute left-3 top-3 z-10 rounded border border-white/15 bg-[#002929]/90 px-2.5 py-1 text-[11px] font-medium text-zinc-200">
              Nagpur MIDC / MIHAN Map Placeholder (Demo)
            </div>

            <svg className="absolute inset-0 h-full w-full opacity-35" aria-hidden="true">
              <path d="M0 95 Q180 130 420 75" stroke="#89964E" strokeWidth="3" fill="none" />
              <path d="M95 0 Q145 170 115 380" stroke="#89964E" strokeWidth="3" fill="none" />
              <path d="M0 245 Q220 205 420 270" stroke="#89964E" strokeWidth="3" fill="none" />
              <path d="M250 0 Q270 190 300 380" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="2" fill="none" />
            </svg>

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="h-40 w-40 rounded-full border border-[#89964E]/30 bg-[#89964E]/5 flex items-center justify-center">
                <div className="h-24 w-24 rounded-full border border-[#89964E]/45 bg-[#89964E]/10 flex items-center justify-center">
                  <div className="h-3 w-3 rounded-full bg-[#89964E] ring-2 ring-[#001B1B]" />
                </div>
              </div>
            </div>

            {filteredSuppliers.map((sup) => (
              <button
                key={sup.id}
                type="button"
                onClick={() => setContactSupplier(sup)}
                style={{ top: sup.mapPos.top, left: sup.mapPos.left }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                title={sup.name}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#89964E] text-[#001A1A] ring-2 ring-[#001B1B] group-hover:bg-[#9AA85A] transition-colors">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <span className="mt-1 block whitespace-nowrap rounded border border-white/15 bg-[#001F1F]/95 px-1.5 py-0.5 text-[10px] font-medium text-zinc-100">
                  {sup.location}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Supplier Modal */}
      {contactSupplier && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-white/20 bg-[#001F1F] p-6 space-y-4 text-zinc-100">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-zinc-50">{contactSupplier.name}</h3>
                <p className="text-xs text-zinc-400">
                  {contactSupplier.businessType} &bull; {contactSupplier.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactSupplier(null)}
                className="rounded-md p-1 text-zinc-400 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-md border border-white/15 bg-[#002929]/75 p-4 space-y-2.5 text-xs">
              <p className="flex items-center gap-2 font-medium text-zinc-100">
                <Phone className="h-4 w-4 text-[#b8c675]" strokeWidth={1.75} />
                {contactSupplier.phone} (Sample Contact)
              </p>
              <p className="flex items-center gap-2 font-medium text-zinc-100">
                <Mail className="h-4 w-4 text-[#b8c675]" strokeWidth={1.75} />
                {contactSupplier.email}
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setContactSupplier(null)}
                className="rounded-md border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-100 hover:bg-white/10 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const sup = contactSupplier;
                  setContactSupplier(null);
                  setEnquirySupplier(sup);
                }}
                className="rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] cursor-pointer"
              >
                Send Enquiry Instead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Enquiry Modal */}
      {enquirySupplier && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <form
            onSubmit={handleSubmitEnquiry}
            className="w-full max-w-md rounded-md border border-white/20 bg-[#001F1F] p-6 space-y-4 text-zinc-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-zinc-50">Send Purchase Enquiry</h3>
                <p className="text-xs text-zinc-400">{enquirySupplier.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEnquirySupplier(null)}
                className="rounded-md p-1 text-zinc-400 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {enquiryError && (
              <p className="rounded-md border border-red-400/40 bg-red-950/70 px-3 py-2 text-xs font-medium text-red-200">
                {enquiryError}
              </p>
            )}

            <label className="block text-xs font-medium text-zinc-300 space-y-1">
              <span>Quantity Required</span>
              <input
                type="number"
                min="1"
                value={enquiryQty}
                onChange={(e) => setEnquiryQty(e.target.value)}
                required
                className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-300 space-y-1">
              <span>Factory Procurement Note</span>
              <textarea
                rows={3}
                value={enquiryNote}
                onChange={(e) => setEnquiryNote(e.target.value)}
                placeholder="Specify urgent pickup or shaft/voltage tolerance notes..."
                className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#89964E]"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEnquirySupplier(null)}
                className="rounded-md border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-100 hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Submit Enquiry (Demo)
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
