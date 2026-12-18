import {
  BarChart3,
  Boxes,
  ClipboardList,
  Database,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MapPin,
  Search,
  Settings,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useFindMyPartAuth } from '../context/authContextObject';
import { BrandLogo } from './BrandMark';

export function Sidebar({
  activeView,
  onNavigate,
  onOpenLanding,
  onLoggedOut,
  healthState,
  mobileOpen,
  onCloseMobile,
}) {
  const { localUser, permissions, signOut } = useFindMyPartAuth();
  const isHealthy =
    healthState?.data?.backend === 'running' && healthState?.data?.database === 'connected';

  const accountType = permissions?.role || permissions?.account_type || 'factory';
  const requestsLabel =
    accountType === 'dealer_supplier' || accountType === 'supplier'
      ? 'Customer Enquiries'
      : accountType === 'repair_shop'
      ? 'Customer Requests'
      : 'My Requests';

  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'catalogue', label: 'Part Catalogue', icon: Database },
    { id: 'find-part', label: 'Find My Part', icon: Search },
    { id: 'suppliers', label: 'Nearby Suppliers', icon: MapPin },
    { id: 'inventory', label: 'My Inventory', icon: Boxes },
    { id: 'requests', label: requestsLabel, icon: ClipboardList },
    { id: 'profile', label: 'Business Profile', icon: User },
    { id: 'verification', label: 'Verification', icon: ShieldCheck },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const allowedSet = new Set(permissions?.allowed_views || ['dashboard', 'profile']);
  const visibleNavItems = allNavItems.filter((item) => allowedSet.has(item.id));

  const displayName = localUser?.name || localUser?.full_name || localUser?.user_id || 'User';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';

  const handleNavClick = (id) => {
    onNavigate(id);
    if (onCloseMobile) onCloseMobile();
  };

  const handleLogout = async () => {
    await signOut();
    if (onLoggedOut) onLoggedOut();
  };

  return (
    <>
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 border-r border-white/15 bg-[#001A1A]/90 backdrop-blur-xs text-zinc-100 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/15">
            <BrandLogo />
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="rounded-md p-1 text-zinc-300 hover:bg-white/10 lg:hidden cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="p-3 space-y-0.5" aria-label="Role-based workspace navigation">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#89964E] text-[#001A1A] font-semibold'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3.5 space-y-2.5 border-t border-white/15">
          <div className="rounded-md border border-white/15 bg-[#002929]/75 px-3 py-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-zinc-300 font-medium">Flask &amp; SQLite</span>
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  healthState.loading
                    ? 'text-zinc-400'
                    : isHealthy
                    ? 'text-emerald-400'
                    : 'text-red-400'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    healthState.loading
                      ? 'bg-zinc-400 animate-pulse'
                      : isHealthy
                      ? 'bg-emerald-400'
                      : 'bg-red-400'
                  }`}
                />
                {healthState.loading ? 'Checking' : isHealthy ? 'Connected' : 'Offline'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-md border border-white/15 bg-white/5 p-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#89964E] text-[11px] font-semibold text-[#001A1A]">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-zinc-100">{displayName}</p>
              <p className="truncate text-[11px] text-zinc-400">
                <span className="font-mono">{localUser?.user_id}</span> &bull;{' '}
                <span className="capitalize">{accountType.replace('_', ' ')}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenLanding}
              className="flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-zinc-100 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5 text-zinc-300" />
              Landing
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
