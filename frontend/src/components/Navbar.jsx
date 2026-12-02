import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  UtensilsCrossed,
  ShoppingBag,
  MapPin,
  Calendar,
  Store,
  Bike,
  Package,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Compass,
  Radar,
  ShieldCheck,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isVendor, isDelivery } = useAuth();
  const { totalItemCount, setIsCartOpen } = useCart();
  const [selectedCity, setSelectedCity] = useState('Central City (12.97, 77.59)');
  const [isCityOpen, setIsCityOpen] = useState(false);
  const navigate = useNavigate();

  const cities = [
    { name: 'Central City', lat: 12.9716, lng: 77.5946 },
    { name: 'North Suburb', lat: 12.9900, lng: 77.5800 },
    { name: 'South Tech Hub', lat: 12.9100, lng: 77.6200 },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-8 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Location */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-xl bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                  QuickBite
                </span>
                <span className="text-[10px] text-slate-500 block leading-tight font-medium">
                  Food &bull; Tiffins &bull; Groceries
                </span>
              </div>
            </Link>

            {/* Location Selector */}
            <div className="relative hidden md:block">
              <button
                onClick={() => setIsCityOpen(!isCityOpen)}
                className="flex items-center gap-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-full transition"
              >
                <MapPin className="w-3.5 h-3.5 text-orange-600" />
                <span className="font-medium max-w-[160px] truncate">{selectedCity}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isCityOpen && (
                <div className="absolute left-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-50">
                  <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>Live GPS Location</span>
                  </div>
                  <button
                    onClick={() => {
                      if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition(
                          (pos) => {
                            const lat = pos.coords.latitude;
                            const lng = pos.coords.longitude;
                            setSelectedCity(`GPS (${lat.toFixed(2)}, ${lng.toFixed(2)})`);
                            localStorage.setItem('user_lat', lat);
                            localStorage.setItem('user_lng', lng);
                            setIsCityOpen(false);
                            window.dispatchEvent(new Event('location_changed'));
                          },
                          () => {
                            alert('Location permission denied or unavailable. Using default simulated coordinates.');
                          }
                        );
                      }
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-orange-600 hover:bg-orange-50 transition flex items-center gap-1.5 border-b border-slate-100"
                  >
                    <Compass className="w-4 h-4 text-orange-600 animate-spin" />
                    <span>Detect My Device GPS</span>
                  </button>
                  {cities.map((city) => (
                    <button
                      key={city.name}
                      onClick={() => {
                        setSelectedCity(`${city.name} (${city.lat}, ${city.lng})`);
                        localStorage.setItem('user_lat', city.lat);
                        localStorage.setItem('user_lng', city.lng);
                        setIsCityOpen(false);
                        window.dispatchEvent(new Event('location_changed'));
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition flex items-center justify-between"
                    >
                      <span>{city.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {city.lat.toFixed(2)}, {city.lng.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-3">
            <Link
              to="/"
              className="text-xs sm:text-sm font-medium text-slate-700 hover:text-orange-600 px-3 py-1.5 rounded-lg transition"
            >
              Explore
            </Link>

            <Link
              to="/live-map"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition"
            >
              <Radar className="w-4 h-4 text-rose-600" />
              <span>Live Map</span>
            </Link>

            <Link
              to="/subscriptions"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition"
            >
              <Calendar className="w-4 h-4 text-amber-600" />
              <span>Tiffin Passes</span>
            </Link>

            <Link
              to="/vendor"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition"
            >
              <Store className="w-4 h-4 text-orange-600" />
              <span className="hidden sm:inline">Vendor Portal</span>
            </Link>

            <Link
              to="/delivery"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition"
            >
              <Bike className="w-4 h-4 text-emerald-600" />
              <span className="hidden sm:inline">Delivery Driver</span>
            </Link>

            <Link
              to="/admin"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span className="hidden lg:inline">Admin</span>
            </Link>

            {user && (
              <Link
                to="/orders"
                className="flex items-center gap-1 text-xs sm:text-sm font-medium text-slate-700 hover:text-orange-600 px-3 py-1.5 rounded-lg transition"
              >
                <Package className="w-4 h-4 text-slate-500" />
                <span className="hidden md:inline">My Orders</span>
              </Link>
            )}

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center justify-center p-2 rounded-xl text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition"
              title="Open Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm animate-bounce">
                  {totalItemCount}
                </span>
              )}
            </button>

            {/* Auth section */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="hidden lg:block text-right">
                  <div className="text-xs font-semibold text-slate-800">{user.name}</div>
                  <div className="text-[10px] text-slate-500">{user.email}</div>
                </div>
                <button
                  onClick={logout}
                  className="p-2 text-slate-500 hover:text-red-600 rounded-lg transition hover:bg-red-50"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2">
                <Link
                  to="/login"
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition shadow-sm"
                >
                  Sign In
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
