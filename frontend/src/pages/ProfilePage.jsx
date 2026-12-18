import { useState } from 'react';
import { Building2, CheckCircle2, Save, User } from 'lucide-react';
import { useFindMyPartAuth } from '../context/authContextObject';

export function ProfilePage() {
  const { localUser, saveUserProfile, saveBusinessProfile } = useFindMyPartAuth();

  const [personalForm, setPersonalForm] = useState(() => ({
    name: localUser?.name || localUser?.full_name || '',
    email: localUser?.email || '',
    phone_number: localUser?.phone_number || '',
    can_buy: Boolean(localUser?.can_buy),
    can_sell: Boolean(localUser?.can_sell),
  }));

  const [businessForm, setBusinessForm] = useState(() => ({
    business_name: localUser?.business_profile?.business_name || '',
    business_type: localUser?.business_profile?.business_type || '',
    address: localUser?.business_profile?.address || '',
    city: localUser?.business_profile?.city || '',
    state: localUser?.business_profile?.state || '',
    industrial_area: localUser?.business_profile?.industrial_area || '',
    pincode: localUser?.business_profile?.pincode || '',
    gstin: localUser?.business_profile?.gstin || '',
    udyam_number: localUser?.business_profile?.udyam_number || '',
  }));

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSaveAll = async (event) => {
    event.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    if (!personalForm.can_buy && !personalForm.can_sell) {
      setErrorMsg('At least one business capability (Buyer or Seller) must stay enabled.');
      return;
    }

    setSaving(true);
    try {
      await saveUserProfile(personalForm);
      if (
        businessForm.business_name.trim() ||
        businessForm.address.trim() ||
        businessForm.city.trim() ||
        businessForm.industrial_area.trim()
      ) {
        await saveBusinessProfile(businessForm);
      }
      setStatusMsg('Profile and business details saved to SQLite.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#001B1B]/80 text-[#b8c675]">
            <User className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">
              User &amp; Business Profile
            </h1>
            <p className="text-xs text-zinc-300">
              User ID: <span className="font-mono font-medium text-zinc-100">{localUser?.user_id}</span>{' '}
              &bull; Role:{' '}
              <strong className="uppercase font-medium text-[#b8c675]">
                {(localUser?.role || localUser?.account_type || '').replace('_', ' ')}
              </strong>
            </p>
          </div>
        </div>
      </header>

      <form onSubmit={handleSaveAll} className="space-y-6">
        {errorMsg && (
          <div className="rounded-md border border-red-400/40 bg-red-950/70 px-4 py-3 text-xs font-medium text-red-200">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-950/60 px-4 py-3 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {statusMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Personal & Capabilities */}
          <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Personal Details &amp; Capabilities
            </h2>
            <label className="block text-xs font-medium text-zinc-300 space-y-1">
              <span>Full Name</span>
              <input
                type="text"
                value={personalForm.name}
                onChange={(e) =>
                  setPersonalForm({ ...personalForm, name: e.target.value })
                }
                className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-300 space-y-1">
              <span>Email</span>
              <input
                type="email"
                value={personalForm.email}
                onChange={(e) => setPersonalForm({ ...personalForm, email: e.target.value })}
                className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-300 space-y-1">
              <span>Phone Number</span>
              <input
                type="text"
                value={personalForm.phone_number}
                onChange={(e) =>
                  setPersonalForm({ ...personalForm, phone_number: e.target.value })
                }
                className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
              />
            </label>

            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-zinc-300">Active B2B Capabilities</p>
              <label className="flex items-center justify-between rounded-md border border-white/15 bg-[#002929]/75 px-4 py-2.5 text-xs font-medium text-zinc-100 cursor-pointer">
                <span>Buyer (can_buy)</span>
                <input
                  type="checkbox"
                  checked={personalForm.can_buy}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, can_buy: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-[#89964E]"
                />
              </label>
              <label className="flex items-center justify-between rounded-md border border-white/15 bg-[#002929]/75 px-4 py-2.5 text-xs font-medium text-zinc-100 cursor-pointer">
                <span>Seller / Supplier (can_sell)</span>
                <input
                  type="checkbox"
                  checked={personalForm.can_sell}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, can_sell: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-[#89964E]"
                />
              </label>
            </div>
          </section>

          {/* Business Details */}
          <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#b8c675]" strokeWidth={1.75} />
              <h2 className="text-sm font-semibold text-zinc-100">Business Details</h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-zinc-300 space-y-1 sm:col-span-2">
                <span>Business Name</span>
                <input
                  type="text"
                  value={businessForm.business_name}
                  onChange={(e) =>
                    setBusinessForm({ ...businessForm, business_name: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-300 space-y-1 sm:col-span-2">
                <span>Address</span>
                <input
                  type="text"
                  value={businessForm.address}
                  onChange={(e) =>
                    setBusinessForm({ ...businessForm, address: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Industrial Area</span>
                <input
                  type="text"
                  value={businessForm.industrial_area}
                  onChange={(e) =>
                    setBusinessForm({ ...businessForm, industrial_area: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>City</span>
                <input
                  type="text"
                  value={businessForm.city}
                  onChange={(e) => setBusinessForm({ ...businessForm, city: e.target.value })}
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>State</span>
                <input
                  type="text"
                  value={businessForm.state}
                  onChange={(e) => setBusinessForm({ ...businessForm, state: e.target.value })}
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>PIN Code</span>
                <input
                  type="text"
                  value={businessForm.pincode}
                  onChange={(e) =>
                    setBusinessForm({ ...businessForm, pincode: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>GSTIN (Unverified)</span>
                <input
                  type="text"
                  value={businessForm.gstin}
                  onChange={(e) =>
                    setBusinessForm({ ...businessForm, gstin: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-300 space-y-1">
                <span>Udyam Number (Unverified)</span>
                <input
                  type="text"
                  value={businessForm.udyam_number}
                  onChange={(e) =>
                    setBusinessForm({ ...businessForm, udyam_number: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
                />
              </label>
            </div>
          </section>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-[#89964E] px-5 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" strokeWidth={1.75} />
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
