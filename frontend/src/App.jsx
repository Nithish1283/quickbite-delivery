import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import DemoSwitcher from './components/DemoSwitcher';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';

import HomePage from './pages/Customer/HomePage';
import StoreDetailPage from './pages/Customer/StoreDetailPage';
import CheckoutPage from './pages/Customer/CheckoutPage';
import OrderTrackerPage from './pages/Customer/OrderTrackerPage';
import SubscriptionHubPage from './pages/Customer/SubscriptionHubPage';
import LiveRadarPage from './pages/Customer/LiveRadarPage';

import VendorDashboardPage from './pages/Vendor/VendorDashboardPage';
import DeliveryDashboardPage from './pages/Delivery/DeliveryDashboardPage';
import AdminDashboardPage from './pages/Admin/AdminDashboardPage';

import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import { Store, Bike, ShieldCheck, ArrowRight } from 'lucide-react';

// Friendly Role Wrapper for Vendors
function VendorRoute({ children }) {
  const { user, isVendor, loginAsDemo } = useAuth();

  if (!user || !isVendor) {
    return (
      <div className="max-w-md mx-auto my-16 px-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-2xl mx-auto flex items-center justify-center">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900">Vendor Portal Access</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            This dashboard is dedicated to store and restaurant owners for accepting incoming orders, toggling dish availability, and managing grocery inventory.
          </p>
          <div className="pt-2 space-y-2">
            <button
              onClick={() => loginAsDemo('VENDOR')}
              className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
            >
              <span>Switch to Vendor Account (Maria Chef)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/"
              className="block text-xs font-semibold text-slate-500 hover:text-slate-800 pt-2"
            >
              &larr; Return to Customer Home
            </Link>
          </div>
        </div>
      </div>
    );
  }
  return children;
}

// Friendly Role Wrapper for Delivery Couriers
function DeliveryRoute({ children }) {
  const { user, isDelivery, loginAsDemo } = useAuth();

  if (!user || !isDelivery) {
    return (
      <div className="max-w-md mx-auto my-16 px-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl mx-auto flex items-center justify-center">
            <Bike className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900">Delivery Courier Access</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            This dashboard is for delivery couriers to claim ready restaurant/supermarket orders, navigate routes, and complete dropoffs.
          </p>
          <div className="pt-2 space-y-2">
            <button
              onClick={() => loginAsDemo('DELIVERY_PARTNER')}
              className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
            >
              <span>Switch to Courier Account (Dave Courier)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/"
              className="block text-xs font-semibold text-slate-500 hover:text-slate-800 pt-2"
            >
              &larr; Return to Customer Home
            </Link>
          </div>
        </div>
      </div>
    );
  }
  return children;
}

// Friendly Role Wrapper for Platform Admin
function AdminRoute({ children }) {
  const { user, isAdmin, loginAsDemo } = useAuth();

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto my-16 px-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-700 rounded-2xl mx-auto flex items-center justify-center">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900">Admin Portal Access</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Manage platform users, stores, catalog products, orders, and monitor live MySQL &amp; Hibernate ORM analytics.
          </p>
          <div className="pt-2 space-y-2">
            <button
              onClick={() => loginAsDemo('ADMIN')}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Switch to Admin Account (Sarah Admin)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/"
              className="block text-xs font-semibold text-slate-500 hover:text-slate-800 pt-2"
            >
              &larr; Return to Customer Home
            </Link>
          </div>
        </div>
      </div>
    );
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            {/* Top 1-Click Role Switcher Bar */}
            <DemoSwitcher />

            {/* Main Navigation Header */}
            <Navbar />

            {/* Slide-over Shopping Basket */}
            <CartDrawer />

            {/* Main Application Routes */}
            <main className="flex-1">
              <Routes>
                {/* Customer Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/live-map" element={<LiveRadarPage />} />
                <Route path="/store/:id" element={<StoreDetailPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/orders" element={<OrderTrackerPage />} />
                <Route path="/orders/:orderNumber" element={<OrderTrackerPage />} />
                <Route path="/subscriptions" element={<SubscriptionHubPage />} />

                {/* Admin Portal */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminDashboardPage />
                    </AdminRoute>
                  }
                />

                {/* Vendor Dashboard */}
                <Route
                  path="/vendor"
                  element={
                    <VendorRoute>
                      <VendorDashboardPage />
                    </VendorRoute>
                  }
                />

                {/* Delivery Driver Dashboard */}
                <Route
                  path="/delivery"
                  element={
                    <DeliveryRoute>
                      <DeliveryDashboardPage />
                    </DeliveryRoute>
                  }
                />

                {/* Authentication Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Catch-all fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Footer */}
            <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-xs">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-white font-extrabold text-base">
                  <span className="w-6 h-6 rounded-lg bg-orange-600 flex items-center justify-center text-xs">QB</span>
                  <span>QuickBite Food, Tiffins & Groceries</span>
                </div>
                <div className="text-center sm:text-right text-slate-400">
                  <p>Full-Stack Application &bull; Spring Boot + Hibernate + React + Tailwind CSS</p>
                  <p className="text-[10px] text-slate-400 mt-1">Multi-Vendor &bull; Tiffin Pass Ledger &bull; Real-Time Order Dispatcher</p>
                </div>
              </div>
            </footer>
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
