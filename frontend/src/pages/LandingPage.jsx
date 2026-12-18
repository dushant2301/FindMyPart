import {
  ArrowRight,
  Building2,
  Camera,
  Check,
  Cpu,
  Factory,
  MapPin,
  Search,
  ShoppingCart,
  Store,
} from 'lucide-react';
import {
  BearingIllustration,
  BrandLogo,
  IndustrialPartIcon,
} from '../components/BrandMark';

const STEPS = [
  {
    num: '01',
    title: 'Capture',
    desc: 'Take a photograph of the required spare part.',
    icon: Camera,
  },
  {
    num: '02',
    title: 'Identify',
    desc: 'AI analyses the image and identifies the probable component.',
    icon: Cpu,
  },
  {
    num: '03',
    title: 'Discover',
    desc: 'Find nearby factories, dealers and suppliers with matching inventory.',
    icon: MapPin,
  },
  {
    num: '04',
    title: 'Connect',
    desc: 'Contact suppliers and send purchase requests.',
    icon: ShoppingCart,
  },
];

const WHO_WE_SERVE = [
  {
    title: 'Factory Teams',
    desc: 'Find spare parts quickly and restart production.',
    icon: Factory,
  },
  {
    title: 'SMEs',
    desc: 'Reduce downtime and discover locally available inventory.',
    icon: Building2,
  },
  {
    title: 'Dealers and Suppliers',
    desc: 'Increase product visibility and attract industrial customers.',
    icon: Store,
  },
];

const WHY_POINTS = [
  'AI-powered identification.',
  'Unique digital Part IDs.',
  'Nearby inventory discovery.',
  'Verified business profiles.',
  'Surplus inventory visibility.',
  'Faster industrial procurement.',
];

const INDUSTRIAL_OBJECTS = [
  { label: 'Ball Bearings', type: 'bearing' },
  { label: 'Industrial Sensors', type: 'sensor' },
  { label: 'Hydraulic Valves', type: 'valve' },
  { label: 'Mechanical Gears', type: 'gear' },
  { label: 'Conveyor Belts', type: 'conveyor' },
  { label: 'Industrial Motors', type: 'motor' },
];

export function LandingPage({ onEnterWorkspace, onOpenAuthModal, healthState }) {
  const isHealthy =
    healthState?.data?.backend === 'running' && healthState?.data?.database === 'connected';

  return (
    <div className="min-h-screen bg-transparent text-zinc-100">
      {/* Header */}
      <header className="border-b border-white/15 bg-[#001A1A]/75 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 gap-4">
          <BrandLogo />

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-300"
          >
            <a href="#home" className="hover:text-white transition-colors">
              Home
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#who-we-serve" className="hover:text-white transition-colors">
              For Factories
            </a>
            <a href="#who-we-serve" className="hover:text-white transition-colors">
              For Sellers
            </a>
            <a href="#why-findmypart" className="hover:text-white transition-colors">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenAuthModal('login')}
              className="rounded-md border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-100 hover:bg-white/10 transition-colors cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="border-b border-white/10 bg-transparent py-16 sm:py-24 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl space-y-6">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
              <span
                className={`h-2 w-2 rounded-full ${
                  healthState.loading
                    ? 'bg-zinc-400 animate-pulse'
                    : isHealthy
                    ? 'bg-emerald-400'
                    : 'bg-red-400'
                }`}
              />
              <span>
                {healthState.loading
                  ? 'Checking Flask API & SQLite status...'
                  : isHealthy
                  ? 'API Connected • SQLite Online'
                  : 'Backend Offline • UI Preview Mode'}
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12] text-zinc-50">
                Find your part. Keep your factory running.
              </h1>
              <p className="max-w-2xl text-base text-zinc-300 leading-relaxed">
                AI-powered industrial spare-part discovery. Identify components, discover nearby
                inventory, and connect directly with verified suppliers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onEnterWorkspace('find-part')}
                className="inline-flex items-center gap-2 rounded-md bg-[#89964E] px-5 py-2.5 text-sm font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4" strokeWidth={1.75} />
                Find My Part
              </button>
              <button
                type="button"
                onClick={() => onEnterWorkspace('suppliers')}
                className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-[#001B1B]/70 px-5 py-2.5 text-sm font-medium text-zinc-100 hover:bg-white/10 transition-colors cursor-pointer"
              >
                Explore Suppliers
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: How It Works */}
      <section id="how-it-works" className="border-b border-white/10 bg-[#001818]/55 py-16 px-6">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#b8c675]">
              4-Step Industrial Workflow
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100">
              How FindMyPart Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs divide-y sm:divide-y-0 sm:divide-x divide-white/15">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-zinc-400">{step.num}</span>
                    <Icon className="h-4 w-4 text-[#b8c675]" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-base font-semibold text-zinc-100">{step.title}</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Who We Serve */}
      <section id="who-we-serve" className="border-b border-white/10 bg-transparent py-16 px-6">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#b8c675]">
              Industrial B2B Network
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100">
              Who We Serve
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs divide-y md:divide-y-0 md:divide-x divide-white/15">
            {WHO_WE_SERVE.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="p-6 space-y-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-[#b8c675]">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-base font-semibold text-zinc-100">{card.title}</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Why FindMyPart */}
      <section id="why-findmypart" className="border-b border-white/10 bg-[#001818]/55 py-16 px-6">
        <div className="mx-auto max-w-6xl grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#b8c675]">
                Why FindMyPart
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100">
                Built to eliminate production downtime
              </h2>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Connect factory maintenance teams directly with nearby MIDC &amp; MIHAN stockists,
              manufacturers, and repair specialists.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 border border-white/15 rounded-md divide-y divide-white/15 bg-[#001B1B]/80 backdrop-blur-xs">
              {WHY_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2.5 px-3.5 py-3 text-xs sm:text-sm font-medium text-zinc-100"
                >
                  <Check className="h-4 w-4 shrink-0 text-[#b8c675]" strokeWidth={2} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {INDUSTRIAL_OBJECTS.map((obj) => (
              <div
                key={obj.label}
                className="flex flex-col items-start justify-between rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-4 space-y-3 text-zinc-100"
              >
                {obj.type === 'bearing' ? (
                  <BearingIllustration className="h-9 w-9" />
                ) : (
                  <IndustrialPartIcon type={obj.type} className="h-9 w-9 text-[#b8c675]" />
                )}
                <span className="text-xs font-medium text-zinc-200">{obj.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Call To Action */}
      <section className="bg-transparent py-16 px-6">
        <div className="mx-auto max-w-6xl rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
              The part you need might already be near you.
            </h2>
            <p className="text-sm text-zinc-300">
              Start searching local industrial stock or browse nearby suppliers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onEnterWorkspace('find-part')}
            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[#89964E] px-5 py-2.5 text-sm font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
          >
            Find My Part
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </section>
    </div>
  );
}
