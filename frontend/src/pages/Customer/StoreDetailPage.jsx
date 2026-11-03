import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import ItemCard from '../../components/ItemCard';
import { useAuth } from '../../context/AuthContext';
import {
  Star,
  Clock,
  MapPin,
  ArrowLeft,
  Calendar,
  Sparkles,
  CheckCircle,
  ShoppingBag,
} from 'lucide-react';

export default function StoreDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [store, setStore] = useState(null);
  const [items, setItems] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [subscribedMsg, setSubscribedMsg] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [storeRes, itemsRes, plansRes] = await Promise.all([
          api.get(`/stores/${id}`),
          api.get(`/stores/${id}/items`),
          api.get(`/stores/${id}/plans`),
        ]);
        setStore(storeRes.data);
        setItems(itemsRes.data);
        setPlans(plansRes.data);
      } catch (err) {
        console.error('Failed to load store menu', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSubscribe = async (planId) => {
    if (!user) {
      alert('Please log in or click "Customer (Alex)" in the top bar to subscribe.');
      return;
    }
    try {
      await api.post('/subscriptions/subscribe', {
        planId,
        paymentMethod: 'UPI',
      });
      setSubscribedMsg('Successfully subscribed to meal pass! You can manage it from the Tiffin Passes tab.');
      setTimeout(() => setSubscribedMsg(null), 5000);
    } catch (err) {
      alert('Subscription failed: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-500">
        <div className="animate-pulse space-y-4">
          <div className="h-64 bg-slate-200 rounded-3xl" />
          <div className="h-8 bg-slate-200 rounded w-1/3 mx-auto" />
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-800">Store Not Found</h2>
        <Link to="/" className="mt-4 inline-block text-orange-600 font-bold text-sm">
          &larr; Back to Stores
        </Link>
      </div>
    );
  }

  const categories = ['ALL', ...new Set(items.map((i) => i.category).filter(Boolean))];

  const filteredItems =
    selectedCategory === 'ALL'
      ? items
      : items.filter((i) => i.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Back button */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-orange-600 mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Stores</span>
      </Link>

      {/* Store Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-xl mb-8">
        <div className="h-60 sm:h-72 w-full relative">
          <img
            src={store.imageUrl || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80'}
            alt={store.name}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* Store Details Overlay */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-orange-600 text-white uppercase tracking-wider">
                {store.storeType}
              </span>
              <h1 className="text-2xl sm:text-4xl font-black">{store.name}</h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                {store.description}
              </p>
              <div className="flex items-center gap-1 text-xs text-slate-400 pt-1">
                <MapPin className="w-3.5 h-3.5 text-orange-400" />
                <span>{store.address}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 text-center">
                <div className="flex items-center justify-center gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span className="font-bold text-sm text-white">{store.rating}</span>
                </div>
                <span className="text-[10px] text-slate-400">Rating</span>
              </div>

              <div className="bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 text-center">
                <div className="flex items-center justify-center gap-1 text-slate-300">
                  <Clock className="w-4 h-4" />
                  <span className="font-bold text-sm text-white">
                    {store.deliveryTimeMinutes || 25}m
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Alert message */}
      {subscribedMsg && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="text-sm font-semibold">{subscribedMsg}</span>
        </div>
      )}

      {/* Tiffin Subscription Plans Section (If store is TIFFIN) */}
      {store.storeType === 'TIFFIN' && plans.length > 0 && (
        <div className="mb-10 bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-3xl border border-amber-200 shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-black text-slate-900">
              Homestyle Meal Subscription Passes
            </h2>
          </div>
          <p className="text-xs text-slate-600 mb-6 max-w-2xl">
            Never cook or wash dishes again! Purchase a weekly or monthly pass to get hot meals delivered daily. Pause whenever you are traveling without losing remaining meals.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      {plan.mealType}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {plan.validityDays} days validity
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">{plan.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {plan.description}
                  </p>
                  <div className="mt-3 text-sm font-bold text-amber-700 bg-amber-50/80 p-2 rounded-xl">
                    🍱 {plan.totalMeals} Complete Meals
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400">Total Price</span>
                    <div className="text-lg font-black text-slate-900">
                      ₹{plan.price.toFixed(2)}
                    </div>
                  </div>

                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition"
                  >
                    Subscribe Pass
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Menu Categories */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap shadow-xs ${
              selectedCategory === cat
                ? 'bg-orange-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {cat === 'ALL' ? 'Full Catalog' : cat}
          </button>
        ))}
      </div>

      {/* Menu Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredItems.map((item) => (
          <ItemCard key={item.id} item={item} store={store} />
        ))}
      </div>
    </div>
  );
}
