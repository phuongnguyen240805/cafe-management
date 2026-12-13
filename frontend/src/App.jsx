import { useTranslation } from "./i18n/Language";
import React, { Suspense, lazy } from 'react';
import PageExperience from './components/common/PageExperience';
import SiteLayout from './components/common/SiteLayout';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Toaster } from 'react-hot-toast';

// Lazy load pages for better performance
const Login = lazy(() => import('./pages/auth/Login'));
const Home = lazy(() => import('./pages/customer/Home'));
const Menu = lazy(() => import('./pages/customer/Menu'));
const Cart = lazy(() => import('./pages/customer/Cart'));
const Checkout = lazy(() => import('./pages/customer/Checkout'));
const TrackOrder = lazy(() => import('./pages/customer/TrackOrder'));
const MyOrders = lazy(() => import('./pages/customer/MyOrders'));
const Account = lazy(() => import('./pages/customer/Account'));
const About = lazy(() => import('./pages/customer/About'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const DeliveryOrders = lazy(() => import('./pages/admin/DeliveryOrders'));
const StaffDashboard = lazy(() => import('./pages/staff/StaffDashboard'));

// Loading fallback component
const Loading = () => {
  const {
    t
  } = useTranslation();
  return <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '50vh'
  }}>
    <div style={{
      color: '#665448'
    }}>{t("Loading…")}</div>
  </div>;
};
const ProtectedRoute = ({
  children,
  roles
}) => {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const {
    user,
    loading
  } = React.useContext(AuthContext);
  const location=useLocation();
  if (loading) return <div>{t('Loading…')}</div>;
  if (!user) return <Navigate to="/login" state={{from:location.pathname}} replace/>;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};
const CustomerRoute = ({
  children
}) => {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const {
    user,
    loading
  } = React.useContext(AuthContext);
  if (loading) return <div>{t("Loading…")}</div>;
  // If logged-in user is admin or staff, redirect them away from customer pages
  if (user && ['admin', 'staff'].includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" />;
    if (user.role === 'staff') return <Navigate to="/staff" />;
  }
  return children;
};
function App() {
  const {
    t,
    locale,
    language
  } = useTranslation();
  return <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <Router>
          <style>{`
            /* Use global theme tokens from theme.css for consistent branding */
            .container {
              max-width: 1200px;
              margin: 24px auto;
              padding: 0 20px;
              box-sizing: border-box;
            }

            body { background: linear-gradient(180deg, var(--bg-900), var(--bg-800)); color: var(--panel-contrast); font-family: 'Leaxie Sans', sans-serif; }

            /* small helpers used across pages */
            .btn-primary { padding: 8px 12px; background: linear-gradient(135deg,var(--accent-warm),var(--accent-warm-2)); border-radius:8px; border:none; color:var(--panel-contrast); cursor:pointer }
            .btn-danger { padding:8px 12px; background: rgba(255,107,107,0.12); border-radius:8px; border:0.5px solid rgba(255,107,107,0.18); color:#ff6b6b }
          `}</style>
          <SiteLayout>


            <PageExperience><Suspense fallback={<Loading />}>
              <Routes>
              {/* Customer Routes */}
              <Route path="/" element={<CustomerRoute><Home /></CustomerRoute>} />
              <Route path="/menu" element={<CustomerRoute><Menu /></CustomerRoute>} />
              <Route path="/about" element={<CustomerRoute><About /></CustomerRoute>} />
              <Route path="/cart" element={<CustomerRoute><Cart /></CustomerRoute>} />
              <Route path="/checkout" element={<ProtectedRoute roles={['customer']}><Checkout /></ProtectedRoute>} />
              <Route path="/track" element={<Navigate to="/orders" replace/>} />
              <Route path="/track/:orderNumber" element={<ProtectedRoute roles={['customer']}><TrackOrder /></ProtectedRoute>} />
              <Route path="/orders" element={<ProtectedRoute roles={['customer']}><MyOrders /></ProtectedRoute>}/>
              <Route path="/orders/:orderNumber" element={<ProtectedRoute roles={['customer']}><TrackOrder /></ProtectedRoute>}/>
              <Route path="/account" element={<ProtectedRoute roles={['customer']}><Account /></ProtectedRoute>}/>

              {/* Auth Routes */}
              <Route path="/login" element={<Login />} /><Route path="/register" element={<Login />} />

              {/* Admin Routes */}
              <Route path="/admin/*" element={<ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>} />
              <Route path="/admin/deliveries" element={<ProtectedRoute roles={['admin']}>
                    <DeliveryOrders />
                  </ProtectedRoute>} />

              {/* Staff Routes */}
              <Route path="/staff/*" element={<ProtectedRoute roles={['staff', 'admin']}>
                    <StaffDashboard />
                  </ProtectedRoute>} />
            </Routes>
            </Suspense></PageExperience></SiteLayout>
          <Toaster position="top-right" />
        </Router>
      </CartProvider>
    </AuthProvider>
    </QueryClientProvider>;
}
export default App;
