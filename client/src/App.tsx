import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout, { navItems } from './layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import Catalog from './pages/Catalog';
import Sell from './pages/Sell';
import Shift from './pages/Shift';
import Bills from './pages/Bills';
import Customers from './pages/Customers';
import Inventory from './pages/Inventory';
import Purchasing from './pages/Purchasing';
import Reports from './pages/Reports';
import Staff from './pages/Staff';
import AuditLogs from './pages/AuditLogs';
import BarcodeLabels from './pages/BarcodeLabels';
import { type Role, useAuth } from './store/auth';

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
  );
}
