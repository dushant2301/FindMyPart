import { useState } from 'react';
import { CheckCircle2, Save, Settings } from 'lucide-react';

export function SettingsPage() {
  const [settings, setSettings] = useState({
    businessName: 'AutoLine Precision Industries Pvt. Ltd.',
    businessType: 'Small & Medium Manufacturer',
    gstNumber: '27AAACA1234A1Z5 (Demo)',
    fullName: 'Varun Deshmukh',
    roleTitle: 'Plant Maintenance Lead',
    addressLine: 'Plot C-42, Hingna MIDC Industrial Estate',
    city: 'Nagpur',
    state: 'Maharashtra',
    pincode: '440016',
    email: 'varun.maintenance@autoline.example',
    phone: '+91 98220 00112',
    emailAlerts: true,
    smsUrgentAlerts: true,
    surplusVisibility: true,
    searchRadiusKm: '10',
  });
  const [savedMessage, setSavedMessage] = useState('');
  const [formError, setFormError] = useState('');

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
    setSavedMessage('');
  };

  const handleSave = (event) => {
    event.preventDefault();
    if (!settings.businessName.trim() || !settings.fullName.trim() || !settings.email.trim()) {
      setFormError('Business Name, Full Name, and Contact Email are required.');
      return;
    }
    setFormError('');
    setSavedMessage('Settings saved locally (Demonstration UI state).');
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#001B1B]/80 text-[#b8c675]">
            <Settings className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">Settings</h1>
            <p className="text-xs text-zinc-300">
              Manage your factory profile, address, notifications, and account preferences.
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
        >
          <Save className="h-4 w-4" strokeWidth={1.75} />
          Save Changes
        </button>
      </header>

      {formError && (
        <div className="rounded-md border border-red-400/40 bg-red-950/70 px-4 py-3 text-xs font-medium text-red-200">
          {formError}
        </div>
      )}

      {savedMessage && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-950/60 px-4 py-3 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {savedMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Business Profile */}
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-100">Business Profile</h2>
          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Business Name *</span>
            <input
              type="text"
              value={settings.businessName}
              onChange={(e) => handleChange('businessName', e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            />
          </label>
          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Organization Type</span>
            <select
              value={settings.businessType}
              onChange={(e) => handleChange('businessType', e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            >
              <option value="Small & Medium Manufacturer">Small &amp; Medium Manufacturer</option>
              <option value="Factory Maintenance Team">Factory Maintenance Team</option>
              <option value="Dealer / Spare-Part Supplier">Dealer / Spare-Part Supplier</option>
              <option value="Industrial Repair Shop">Industrial Repair Shop</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>GSTIN Reference (Demo)</span>
            <input
              type="text"
              value={settings.gstNumber}
              onChange={(e) => handleChange('gstNumber', e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            />
          </label>
        </section>

        {/* Personal Information */}
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-100">Personal Information</h2>
          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Full Name *</span>
            <input
              type="text"
              value={settings.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            />
          </label>
          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Department / Role</span>
            <input
              type="text"
              value={settings.roleTitle}
              onChange={(e) => handleChange('roleTitle', e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            />
          </label>
        </section>

        {/* Business Address */}
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-100">Business Address</h2>
          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Industrial Plot / Street</span>
            <input
              type="text"
              value={settings.addressLine}
              onChange={(e) => handleChange('addressLine', e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="block text-xs font-medium text-zinc-300 space-y-1">
              <span>City</span>
              <input
                type="text"
                value={settings.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-300 space-y-1">
              <span>State</span>
              <input
                type="text"
                value={settings.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-300 space-y-1">
              <span>PIN Code</span>
              <input
                type="text"
                value={settings.pincode}
                onChange={(e) => handleChange('pincode', e.target.value)}
                className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
              />
            </label>
          </div>
        </section>

        {/* Contact Information */}
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-100">Contact Information</h2>
          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Procurement Email *</span>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            />
          </label>
          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Plant Phone Number</span>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#002929]/80 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            />
          </label>
        </section>

        {/* Notification Preferences */}
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-3">
          <h2 className="text-sm font-semibold text-zinc-100">Notification Preferences</h2>
          <label className="flex items-center justify-between rounded-md border border-white/15 bg-[#002929]/75 px-4 py-3 text-xs font-medium text-zinc-100 cursor-pointer">
            <span>Email alerts for supplier responses</span>
            <input
              type="checkbox"
              checked={settings.emailAlerts}
              onChange={(e) => handleChange('emailAlerts', e.target.checked)}
              className="h-4 w-4 rounded accent-[#89964E]"
            />
          </label>
          <label className="flex items-center justify-between rounded-md border border-white/15 bg-[#002929]/75 px-4 py-3 text-xs font-medium text-zinc-100 cursor-pointer">
            <span>SMS alerts for urgent breakdown enquiries</span>
            <input
              type="checkbox"
              checked={settings.smsUrgentAlerts}
              onChange={(e) => handleChange('smsUrgentAlerts', e.target.checked)}
              className="h-4 w-4 rounded accent-[#89964E]"
            />
          </label>
        </section>

        {/* Account Settings */}
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-100">Account Settings</h2>
          <label className="flex items-center justify-between rounded-md border border-white/15 bg-[#002929]/75 px-4 py-3 text-xs font-medium text-zinc-100 cursor-pointer">
            <span>List surplus factory inventory to nearby buyers</span>
            <input
              type="checkbox"
              checked={settings.surplusVisibility}
              onChange={(e) => handleChange('surplusVisibility', e.target.checked)}
              className="h-4 w-4 rounded accent-[#89964E]"
            />
          </label>
          <label className="block text-xs font-medium text-zinc-300 space-y-1">
            <span>Default Discovery Radius</span>
            <select
              value={settings.searchRadiusKm}
              onChange={(e) => handleChange('searchRadiusKm', e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#002929] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#89964E]"
            >
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="25">Within 25 km</option>
            </select>
          </label>
        </section>
      </div>
    </form>
  );
}
