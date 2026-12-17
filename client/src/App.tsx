import { Suspense, lazy, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout, { navItems } from './layout/Layout';
import { Skeleton } from './components/ui';
import { type Role, useAuth } from './store/auth';

// Each screen loads only when it is opened, so the first page appears faster.
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Products = lazy(() => import('./pages/Products'));
const ProductForm = lazy(() => import('./pages/ProductForm'));
const Catalog = lazy(() => import('./pages/Catalog'));
const Sell = lazy(() => import('./pages/Sell'));
const Shift = lazy(() => import('./pages/Shift'));
const Bills = lazy(() => import('./pages/Bills'));
const Customers = lazy(() => import('./pages/Customers'));
const Inventory = lazy(() => import('./pages/Inventory'));
const Purchasing = lazy(() => import('./pages/Purchasing'));
const Reports = lazy(() => import('./pages/Reports'));
const Staff = lazy(() => import('./pages/Staff'));
const AuditLogs = lazy(() => import('./pages/AuditLogs'));
const BarcodeLabels = lazy(() => import('./pages/BarcodeLabels'));
const OnlineOrders = lazy(() => import('./pages/OnlineOrders'));

const staff: Role[] = ['admin', 'manager'];

function Guard({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

const pages: Record<string, ReactNode> = {
  '/': <Dashboard />,
  '/sell': <Sell />,
  '/shift': <Shift />,
  '/bills': <Bills />,
  '/orders': <OnlineOrders />,
  '/customers': <Customers />,
  '/products': <Products />,
  '/catalog': <Catalog />,
  '/inventory': <Inventory />,
  '/labels': <BarcodeLabels />,
  '/purchasing': <Purchasing />,
  '/reports': <Reports />,
  '/staff': <Staff />,
  '/audit-logs': <AuditLogs />,
};

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl space-y-4 p-8">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      }
    >
      <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <Guard roles={['admin', 'manager', 'cashier']}>
            <Layout />
          </Guard>
        }
      >
        {navItems.map((n) => (
          <Route
            key={n.to}
            path={n.to}
            element={<Guard roles={n.roles}>{pages[n.to] ?? <Navigate to="/" replace />}</Guard>}
          />
        ))}
        <Route path="/products/new" element={<Guard roles={staff}><ProductForm /></Guard>} />
        <Route path="/products/:id" element={<Guard roles={staff}><ProductForm /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
