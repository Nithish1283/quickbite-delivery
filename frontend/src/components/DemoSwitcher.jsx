import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, User, Store, Bike, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DemoSwitcher() {
  const { user, loginAsDemo, logout } = useAuth();
  const navigate = useNavigate();

  const handleSwitch = async (role, destination) => {
    try {
      await loginAsDemo(role);
      if (destination) {
        navigate(destination);
      }
    } catch (err) {
      console.error('Demo switch failed', err);
    }
  };

  return (
    <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-emerald-600 text-white text-xs px-4 py-2 flex flex-wrap items-center justify-between shadow-sm sticky top-0 z-50">
      <div className="flex items-center gap-2 font-medium">
        <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
        <span>Role Quick-Switcher:</span>
        <span className="bg-white/20 px-2 py-0.5 rounded text-[11px]">
          Current: <strong>{user ? `${user.name} (${user.role.replace('ROLE_', '')})` : 'Guest'}</strong>
        </span>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          onClick={() => handleSwitch('CUSTOMER', '/')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded transition font-medium ${
            user?.role === 'ROLE_CUSTOMER' ? 'bg-white text-orange-700 shadow-sm' : 'bg-black/20 hover:bg-black/40 text-white'
          }`}
          title="Login as Customer Alex"
        >
          <User className="w-3.5 h-3.5" /> Customer (Alex)
        </button>

        <button
          onClick={() => handleSwitch('VENDOR', '/vendor')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded transition font-medium ${
            user?.role === 'ROLE_VENDOR' ? 'bg-white text-amber-700 shadow-sm' : 'bg-black/20 hover:bg-black/40 text-white'
          }`}
          title="Login as Vendor Maria"
        >
          <Store className="w-3.5 h-3.5" /> Vendor (Maria)
        </button>

        <button
          onClick={() => handleSwitch('DELIVERY_PARTNER', '/delivery')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded transition font-medium ${
            user?.role === 'ROLE_DELIVERY_PARTNER' ? 'bg-white text-emerald-700 shadow-sm' : 'bg-black/20 hover:bg-black/40 text-white'
          }`}
          title="Login as Delivery Partner Dave"
        >
          <Bike className="w-3.5 h-3.5" /> Delivery (Dave)
        </button>

        <button
          onClick={() => handleSwitch('ADMIN', '/admin')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded transition font-medium ${
            user?.role === 'ROLE_ADMIN' ? 'bg-white text-indigo-700 shadow-sm' : 'bg-black/20 hover:bg-black/40 text-white'
          }`}
          title="Login as Admin Sarah"
        >
          <Shield className="w-3.5 h-3.5" /> Admin (Sarah)
        </button>

        {user && (
          <button
            onClick={logout}
            className="ml-2 text-white/80 hover:text-white underline text-[11px]"
          >
            Sign Out
          </button>
        )}
      </div>
    </div>
  );
}
