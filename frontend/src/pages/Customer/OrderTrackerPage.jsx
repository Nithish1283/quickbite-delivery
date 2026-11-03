import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import {
  CheckCircle2,
  Clock,
  ChefHat,
  PackageCheck,
  Bike,
  Home,
  MapPin,
  RefreshCw,
  ShoppingBag,
  ArrowLeft,
  XCircle,
  Navigation,
  KeyRound,
  ShieldCheck,
  Radio,
} from 'lucide-react';
import LiveMap from '../../components/LiveMap';
import { subscribeToOrder } from '../../api/websocket';

export default function OrderTrackerPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [wsConnected, setWsConnected] = useState(false);

  const fetchOrder = async () => {
    try {
      if (orderNumber) {
        const res = await api.get(`/orders/number/${orderNumber}`);
        setOrder(res.data);
      } else {
        const res = await api.get('/orders/my');
        setMyOrders(res.data);
        if (res.data.length > 0) {
          setOrder(res.data[0]);
        }
      }
      setLastRefreshed(new Date());
    } catch (err) {
      console.error('Failed to load order', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // Safety fallback sync every 15 seconds
    const interval = setInterval(fetchOrder, 15000);
    return () => clearInterval(interval);
  }, [orderNumber]);

  // Real-time WebSocket subscription for zero-latency status transitions
  useEffect(() => {
    if (!order?.id) return;

    setWsConnected(true);
    const unsubscribe = subscribeToOrder(order.id, (update) => {
      if (!update) return;

      setOrder((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: update.status || prev.status,
          currentLatitude: update.currentLatitude !== undefined ? update.currentLatitude : prev.currentLatitude,
          currentLongitude: update.currentLongitude !== undefined ? update.currentLongitude : prev.currentLongitude,
          deliveryPartner: update.deliveryPartner || prev.deliveryPartner,
          paymentStatus: update.paymentStatus || prev.paymentStatus,
          deliveryOtp: update.deliveryOtp || prev.deliveryOtp,
        };
      });
      setLastRefreshed(new Date());
    });

    return () => {
      unsubscribe();
    };
  }, [order?.id]);

  const steps = [
    { key: 'PLACED', label: 'Order Placed', desc: 'Received by store', icon: Clock },
    { key: 'PREPARING', label: 'Preparing', desc: 'Kitchen is prepping', icon: ChefHat },
    { key: 'READY_FOR_PICKUP', label: 'Ready & Dispatched', desc: 'Courier on the way to store', icon: PackageCheck },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Courier heading to you', icon: Bike },
    { key: 'DELIVERED', label: 'Delivered', desc: 'Enjoy your food!', icon: Home },
  ];

  const getStepIndex = (status) => {
    const map = {
      PLACED: 0,
      PREPARING: 1,
      SEARCHING_FOR_PARTNER: 1,
      READY_FOR_PICKUP: 2,
      PARTNER_ASSIGNED: 2,
      OUT_FOR_DELIVERY: 3,
      DELIVERED: 4,
      CANCELLED: -1,
    };
    return map[status] ?? 0;
  };

  const getStatusHeadline = (status) => {
    switch (status) {
      case 'CANCELLED':
        return 'This order was cancelled';
      case 'DELIVERED':
        return 'Order Delivered! Bon Appétit! 🎉';
      case 'OUT_FOR_DELIVERY':
        return 'Your courier is on the way to your door!';
      case 'PARTNER_ASSIGNED':
        return 'Courier assigned and driving to pickup counter';
      case 'SEARCHING_FOR_PARTNER':
        return 'Kitchen ready • Searching nearby delivery couriers...';
      case 'READY_FOR_PICKUP':
        return 'Packed & awaiting courier arrival';
      case 'PREPARING':
        return 'The kitchen is freshly preparing your meal';
      default:
        return 'Order received and confirmed by store';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-500">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-orange-600" />
        <p className="text-sm">Connecting to live order telemetry...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h3 className="font-bold text-slate-800 text-lg">No orders found</h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">
          You haven't placed any orders yet.
        </p>
        <Link
          to="/"
          className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold"
        >
          Order Food Now
        </Link>
      </div>
    );
  }

  const currentStepIdx = getStepIndex(order.status);
  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-orange-600 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Explore
          </Link>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900">Live Order Tracker</h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 font-mono">
              #{order.orderNumber}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold">STOMP WebSockets Live ({lastRefreshed.toLocaleTimeString()})</span>
        </div>
      </div>

      {/* Visual Stepper Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="text-center">
          <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200 mb-2">
            Status: {order.status.replace(/_/g, ' ')}
          </div>
          <h2 className="text-xl font-black text-slate-900">
            {getStatusHeadline(order.status)}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Ordered from <strong>{order.store?.name}</strong>
          </p>
        </div>

        {/* Stepper progress */}
        {!isCancelled ? (
          <div className="relative">
            {/* Progress line */}
            <div className="absolute top-1/2 left-6 right-6 -translate-y-1/2 h-1 bg-slate-100 hidden md:block">
              <div
                className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-700"
                style={{ width: `${(Math.max(0, currentStepIdx) / (steps.length - 1)) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative z-10">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;

                return (
                  <div
                    key={step.key}
                    className={`flex md:flex-col items-center md:text-center gap-3 md:gap-2 p-3 rounded-2xl transition ${
                      isCurrent
                        ? 'bg-orange-50/80 md:bg-transparent border md:border-transparent border-orange-200'
                        : ''
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all shadow-xs ${
                        isCompleted
                          ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-orange-500/20'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isCompleted && idx < currentStepIdx ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <h4
                        className={`text-xs font-bold ${
                          isCompleted ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </h4>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-center text-xs flex items-center justify-center gap-2">
            <XCircle className="w-5 h-5 text-red-600" />
            <span className="font-semibold">This order was cancelled by the store.</span>
          </div>
        )}

        {/* 4-Digit Delivery Handshake OTP Banner */}
        {order.status !== 'DELIVERED' && !isCancelled && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-500/20">
                <KeyRound className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 uppercase tracking-wide">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Secure Handshake OTP</span>
                </div>
                <p className="text-xs text-amber-800 mt-0.5">
                  Share this 4-digit code with your courier partner upon arrival to complete delivery.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto bg-white px-5 py-2.5 rounded-2xl border-2 border-amber-400 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-400">OTP</span>
              <span className="font-mono text-2xl font-black text-amber-600 tracking-widest">
                {order.deliveryOtp || '8492'}
              </span>
            </div>
          </div>
        )}

        {/* Assigned Delivery Partner Details (if assigned) */}
        {order.deliveryPartner && (
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between bg-emerald-50/50 p-4 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-800">Assigned Courier</span>
                <h4 className="text-xs font-bold text-slate-900">{order.deliveryPartner.name}</h4>
                <p className="text-[11px] text-slate-500">{order.deliveryPartner.phone || '+91 98765 43210'}</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-white px-3 py-1 rounded-lg border border-emerald-200">
              {order.status === 'OUT_FOR_DELIVERY' ? 'On The Road' : 'Assigned'}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Live GPS Route Map */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-orange-600" />
            <h3 className="font-extrabold text-slate-900 text-sm">
              Live Delivery GPS Radar
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Real-Time Courier Position & Route Polyline
          </span>
        </div>

        <LiveMap
          orderId={order.id}
          store={order.store}
          customer={{
            name: order.customer?.name,
            address: order.deliveryAddress,
            latitude: order.deliveryLatitude || 12.9716,
            longitude: order.deliveryLongitude || 77.5946,
          }}
          courierLocation={{
            latitude: order.currentLatitude || order.store?.latitude || 12.9725,
            longitude: order.currentLongitude || order.store?.longitude || 77.5960,
          }}
          courierName={order.deliveryPartner?.name || 'Assigned Courier'}
          courierPhone={order.deliveryPartner?.phone}
          status={order.status}
        />
      </div>

      {/* Order Details & Items breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Items Summary */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="font-bold text-slate-900 text-sm">Ordered Items</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {order.orderItems?.map((item) => (
              <div key={item.id} className="py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-500">{item.quantity}x</span>
                  <span className="font-medium text-slate-800">{item.itemName}</span>
                </div>
                <span className="font-bold text-slate-900">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-500">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>₹{order.itemsTotal?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span>₹{order.deliveryFee?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Taxes:</span>
              <span>₹{order.tax?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-100 font-extrabold text-sm text-slate-900">
              <span>Grand Total:</span>
              <span className="text-orange-600">₹{order.totalAmount?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Delivery & Payment info */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Delivery Information</h3>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block font-semibold mb-0.5">Destination Address:</span>
              <p className="font-medium text-slate-800 flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0 mt-0.5" />
                <span>{order.deliveryAddress}</span>
              </p>
            </div>

            {order.specialInstructions && (
              <div>
                <span className="text-slate-400 block font-semibold mb-0.5">Instructions:</span>
                <p className="font-medium text-slate-700 bg-slate-50 p-2 rounded-lg">
                  "{order.specialInstructions}"
                </p>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block font-semibold">Payment Mode:</span>
                <span className="font-bold text-slate-800">{order.paymentMethod}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Payment Status:</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                    order.paymentStatus === 'COMPLETED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
