import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StoreCard from '../../components/StoreCard';
import {
  Search,
  Utensils,
  Calendar,
  ShoppingBag,
  Layers,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export default function HomePage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [radiusKm, setRadiusKm] = useState(15);
  const [useGeospatial, setUseGeospatial] = useState(false);

  // User live coordinates (defaults to Bangalore/Springfield Central if not detected)
  const userLat = Number(localStorage.getItem('user_lat')) || 12.9716;
  const userLng = Number(localStorage.getItem('user_lng')) || 77.5946;

  const fetchStores = async () => {
    setLoading(true);
    try {
      let url = '/stores';
      const params = {};

      if (useGeospatial) {
        url = '/stores/nearby';
        params.lat = userLat;
        params.lng = userLng;
        params.radiusKm = radiusKm;
      }

      if (selectedType !== 'ALL') {
        params.type = selectedType;
      }
      if (searchQuery) {
        params.query = searchQuery;
      }

      const res = await api.get(url, { params });
      setStores(res.data);
    } catch (err) {
      console.error('Failed to fetch stores', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
    const handleLocationChange = () => fetchStores();
    window.addEventListener('location_changed', handleLocationChange);
    return () => window.removeEventListener('location_changed', handleLocationChange);
  }, [selectedType, useGeospatial, radiusKm]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStores();
  };

  const categories = [
    { id: 'ALL', label: 'All Stores', icon: Layers, color: 'text-slate-700' },
    { id: 'RESTAURANT', label: 'Restaurants & Cafes', icon: Utensils, color: 'text-orange-600' },
    { id: 'TIFFIN', label: 'Tiffin Centers & Passes', icon: Calendar, color: 'text-amber-600' },
    { id: 'GROCERY', label: 'Grocery Supermarkets', icon: ShoppingBag, color: 'text-emerald-600' },
  ];

  return (
    <div className="min-w-full pb-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-orange-50 via-amber-50/40 to-slate-50 pt-8 pb-12 border-b border-orange-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-100/80 text-orange-700 text-xs font-bold">
                <Zap className="w-3.5 h-3.5 fill-orange-600" />
                <span>Hyperlocal 20-Min Multi-Vendor Platform</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Hot Curries, Homestyle Tiffins & Fresh Groceries.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                Order instantly from top local restaurants, save with monthly daily tiffin passes, or stock up your kitchen with fresh supermarket produce.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="pt-2 flex flex-col sm:flex-row gap-2 max-w-xl">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search dishes, groceries, or stores..."
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-sm transition shadow-md shadow-orange-500/20"
                >
                  Search
                </button>
              </form>

              {/* Geospatial Distance Query Toggle */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                <label className="flex items-center gap-2 cursor-pointer font-medium">
                  <input
                    type="checkbox"
                    checked={useGeospatial}
                    onChange={(e) => setUseGeospatial(e.target.checked)}
                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500 border-slate-300"
                  />
                  <span>Filter by GPS Distance Radius</span>
                </label>

                {useGeospatial && (
                  <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-slate-200">
                    <MapPin className="w-3.5 h-3.5 text-orange-600" />
                    <span>Within:</span>
                    <input
                      type="range"
                      min="2"
                      max="30"
                      value={radiusKm}
                      onChange={(e) => setRadiusKm(Number(e.target.value))}
                      className="w-24 accent-orange-600"
                    />
                    <strong className="text-orange-700 font-bold">{radiusKm} km</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Promo Card */}
            <div className="lg:col-span-5">
              <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 rounded-3xl p-6 text-white shadow-xl shadow-orange-500/10 relative overflow-hidden">
                <div className="relative z-10 space-y-4">
                  <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                    <span>Exclusive Feature</span>
                  </div>
                  <h3 className="text-2xl font-black leading-tight">
                    Never worry about daily lunch again!
                  </h3>
                  <p className="text-xs text-white/90 leading-relaxed">
                    Subscribe to verified local Tiffin Stalls. Redeem hot meals daily or pause anytime with our flexible Meal Pass ledger.
                  </p>
                  <Link
                    to="/subscriptions"
                    className="inline-flex items-center gap-2 bg-white text-orange-700 font-bold text-xs px-4 py-2.5 rounded-xl shadow-md hover:bg-orange-50 transition"
                  >
                    <span>Browse Tiffin Plans</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content & Store Listings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none border-b border-slate-200">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedType === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedType(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all shadow-xs ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-orange-400' : cat.color}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Store Grid */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-extrabold text-slate-900">
              {selectedType === 'ALL'
                ? 'All Available Stores'
                : selectedType === 'RESTAURANT'
                ? 'Popular Restaurants'
                : selectedType === 'TIFFIN'
                ? 'Verified Tiffin Centers'
                : 'Grocery Supermarkets'}
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              {stores.length} store{stores.length === 1 ? '' : 's'} nearby
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-4 border border-slate-200 animate-pulse space-y-3">
                  <div className="h-44 bg-slate-200 rounded-xl" />
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : stores.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-800 text-base">No stores found</h3>
              <p className="text-xs text-slate-500 mt-1">
                Try widening your distance filter or selecting a different category.
              </p>
              <button
                onClick={() => {
                  setSelectedType('ALL');
                  setSearchQuery('');
                  setUseGeospatial(false);
                }}
                className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {stores.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
