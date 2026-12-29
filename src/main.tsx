import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/hero.css';
import './styles/projects.css';
import './styles/sections.css';
import App from './App';

const AdminDashboard = lazy(() =>
  import('./admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const isAdminRoute =
  window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/admin' ||
  new URLSearchParams(window.location.search).get('admin') === '1';

createRoot(document.getElementById('root')!).render(
  isAdminRoute ? (
    <Suspense fallback={<div style={{ background: '#06090f', color: '#fff', minHeight: '100vh', padding: 32 }}>Loading Admin Studio...</div>}>
      <AdminDashboard />
    </Suspense>
  ) : (
    <App />
  )
);
