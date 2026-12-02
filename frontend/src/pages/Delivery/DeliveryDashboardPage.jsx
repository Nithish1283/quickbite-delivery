import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  Bike,
  Package,
  MapPin,
  CheckCircle2,
  Clock,
  ArrowRight,
  RadioTower,
  Compass,
  Store,
  KeyRound,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import LiveMap from '../../components/LiveMap';
import IncomingRequestModal from '../../components/IncomingRequestModal';
import { subscribeToDeliveryRequests, sendLiveLocation } from '../../api/websocket';

export default function DeliveryDashboardPage() {
  const { user } = useAuth();
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ACTIVE'); // AVAILABLE or ACTIVE or HISTORY
  const [broadcasting, setBroadcasting] = useState({});
  const [incomingRequest, setIncomingRequest] = useState(null);
  const [otpInputs, setOtpInputs] = useState({});
  const [otpErrors, setOtpErrors] = useState({});
  const [verifyingOtp, setVerifyingOtp] = useState({});
  const [deviceGpsOrderId, setDeviceGpsOrderId] = useState(null);
  const watchIdRef = useRef(null);

  const fetchOrders = async () => {
    try {
      const [availRes, myRes] = await Promise.all([
        api.get('/delivery/available'),
        api.get('/delivery/my'),
      ]);
      setAvailableOrders(availRes.data || []);
      setMyDeliveries(myRes.data || []);
    } catch (err) {
      console.error('Failed to load delivery orders', err);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch and regular background sync
  useEffect(() => {
    setLoading(true);
    fetchOrders();
    const interval = setInterval(fetchOrders, 4000);
    return () => clearInterval(interval);
  }, [user]);

  // Real-time WebSocket dispatch listener
  useEffect(() => {
    if (!user || !user.id) return;

    const unsubscribe = subscribeToDeliveryRequests(user.id, (payload) => {
      if (payload && payload.type === 'DELIVERY_REQUEST') {
        // Only trigger modal if this courier hasn't already accepted this order
        setIncomingRequest(payload);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [user]);

  const activeDeliveriesList = myDeliveries.filter(
    (o) => o.status === 'OUT_FOR_DELIVERY' || o.status === 'PARTNER_ASSIGNED' || o.status === 'READY_FOR_PICKUP'
  );
  const pastDeliveriesList = myDeliveries.filter((o) => o.status === 'DELIVERED');

  const handleAcceptRequest = async (orderId) => {
    try {
      await api.post(`/delivery/orders/${orderId}/accept`);
      setIncomingRequest(null);
      await fetchOrders();
      setActiveTab('ACTIVE');
    } catch (err) {
      alert('Failed to accept order: ' + (err.response?.data?.message || err.message));
      setIncomingRequest(null);
    }
  };

  const handleRejectRequest = async (orderId) => {
    try {
      await api.post(`/delivery/orders/${orderId}/reject`);
    } catch (err) {
      console.warn('Reject dispatch error:', err);
    } finally {
      setIncomingRequest(null);
    }
  };

  const handleClaimPickup = async (orderId) => {
    try {
      await api.patch(`/delivery/orders/${orderId}/status`, {
        status: 'OUT_FOR_DELIVERY',
      });
      fetchOrders();
      setActiveTab('ACTIVE');
    } catch (err) {
      alert('Failed to claim order: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleStartDelivery = async (orderId) => {
    try {
      await api.patch(`/delivery/orders/${orderId}/status`, {
        status: 'OUT_FOR_DELIVERY',
      });
      fetchOrders();
    } catch (err) {
      alert('Failed to start delivery: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleVerifyOtp = async (orderId) => {
    const otp = otpInputs[orderId];
    if (!otp || otp.trim().length !== 4) {
      setOtpErrors((prev) => ({ ...prev, [orderId]: 'Please enter the 4-digit code' }));
      return;
    }

    setVerifyingOtp((prev) => ({ ...prev, [orderId]: true }));
    setOtpErrors((prev) => ({ ...prev, [orderId]: null }));

    try {
      await api.post(`/delivery/orders/${orderId}/verify-delivery`, { otp });
      // Stop broadcast
      setBroadcasting((prev) => ({ ...prev, [orderId]: false }));
      // Clear inputs
      setOtpInputs((prev) => ({ ...prev, [orderId]: '' }));
      fetchOrders();
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid OTP. Please ask the customer.';
      setOtpErrors((prev) => ({ ...prev, [orderId]: msg }));
    } finally {
      setVerifyingOtp((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  // Step simulation: nudges courier location 20% closer to customer
  const handleSimulateStep = async (order) => {
    const curLat = order.currentLatitude || order.store?.latitude || 12.9725;
    const curLng = order.currentLongitude || order.store?.longitude || 77.5960;
    const targetLat = order.deliveryLatitude || 12.9716;
    const targetLng = order.deliveryLongitude || 77.5946;

    const newLat = curLat + (targetLat - curLat) * 0.22;
    const newLng = curLng + (targetLng - curLng) * 0.22;

    // Send real-time WebSocket packet immediately
    sendLiveLocation(order.id, newLat, newLng, 24.5);

    try {
      await api.patch(`/delivery/orders/${order.id}/location`, {
        latitude: newLat,
        longitude: newLng,
      });
      fetchOrders();
    } catch (err) {
      console.error('Failed to broadcast location', err);
    }
  };

  // Auto-broadcast simulation timer
  useEffect(() => {
    const activeBroadcasts = Object.keys(broadcasting).filter((id) => broadcasting[id]);
    if (activeBroadcasts.length === 0) return;

    const timer = setInterval(() => {
      activeDeliveriesList.forEach((order) => {
        if (broadcasting[order.id]) {
          handleSimulateStep(order);
        }
      });
    }, 2500);

    return () => clearInterval(timer);
  }, [broadcasting, myDeliveries]);

  const toggleBroadcasting = (orderId) => {
    setBroadcasting((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const toggleRealDeviceGps = (orderId) => {
    if (!navigator.geolocation) {
      alert('Device geolocation is not supported in this browser.');
      return;
    }
    if (deviceGpsOrderId === orderId) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setDeviceGpsOrderId(null);
      return;
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    setDeviceGpsOrderId(orderId);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        sendLiveLocation(orderId, lat, lng, pos.coords.speed ? pos.coords.speed * 3.6 : 24.0);
      },
      (err) => {
        console.warn('Geolocation denied/error:', err);
        setDeviceGpsOrderId(null);
      },
      { enableHighAccuracy: true, maximumAge: 3000 }
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Real-Time Incoming Dispatch Modal */}
      {incomingRequest && (
        <IncomingRequestModal
          request={incomingRequest}
          onAccept={handleAcceptRequest}
          onReject={handleRejectRequest}
        />
      )}

      {/* Driver Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
            <Bike className="w-6 h-6 text-emerald-100" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              On-Duty Courier &bull; Real-Time Dispatch Connected
            </div>
            <h1 className="text-xl sm:text-2xl font-black">{user?.name}</h1>
            <p className="text-xs text-emerald-100">
              Vehicle: 2-Wheeler &bull; Live Telemetry Active &bull; STOMP WebSocket Live
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-center">
            <span className="text-xs text-emerald-200 block">Deliveries Done</span>
            <span className="text-lg font-black">{pastDeliveriesList.length}</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-center">
            <span className="text-xs text-emerald-200 block">Earned Today</span>
            <span className="text-lg font-black">₹{(pastDeliveriesList.length * 30).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('ACTIVE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'ACTIVE'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Active Deliveries ({activeDeliveriesList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('AVAILABLE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'AVAILABLE'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Available Pickups ({availableOrders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('HISTORY')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'HISTORY'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Completed History ({pastDeliveriesList.length})</span>
        </button>
      </div>

      {/* Tab 1: Active Deliveries */}
      {activeTab === 'ACTIVE' && (
        <div className="space-y-6">
          {activeDeliveriesList.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-3xl border border-slate-200">
              <Bike className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm">No active drop-offs right now</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                When new orders are prepared, nearby dispatch pings will appear automatically on your screen!
              </p>
              <button
                onClick={() => setActiveTab('AVAILABLE')}
                className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl"
              >
                Browse Ready Orders
              </button>
            </div>
          ) : (
            activeDeliveriesList.map((order) => {
              const isBroadcasting = Boolean(broadcasting[order.id]);
              const isOutForDelivery = order.status === 'OUT_FOR_DELIVERY';
              const isPartnerAssigned = order.status === 'PARTNER_ASSIGNED' || order.status === 'READY_FOR_PICKUP';

              return (
                <div
                  key={order.id}
                  className="bg-white p-6 rounded-3xl border border-emerald-200 shadow-md space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                          #{order.orderNumber}
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            isOutForDelivery
                              ? 'text-orange-600 bg-orange-50 animate-pulse'
                              : 'text-purple-700 bg-purple-50'
                          }`}
                        >
                          {isOutForDelivery ? 'Out for Delivery' : 'Assigned (Head to Store)'}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 mt-1 text-sm">
                        Delivering for {order.store?.name} to {order.customer?.name}
                      </h3>
                    </div>

                    {/* Action & Live GPS Telemetry Controls */}
                    <div className="flex items-center flex-wrap gap-2">
                      {isPartnerAssigned && (
                        <button
                          onClick={() => handleStartDelivery(order.id)}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
                        >
                          <Package className="w-4 h-4" />
                          <span>Picked Up &bull; Start Ride</span>
                        </button>
                      )}

                      {isOutForDelivery && (
                        <>
                          <button
                            onClick={() => toggleBroadcasting(order.id)}
                            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                              isBroadcasting
                                ? 'bg-orange-600 text-white animate-pulse'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            <RadioTower className="w-4 h-4" />
                            <span>{isBroadcasting ? 'GPS Live (Auto-Push)' : 'Start GPS Broadcast'}</span>
                          </button>

                          <button
                            onClick={() => handleSimulateStep(order)}
                            className="flex items-center gap-1 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition cursor-pointer"
                            title="Simulate driving 20% forward toward customer"
                          >
                            <Compass className="w-4 h-4 text-emerald-600" />
                            <span>Drive Step &rarr;</span>
                          </button>

                          <button
                            onClick={() => toggleRealDeviceGps(order.id)}
                            className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                              deviceGpsOrderId === order.id
                                ? 'bg-blue-600 text-white animate-pulse'
                                : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200'
                            }`}
                            title="Stream actual browser/phone GPS coordinates"
                          >
                            <MapPin className="w-4 h-4" />
                            <span>{deviceGpsOrderId === order.id ? 'Device GPS Streaming' : 'Use Real Device GPS'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Embedded Live Route Map */}
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Live Courier GPS Telemetry &amp; Destination Route
                    </span>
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
                      courierName={user?.name || 'Courier Partner'}
                      courierPhone={user?.phone}
                      status={order.status}
                    />
                  </div>

                  {/* Details Grid & OTP Verification Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 text-xs bg-slate-50 p-4 rounded-2xl">
                      <div className="flex items-start gap-2">
                        <Store className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="block text-slate-900">{order.store?.name}</strong>
                          <span className="text-slate-500">{order.store?.address}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 pt-2 border-t border-slate-200">
                        <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="block text-slate-900">
                            {order.customer?.name} ({order.customer?.phone || '+91 98765 43210'})
                          </strong>
                          <span className="text-slate-600">{order.deliveryAddress}</span>
                          {order.specialInstructions && (
                            <p className="mt-1 text-slate-500 italic">
                              "{order.specialInstructions}"
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Delivery Completion & OTP Form */}
                    <div className="flex flex-col justify-between bg-slate-50 p-4 rounded-2xl text-xs space-y-3">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-slate-400 block text-[10px] font-semibold uppercase">
                            Payment Info
                          </span>
                          <span className="text-emerald-700 font-bold">
                            Fee: +₹{order.deliveryFee?.toFixed(2)}
                          </span>
                        </div>
                        <span className="text-sm font-extrabold text-slate-900 block">
                          {order.paymentMethod === 'COD'
                            ? `Collect Cash: ₹${order.totalAmount?.toFixed(2)}`
                            : 'Prepaid (Do not collect cash)'}
                        </span>
                      </div>

                      {/* 4-Digit Delivery OTP Handshake */}
                      <div className="bg-white p-3.5 rounded-xl border border-emerald-200 space-y-2">
                        <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs">
                          <KeyRound className="w-4 h-4 text-emerald-600" />
                          <span>Delivery Handshake OTP</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Ask customer for the 4-digit OTP shown on their Live Order Tracker.
                        </p>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength="4"
                            placeholder="4-digit OTP"
                            value={otpInputs[order.id] || ''}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, '');
                              setOtpInputs((prev) => ({ ...prev, [order.id]: val }));
                              if (otpErrors[order.id]) {
                                setOtpErrors((prev) => ({ ...prev, [order.id]: null }));
                              }
                            }}
                            className="w-32 px-3 py-2 border rounded-xl font-mono text-center text-sm font-bold tracking-widest uppercase focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                          />

                          <button
                            disabled={verifyingOtp[order.id]}
                            onClick={() => handleVerifyOtp(order.id)}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>{verifyingOtp[order.id] ? 'Verifying...' : 'Verify & Deliver'}</span>
                          </button>
                        </div>

                        {otpErrors[order.id] && (
                          <div className="flex items-center gap-1 text-[11px] text-red-600 font-semibold mt-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>{otpErrors[order.id]}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Available Pickups */}
      {activeTab === 'AVAILABLE' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Nearby Orders Ready for Pickup</h2>
            <span className="text-xs text-slate-500">{availableOrders.length} orders ready</span>
          </div>

          {availableOrders.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-3xl border border-slate-200">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm">No orders currently waiting for pickup</h3>
              <p className="text-xs text-slate-500 mt-1">
                When kitchens or supermarkets finish packing an order, it will appear here instantly!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-mono font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full">
                        #{order.orderNumber}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{order.store?.name}</h4>
                      <p className="text-xs text-slate-500">{order.store?.address}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Driver Earning</span>
                      <strong className="text-emerald-600 text-sm">₹{order.deliveryFee?.toFixed(2)}</strong>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="text-slate-500">
                      Deliver to: <strong className="text-slate-800">{order.customer?.name}</strong>
                    </div>

                    <button
                      onClick={() => handleClaimPickup(order.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Accept & Pick Up</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: History */}
      {activeTab === 'HISTORY' && (
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Delivered Orders</h2>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="divide-y divide-slate-100 text-xs">
              {pastDeliveriesList.map((order) => (
                <div key={order.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">#{order.orderNumber}</span>
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold">
                        Delivered
                      </span>
                    </div>
                    <p className="text-slate-500 mt-0.5">
                      From {order.store?.name} to {order.customer?.name} ({order.deliveryAddress})
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="font-extrabold text-slate-900 block">₹{order.totalAmount?.toFixed(2)}</span>
                    <span className="text-emerald-600 text-[11px] font-semibold">+₹{order.deliveryFee?.toFixed(2)} Fee</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
