import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon, type IconName } from '../components/Icon';
import { Logo } from '../components/Logo';
import { type Role, useAuth } from '../store/auth';

export interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  roles: Role[];
  group?: 'primary' | 'catalog' | 'admin';
}

const all: Role[] = ['admin', 'manager', 'cashier'];
const staff: Role[] = ['admin', 'manager'];

export const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', roles: all, group: 'primary' },
  { to: '/sell', label: 'Sell', icon: 'cart', roles: all, group: 'primary' },
  { to: '/shift', label: 'Shift', icon: 'clock', roles: all, group: 'primary' },
  { to: '/bills', label: 'Bills & Returns', icon: 'receipt', roles: all, group: 'primary' },
  { to: '/orders', label: 'Online Orders', icon: 'globe', roles: staff, group: 'primary' },
  { to: '/customers', label: 'Customers', icon: 'users', roles: all, group: 'primary' },
  { to: '/products', label: 'Products', icon: 'box', roles: staff, group: 'catalog' },
  { to: '/catalog', label: 'Catalog', icon: 'tag', roles: staff, group: 'catalog' },
  { to: '/inventory', label: 'Inventory', icon: 'layers', roles: staff, group: 'catalog' },
  { to: '/labels', label: 'Barcode Labels', icon: 'printer', roles: staff, group: 'catalog' },
  { to: '/purchasing', label: 'Purchasing', icon: 'truck', roles: staff, group: 'catalog' },
  { to: '/reports', label: 'Reports', icon: 'chart', roles: staff, group: 'admin' },
  { to: '/staff', label: 'Staff', icon: 'shield', roles: ['admin'], group: 'admin' },
  { to: '/audit-logs', label: 'Audit Log', icon: 'clock', roles: ['admin'], group: 'admin' },
];

function DropdownMenu({
  label,
  icon,
  items,
}: {
  label: string;
  icon: IconName;
  items: NavItem[];
}) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const ref = useRef<HTMLDivElement>(null);

  const hasActive = items.some((i) => pathname === i.to || (i.to !== '/' && pathname.startsWith(i.to)));

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (items.length === 0) return null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
          hasActive
            ? 'bg-wine text-cream shadow-md shadow-wine/25'
            : 'text-wine/85 hover:bg-rose/35 hover:text-wine'
        }`}
      >
        <Icon name={icon} className="h-4 w-4" />
        <span>{label}</span>
        <svg className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="pop-in absolute left-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-rose/60 bg-white p-1.5 shadow-[var(--shadow-pop)]">
          {items.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-wine text-cream' : 'text-wine hover:bg-paper'
                }`
              }
            >
              <Icon name={n.icon} className="h-4 w-4" />
              {n.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = navItems.filter((n) => user && n.roles.includes(user.role));
  const primaryItems = items.filter((n) => n.group === 'primary');
  const catalogItems = items.filter((n) => n.group === 'catalog');
  const adminItems = items.filter((n) => n.group === 'admin');

  const initials = (user?.name ?? 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-paper">
      {/* Modern Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-gold/30 bg-white/80 shadow-[0_8px_24px_-18px_rgb(59_30_84/0.45)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          {/* Brand + Mobile Trigger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-rose/60 p-2 text-wine hover:bg-paper lg:hidden"
              aria-label="Open menu"
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <NavLink to="/" className="shrink-0">
              <Logo />
            </NavLink>
          </div>

          {/* Desktop Pill Navigation */}
          <nav className="hidden items-center gap-1 rounded-2xl border border-rose/60 bg-cream/80 p-1 lg:flex">
            {primaryItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-wine text-cream shadow-md shadow-wine/25'
                      : 'text-wine/85 hover:bg-rose/35 hover:text-wine'
                  }`
                }
              >
                <Icon name={n.icon} className="h-4 w-4" />
                <span>{n.label}</span>
              </NavLink>
            ))}

            <DropdownMenu label="Store" icon="box" items={catalogItems} />
            <DropdownMenu label="Manage" icon="chart" items={adminItems} />
          </nav>

          {/* User Profile & Sign Out */}
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2.5 rounded-full border border-rose/60 bg-paper/70 py-1 pl-1.5 pr-3.5 sm:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-wine to-mauve text-xs font-semibold text-cream ring-2 ring-gold/50">
                {initials}
              </span>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-wine">{user?.name}</div>
                <div className="text-[10px] font-medium capitalize text-mauve">{user?.role}</div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Log out"
              className="flex items-center gap-1.5 rounded-xl border border-rose/70 bg-white px-3 py-2 text-xs font-semibold text-wine transition hover:border-wine hover:bg-wine hover:text-cream"
            >
              <Icon name="logout" className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-wine shadow-2xl">
            <div className="flex items-center justify-between border-b border-mauve/40 px-5 py-4">
              <Logo light />
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5 text-cream/80 hover:bg-mauve/40">
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {items.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive ? 'bg-cream text-wine' : 'text-cream/90 hover:bg-mauve/50'
                    }`
                  }
                >
                  <Icon name={n.icon} />
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <div className="border-t border-mauve/40 p-4">
              <div className="mb-3 text-sm text-cream">
                <div className="font-medium">{user?.name}</div>
                <div className="text-xs capitalize text-rose">{user?.role}</div>
              </div>
              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose/60 px-3 py-2 text-sm text-cream transition hover:bg-mauve/50"
              >
                <Icon name="logout" className="h-4 w-4" />
                Log out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>

      <footer className="pb-6 pt-2 text-center text-[11px] uppercase tracking-[0.25em] text-mauve/70 print:hidden">
        Ken&rsquo;s Collection &middot; Est. in style
      </footer>
    </div>
  );
}
