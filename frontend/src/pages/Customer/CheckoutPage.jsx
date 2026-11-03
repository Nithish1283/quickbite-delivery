import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import {
  ShieldCheck,
  CreditCard,
  QrCode,
  Banknote,
  MapPin,
  CheckCircle,
  ArrowRight,
  ShoppingBag,
  Store,
} from 'lucide-react';

export default function CheckoutPage() {
  const { cartItems, cartStore, subtotal, deliveryFee, tax, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState(user?.address || '742 Evergreen Terrace, Springfield');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (cartItems.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900">Your basket is empty</h2>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          Add some items from our restaurants, tiffin stalls or grocery stores first!
        </p>
        <Link
          to="/"
          className="px-6 py-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-orange-700 transition"
        >
          Browse Stores
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      alert('Please sign in or select "Customer (Alex)" from the top demo bar to complete checkout.');
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        storeId: cartStore.id,
        items: cartItems.map((item) => ({
          itemId: item.id,
          quantity: item.quantity,
        })),
        deliveryAddress: address,
        deliveryLatitude: user.latitude || 12.9716,
        deliveryLongitude: user.longitude || 77.5946,
        paymentMethod: paymentMethod,
        specialInstructions: instructions,
      };

      const res = await api.post('/orders', orderPayload);
      clearCart();
      navigate(`/orders/${res.data.orderNumber}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-black text-slate-900 mb-6">Secure Checkout</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-2xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form Column */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6">
          {/* Delivery Address Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <MapPin className="w-4 h-4 text-orange-600" />
              <span>1. Delivery Destination</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Full Street Address
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                rows={2}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                placeholder="House / Flat No., Landmark, Street, City"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Leave with security / Ring bell twice"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Method Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <CreditCard className="w-4 h-4 text-orange-600" />
              <span>2. Choose Payment Mode</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'UPI', label: 'Instant UPI', desc: 'GPay / PhonePe / QR', icon: QrCode },
                { id: 'CARD', label: 'Card Payment', desc: 'Visa / Mastercard', icon: CreditCard },
                { id: 'COD', label: 'Cash on Delivery', desc: 'Pay at Doorstep', icon: Banknote },
              ].map((m) => {
                const Icon = m.icon;
                const isSelected = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-3.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/60 ring-2 ring-orange-500/20 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mb-2 ${isSelected ? 'text-orange-600' : 'text-slate-400'}`} />
                    <div>
                      <div className="text-xs font-bold text-slate-800">{m.label}</div>
                      <div className="text-[10px] text-slate-500">{m.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Place Order CTA */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition hover:shadow-xl disabled:opacity-50"
          >
            <span>{submitting ? 'Placing Order...' : `Pay ₹${total.toFixed(2)} & Place Order`}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        {/* Right Summary Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 sticky top-24">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Store className="w-4 h-4 text-orange-600" />
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{cartStore?.name}</h3>
                <span className="text-[10px] text-slate-500">{cartItems.length} items</span>
              </div>
            </div>

            {/* Line items list */}
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
              {cartItems.map((item) => (
                <div key={item.id} className="py-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 font-bold">{item.quantity}x</span>
                    <span className="text-slate-800 font-medium truncate max-w-[170px]">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-bold text-slate-900">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Billing breakdown */}
            <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Partner Fee</span>
                <span>₹{deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Government Taxes (5% GST)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                <span>Total Payable</span>
                <span className="text-orange-600">₹{total.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 p-2.5 rounded-xl font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Safe & Contactless Delivery Guaranteed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
