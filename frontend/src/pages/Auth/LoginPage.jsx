import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UtensilsCrossed, Lock, Mail, ArrowRight, User, Store, Bike } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoClick = async (role, destination) => {
    try {
      await loginAsDemo(role);
      navigate(destination || '/');
    } catch (err) {
      setError('Demo login failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-orange-600 text-white rounded-2xl mx-auto flex items-center justify-center shadow-md shadow-orange-500/20">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Welcome Back</h2>
          <p className="text-xs text-slate-500">
            Sign in to order food, redeem tiffin passes, or manage your store
          </p>
        </div>

        {/* Demo Fast-Login Section */}
        <div className="bg-orange-50/80 p-4 rounded-2xl border border-orange-100 space-y-2">
          <span className="text-[11px] font-bold text-orange-900 block text-center uppercase tracking-wider">
            Quick 1-Click Demo Login
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoClick('CUSTOMER', '/')}
              className="py-2 px-2 bg-white hover:bg-orange-600 hover:text-white text-slate-700 font-bold text-xs rounded-xl border border-orange-200 shadow-xs transition flex flex-col items-center gap-1"
            >
              <User className="w-4 h-4 text-orange-600" />
              <span>Customer</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('VENDOR', '/vendor')}
              className="py-2 px-2 bg-white hover:bg-amber-600 hover:text-white text-slate-700 font-bold text-xs rounded-xl border border-amber-200 shadow-xs transition flex flex-col items-center gap-1"
            >
              <Store className="w-4 h-4 text-amber-600" />
              <span>Vendor</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('DELIVERY_PARTNER', '/delivery')}
              className="py-2 px-2 bg-white hover:bg-emerald-600 hover:text-white text-slate-700 font-bold text-xs rounded-xl border border-emerald-200 shadow-xs transition flex flex-col items-center gap-1"
            >
              <Bike className="w-4 h-4 text-emerald-600" />
              <span>Courier</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-extrabold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition disabled:opacity-50"
          >
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Don't have an account?{' '}
          <Link to="/register" className="text-orange-600 font-bold hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
