import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar,
  Sparkles,
  CheckCircle,
  PauseCircle,
  PlayCircle,
  Utensils,
  Clock,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Zap,
} from 'lucide-react';

export default function SubscriptionHubPage() {
  const { user } = useAuth();
  const [activeSubs, setActiveSubs] = useState([]);
  const [allPlans, setAllPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [activatingAll, setActivatingAll] = useState(false);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const plansRes = await api.get('/subscriptions/plans');
      setAllPlans(plansRes.data || []);

      if (user) {
        const historyRes = await api.get('/subscriptions/my').catch(() => ({ data: [] }));
        const currentActive = (historyRes.data || []).filter(
          (s) => s.status === 'ACTIVE' || s.status === 'PAUSED'
        );
        setActiveSubs(currentActive);
      }
    } catch (err) {
      console.error('Failed to load subscriptions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [user]);

  const showNotify = (msg, isError = false) => {
    if (isError) {
      setError(msg);
      setTimeout(() => setError(null), 5000);
    } else {
      setMessage(msg);
      setTimeout(() => setMessage(null), 5000);
    }
  };

  const handleActivateAllPasses = async () => {
    if (!user) {
      alert('Please click "Customer (Alex)" in the top demo bar first.');
      return;
    }
    setActivatingAll(true);
    try {
      await api.post('/subscriptions/activate-all');
      showNotify('🎉 All 5 Meal Subscription Passes have been successfully activated on your account!');
      await fetchSubscriptions();
    } catch (err) {
      showNotify(err.response?.data?.message || err.message, true);
    } finally {
      setActivatingAll(false);
    }
  };

  const handleRedeemMeal = async (subId) => {
    try {
      const res = await api.post(`/subscriptions/${subId}/redeem`);
      showNotify(`Meal redeemed successfully! You have ${res.data.remainingMeals} meals remaining on this pass.`);
      fetchSubscriptions();
    } catch (err) {
      showNotify(err.response?.data?.message || err.message, true);
    }
  };

  const handleTogglePause = async (subId) => {
    try {
      const res = await api.post(`/subscriptions/${subId}/toggle-pause`);
      const isPaused = res.data.status === 'PAUSED';
      showNotify(
        isPaused
          ? 'Subscription paused! Your validity period will be extended automatically when you resume.'
          : 'Subscription resumed! You can now redeem your daily meals.'
      );
      fetchSubscriptions();
    } catch (err) {
      showNotify(err.response?.data?.message || err.message, true);
    }
  };

  const handleBuyPlan = async (planId) => {
    if (!user) {
      alert('Please sign in or click "Customer (Alex)" in the top demo bar to subscribe.');
      return;
    }
    try {
      await api.post('/subscriptions/subscribe', {
        planId,
        paymentMethod: 'UPI',
      });
      showNotify('Successfully subscribed to meal pass! Welcome aboard.');
      fetchSubscriptions();
    } catch (err) {
      showNotify(err.response?.data?.message || err.message, true);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title & 1-Click Activate All Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>Homestyle Daily Tiffin Pass</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900">
            Meal Subscriptions & Daily Passes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mt-1">
            Enjoy healthy, wholesome homestyle breakfasts, lunches & dinners delivered to your home or office. Pause deliveries anytime you travel.
          </p>
        </div>

        {/* 1-Click "Activate All Passes" Button */}
        <div>
          <button
            onClick={handleActivateAllPasses}
            disabled={activatingAll}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs shadow-lg shadow-emerald-600/20 active:scale-98 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
            <span>{activatingAll ? 'Activating Passes...' : '⚡ Activate All Passes'}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Active Subscriptions Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900">Your Active Meal Passes</h2>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {activeSubs.length} Active
            </span>
          </div>
          <span className="text-xs text-slate-400">Instant Daily Redemption Available</span>
        </div>

        {activeSubs.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">No Active Passes Yet</h3>
                <p className="text-xs text-slate-500">
                  Click the <strong>"⚡ Activate All Passes"</strong> button above or choose a package below!
                </p>
              </div>
            </div>
            <button
              onClick={handleActivateAllPasses}
              className="px-4 py-2.5 bg-orange-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-orange-700 transition cursor-pointer"
            >
              Activate Passes Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeSubs.map((sub) => {
              const isPaused = sub.status === 'PAUSED';
              const totalMeals = sub.plan?.totalMeals || 1;
              const remaining = sub.remainingMeals || 0;
              const percent = Math.min(100, Math.max(0, (remaining / totalMeals) * 100));

              return (
                <div
                  key={sub.id}
                  className="bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 rounded-3xl p-6 text-white shadow-xl shadow-orange-500/10 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md uppercase tracking-wider">
                          {sub.status} PASS
                        </span>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-black/20 uppercase">
                          {sub.plan?.mealType} MEALS
                        </span>
                      </div>
                      <span className="text-xs text-amber-100 font-medium">
                        Expires: {sub.endDate}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-black">{sub.plan?.name}</h3>
                      <p className="text-xs text-white/80 mt-0.5">
                        Provided by <strong>{sub.plan?.store?.name}</strong>
                      </p>
                    </div>

                    {/* Meal Meter */}
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-amber-100 font-semibold">Remaining Meals</span>
                        <span className="text-base font-black text-white">
                          {remaining} <span className="text-xs text-amber-200 font-normal">/ {totalMeals}</span>
                        </span>
                      </div>
                      <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-white h-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-white/20 flex items-center justify-between gap-3">
                    <button
                      onClick={() => handleRedeemMeal(sub.id)}
                      disabled={isPaused || remaining <= 0}
                      className="flex-1 bg-white hover:bg-orange-50 active:scale-98 text-orange-700 font-black text-xs py-2.5 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      <Utensils className="w-4 h-4 text-orange-600" />
                      <span>Redeem Today's Meal</span>
                    </button>

                    <button
                      onClick={() => handleTogglePause(sub.id)}
                      className="bg-black/20 hover:bg-black/30 border border-white/30 text-white font-bold text-xs py-2.5 px-3.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {isPaused ? (
                        <>
                          <PlayCircle className="w-4 h-4 text-emerald-300" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <PauseCircle className="w-4 h-4 text-amber-200" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Available Plans Catalog */}
      <div id="available-plans" className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900">Available Tiffin Packages</h2>
          <span className="text-xs text-slate-500">{allPlans.length} packages available</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {allPlans.map((plan) => (
            <div
              key={plan.id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {plan.mealType}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {plan.validityDays} Days Validity
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-lg">{plan.name}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {plan.description}
                </p>

                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Meals included:</span>
                    <strong className="text-slate-900">{plan.totalMeals} Thalis</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Center:</span>
                    <span className="text-slate-700 font-medium">{plan.store?.name}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Cost</span>
                  <div className="text-xl font-black text-slate-900">
                    ₹{plan.price.toFixed(2)}
                  </div>
                </div>

                <button
                  onClick={() => handleBuyPlan(plan.id)}
                  className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer"
                >
                  Buy Pass
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
