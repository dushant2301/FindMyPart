import { useCallback, useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { BrandLogo } from './components/BrandMark';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Sidebar } from './components/Sidebar';
import { useFindMyPartAuth } from './context/authContextObject';
import {
  DEMO_PART_PRESETS,
  INITIAL_INVENTORY,
  INITIAL_REQUESTS,
  INITIAL_SUPPLIERS,
} from './data/mockData';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DashboardPage } from './pages/DashboardPage';
import { FindPartPage } from './pages/FindPartPage';
import { InventoryPage } from './pages/InventoryPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { NearbySuppliersPage } from './pages/NearbySuppliersPage';
import { PartCataloguePage } from './pages/PartCataloguePage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { RequestsPage } from './pages/RequestsPage';
import { SettingsPage } from './pages/SettingsPage';
import { VerificationPage } from './pages/VerificationPage';
import { API_BASE_URL, fetchHealthStatus } from './services/api';

const SURFACE_PATHS = {
  landing: '/',
  login: '/login',
  register: '/register',
  workspace: '/dashboard',
};

function surfaceFromPathname(pathname) {
  if (pathname === '/login') return 'login';
  if (pathname === '/register') return 'register';
  if (pathname === '/dashboard' || pathname.startsWith('/workspace')) return 'workspace';
  return 'landing';
}

function App() {
  const { isLoaded, authLoading, isSignedIn, localUser, sessionExpired } = useFindMyPartAuth();

  // 'landing' | 'login' | 'register' | 'workspace'
  const [surface, setSurface] = useState(() =>
    surfaceFromPathname(window.location.pathname)
  );
  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activePart, setActivePart] = useState(DEMO_PART_PRESETS[0]);
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [toast, setToast] = useState('');

  // Live Flask + SQLite health connection (public endpoint)
  const [healthState, setHealthState] = useState({
    loading: true,
    error: '',
    data: null,
  });
  const [refreshCount, setRefreshCount] = useState(0);

  const navigateSurface = useCallback((nextSurface, targetView) => {
    if (targetView) setActiveView(targetView);
    setSurface(nextSurface);
    const nextPath = SURFACE_PATHS[nextSurface] || '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setSurface(surfaceFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchHealthStatus(controller.signal)
      .then((result) => {
        setHealthState({
          loading: false,
          error: '',
          data: result.data,
        });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setHealthState({
          loading: false,
          error: `Unable to reach the FindMyPart backend at ${API_BASE_URL}. Please ensure the Flask server is running.`,
          data: null,
        });
      });

    return () => controller.abort();
  }, [refreshCount]);

  // Keep URL synced when redirecting unauthenticated workspace visits to /login
  useEffect(() => {
    if (isLoaded && !authLoading && !isSignedIn && surface === 'workspace') {
      if (window.location.pathname !== '/login') {
        window.history.replaceState({}, '', '/login');
      }
    }
  }, [isLoaded, authLoading, isSignedIn, surface]);

  // Derive effective surface so signed-in users seamlessly transition out of auth pages
  // and unauthenticated users accessing workspace are directed to login
  const effectiveSurface =
    isSignedIn && (surface === 'login' || surface === 'register')
      ? 'workspace'
      : isLoaded && !authLoading && !isSignedIn && surface === 'workspace'
      ? 'login'
      : surface;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleRetryHealth = () => {
    setHealthState((prev) => ({ ...prev, loading: true, error: '' }));
    setRefreshCount((count) => count + 1);
  };

  const handleEnterWorkspace = (targetView = 'dashboard') => {
    setActiveView(targetView);
    setMobileMenuOpen(false);
    if (!isSignedIn) {
      navigateSurface('login');
      return;
    }
    navigateSurface('workspace', targetView);
  };

  const handleFindSuppliers = (part) => {
    setActivePart(part);
    setActiveView('suppliers');
  };

  const handleAddPart = (newPart) => {
    setInventory((prev) => [newPart, ...prev]);
    showToast(`Added ${newPart.name} to demonstration inventory.`);
  };

  const handleDeletePart = (partId) => {
    setInventory((prev) => prev.filter((item) => item.id !== partId));
    showToast(`Removed ${partId} from demonstration inventory.`);
  };

  const handleSendEnquiry = ({ supplier, partName, qty, note }) => {
    const nextId = `REQ-${1043 + requests.length}`;
    const newReq = {
      id: nextId,
      partName,
      qty,
      factory: localUser?.business_profile?.business_name || 'FindMyPart Factory Unit',
      supplier: supplier.name,
      date: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      note,
    };
    setRequests((prev) => [newReq, ...prev]);
    showToast(`Enquiry ${nextId} created in demonstration requests.`);
    setActiveView('requests');
  };

  return (
    <div className="relative min-h-screen bg-transparent text-zinc-100">
      {effectiveSurface === 'landing' && (
        <LandingPage
          onEnterWorkspace={handleEnterWorkspace}
          onOpenAuthModal={(mode) =>
            navigateSurface(mode === 'signup' ? 'register' : 'login')
          }
          healthState={healthState}
        />
      )}

      {effectiveSurface === 'login' && (
        <LoginPage
          onBackToLanding={() => navigateSurface('landing')}
          onGoRegister={() => navigateSurface('register')}
          onLoginSuccess={() => navigateSurface('workspace', activeView || 'dashboard')}
          sessionExpired={sessionExpired}
        />
      )}

      {effectiveSurface === 'register' && (
        <RegisterPage
          onBackToLanding={() => navigateSurface('landing')}
          onGoLogin={() => navigateSurface('login')}
          onRegisterSuccess={() => navigateSurface('workspace', 'dashboard')}
        />
      )}

      {effectiveSurface === 'workspace' && (
        <ProtectedRoute
          onRequireLogin={() => navigateSurface('login')}
          onFallbackDashboard={() => setActiveView('dashboard')}
        >
          <div className="flex min-h-screen flex-col lg:flex-row">
            <div className="flex items-center justify-between border-b border-white/15 bg-[#001A1A]/90 backdrop-blur-xs px-4 py-3 text-zinc-100 lg:hidden">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-md p-2 text-zinc-300 hover:bg-white/10 cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>

            <Sidebar
              activeView={activeView}
              onNavigate={setActiveView}
              onOpenLanding={() => navigateSurface('landing')}
              onLoggedOut={() => navigateSurface('login')}
              healthState={healthState}
              mobileOpen={mobileMenuOpen}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />

            <main className="flex-1 p-5 sm:p-6 lg:p-8 overflow-y-auto">
              <div className="mx-auto max-w-6xl">
                <ProtectedRoute
                  requiredView={activeView}
                  onRequireLogin={() => navigateSurface('login')}
                  onFallbackDashboard={() => setActiveView('dashboard')}
                >
                  {activeView === 'dashboard' && (
                    <DashboardPage
                      onNavigate={setActiveView}
                      inventory={inventory}
                      suppliers={INITIAL_SUPPLIERS}
                      requests={requests}
                      healthState={healthState}
                      onRetryHealth={handleRetryHealth}
                    />
                  )}
                  {activeView === 'catalogue' && <PartCataloguePage />}
                  {activeView === 'find-part' && (
                    <FindPartPage onFindSuppliers={handleFindSuppliers} />
                  )}
                  {activeView === 'suppliers' && (
                    <NearbySuppliersPage
                      suppliers={INITIAL_SUPPLIERS}
                      activePart={activePart}
                      onSendEnquiry={handleSendEnquiry}
                    />
                  )}
                  {activeView === 'inventory' && (
                    <InventoryPage
                      inventory={inventory}
                      onAddPart={handleAddPart}
                      onDeletePart={handleDeletePart}
                    />
                  )}
                  {activeView === 'requests' && <RequestsPage requests={requests} />}
                  {activeView === 'profile' && (
                    <ProfilePage key={localUser?.id || 'profile'} />
                  )}
                  {activeView === 'verification' && <VerificationPage />}
                  {activeView === 'analytics' && (
                    <AnalyticsPage
                      inventoryCount={inventory.length}
                      requestsCount={requests.length}
                    />
                  )}
                  {activeView === 'settings' && <SettingsPage />}
                </ProtectedRoute>
              </div>
            </main>
          </div>
        </ProtectedRoute>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-md border border-[#89964E]/50 bg-[#001A1A]/95 px-4 py-2.5 text-xs font-medium text-zinc-100"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
