import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  Store,
  Package,
  Layers,
  CheckCircle2,
  Clock,
  Plus,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  Edit,
  Trash2,
  AlertTriangle,
  Bell,
  Sparkles,
} from 'lucide-react';
import { subscribeToVendorOrders } from '../../api/websocket';

export default function VendorDashboardPage() {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState(null);
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ORDERS'); // ORDERS or MENU
  const [recentAlert, setRecentAlert] = useState(null);

  // New Item Modal Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Curries',
    stockQuantity: 50,
    isVeg: true,
    imageUrl: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const storesRes = await api.get('/vendor/stores');
      setStores(storesRes.data);

      if (storesRes.data.length > 0) {
        const current = selectedStore || storesRes.data[0];
        setSelectedStore(current);

        const [ordersRes, itemsRes] = await Promise.all([
          api.get('/vendor/orders'),
          api.get(`/stores/${current.id}/items`),
        ]);
        setOrders(ordersRes.data);
        setItems(itemsRes.data);
      }
    } catch (err) {
      console.error('Failed to load vendor data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Heartbeat sync every 15 seconds
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [user]);

  // Real-time WebSocket listener for instant kitchen incoming orders
  useEffect(() => {
    if (!selectedStore?.id) return;

    const unsubscribe = subscribeToVendorOrders(selectedStore.id, (payload) => {
      if (payload) {
        // Trigger alert banner
        setRecentAlert({
          orderNumber: payload.orderNumber || payload.orderId,
          customerName: payload.customerName || 'Customer',
          totalAmount: payload.totalAmount || 0,
          timestamp: new Date().toLocaleTimeString(),
        });

        // Play gentle kitchen order bell using Web Audio API
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
            osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
            osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
            gain.gain.setValueAtTime(0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
            osc.start();
            osc.stop(ctx.currentTime + 0.45);
          }
        } catch (e) {}

        // Instantly refresh active list
        fetchData();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [selectedStore?.id]);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.patch(`/vendor/orders/${orderId}/status`, { status: newStatus });
      fetchData();
    } catch (err) {
      alert('Failed to update status: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleToggleAvailability = async (itemId) => {
    try {
      await api.patch(`/vendor/items/${itemId}/availability`);
      fetchData();
    } catch (err) {
      alert('Failed to toggle availability');
    }
  };

  const handleUpdateStock = async (itemId, newStock) => {
    try {
      await api.patch(`/vendor/items/${itemId}/stock`, { stockQuantity: Number(newStock) });
      fetchData();
    } catch (err) {
      alert('Failed to update stock');
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    if (!selectedStore) return;
    try {
      await api.post(`/vendor/stores/${selectedStore.id}/items`, {
        ...newItem,
        price: parseFloat(newItem.price),
        stockQuantity: parseInt(newItem.stockQuantity),
      });
      setIsModalOpen(false);
      setNewItem({
        name: '',
        description: '',
        price: '',
        category: 'Curries',
        stockQuantity: 50,
        isVeg: true,
        imageUrl: '',
      });
      fetchData();
    } catch (err) {
      alert('Failed to create item: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleToggleStoreOpen = async () => {
    if (!selectedStore) return;
    try {
      const res = await api.put(`/vendor/stores/${selectedStore.id}`, {
        isOpen: !selectedStore.isOpen,
      });
      setSelectedStore(res.data);
      fetchData();
    } catch (err) {
      alert('Failed to update store status');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Vendor Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">
                {selectedStore?.name || 'Vendor Management Panel'}
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 uppercase">
                {selectedStore?.storeType}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Logged in as: <strong>{user?.name}</strong> ({user?.email})
            </p>
          </div>
        </div>

        {/* Store Open/Close Toggle */}
        {selectedStore && (
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleStoreOpen}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                selectedStore.isOpen
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  : 'bg-red-50 text-red-800 border border-red-200 hover:bg-red-100'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${selectedStore.isOpen ? 'bg-emerald-500 animate-ping' : 'bg-red-500'}`} />
              <span>{selectedStore.isOpen ? 'Store is LIVE (Accepting Orders)' : 'Store is CLOSED'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('ORDERS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'ORDERS'
              ? 'bg-orange-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Live Incoming Orders ({orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length})</span>
        </button>

        <button
          onClick={() => setActiveTab('MENU')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'MENU'
              ? 'bg-orange-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Catalog & Stock Manager ({items.length})</span>
        </button>
      </div>

      {/* Tab 1: Live Incoming Orders */}
      {activeTab === 'ORDERS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Active Order Queue</h2>
            <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold">Live Kitchen Telemetry Connected</span>
            </div>
          </div>

          {recentAlert && (
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between animate-in slide-in-from-top duration-300">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5 text-amber-100 animate-bounce" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-bold tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                      New Instant Order
                    </span>
                    <span className="text-xs font-mono font-bold">#{recentAlert.orderNumber}</span>
                  </div>
                  <p className="text-xs font-medium text-amber-50 mt-0.5">
                    Order received from <strong>{recentAlert.customerName}</strong> &bull; Total: ₹{recentAlert.totalAmount?.toFixed(2)} ({recentAlert.timestamp})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setRecentAlert(null)}
                className="text-xs font-bold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {orders.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-3xl border border-slate-200">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm">No incoming orders</h3>
              <p className="text-xs text-slate-500 mt-1">
                New customer orders will appear here instantly!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-mono font-bold text-slate-900">
                        #{order.orderNumber}
                      </span>
                      <h4 className="text-sm font-bold text-slate-800 mt-0.5">
                        Customer: {order.customer?.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate max-w-[240px]">
                        {order.deliveryAddress}
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                        order.status === 'PLACED'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : order.status === 'PREPARING'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : order.status === 'READY_FOR_PICKUP'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : order.status === 'OUT_FOR_DELIVERY'
                          ? 'bg-orange-50 text-orange-700 border border-orange-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Order Items */}
                  <div className="bg-slate-50 p-3 rounded-xl divide-y divide-slate-100 text-xs">
                    {order.orderItems?.map((item) => (
                      <div key={item.id} className="py-1 flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {item.quantity}x {item.itemName}
                        </span>
                        <span className="text-slate-600">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="pt-2 flex justify-between font-bold text-slate-900">
                      <span>Total Amount:</span>
                      <span className="text-orange-600">₹{order.totalAmount?.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Action Buttons for State Machine */}
                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                    {order.status === 'PLACED' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, 'PREPARING')}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-xs"
                      >
                        Accept & Start Preparing
                      </button>
                    )}

                    {order.status === 'PREPARING' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, 'READY_FOR_PICKUP')}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-xs"
                      >
                        Mark Ready for Driver Pickup
                      </button>
                    )}

                    {order.status === 'READY_FOR_PICKUP' && (
                      <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-1.5 rounded-xl">
                        Awaiting Delivery Partner Pickup
                      </span>
                    )}

                    {order.status === 'OUT_FOR_DELIVERY' && (
                      <span className="text-xs font-semibold text-orange-700 bg-orange-50 px-3 py-1.5 rounded-xl">
                        Out for Delivery by {order.deliveryPartner?.name || 'Driver'}
                      </span>
                    )}

                    {order.status === 'DELIVERED' && (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">
                        Completed & Delivered
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Catalog & Stock Manager */}
      {activeTab === 'MENU' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Store Catalog & Inventory</h2>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Item</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="p-4">Item</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock Quantity</th>
                    <th className="p-4">Availability</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-10 h-10 rounded-lg object-cover border border-slate-100"
                            />
                          )}
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  item.isVeg ? 'bg-emerald-500' : 'bg-red-500'
                                }`}
                              />
                              <span>{item.name}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 line-clamp-1 max-w-xs">
                              {item.description}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 text-slate-600 font-medium">
                        {item.category || 'General'}
                      </td>

                      <td className="p-4 font-bold text-slate-900">
                        ₹{item.price.toFixed(2)}
                      </td>

                      {/* Stock Quantity edit */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            defaultValue={item.stockQuantity}
                            onBlur={(e) => handleUpdateStock(item.id, e.target.value)}
                            className="w-16 p-1 text-center bg-slate-50 border border-slate-200 rounded-lg font-bold text-xs"
                          />
                          <span className="text-[10px] text-slate-400">units</span>
                        </div>
                      </td>

                      {/* In Stock / Out of Stock toggle */}
                      <td className="p-4">
                        <button
                          onClick={() => handleToggleAvailability(item.id)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold transition flex items-center gap-1 ${
                            item.isAvailable
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${item.isAvailable ? 'bg-emerald-600' : 'bg-red-600'}`} />
                          <span>{item.isAvailable ? 'In Stock' : 'Out of Stock'}</span>
                        </button>
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleToggleAvailability(item.id)}
                          className="text-xs text-orange-600 hover:underline font-semibold"
                        >
                          Toggle Status
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add New Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-100 space-y-4">
            <h3 className="text-lg font-black text-slate-900">Add Item to Catalog</h3>

            <form onSubmit={handleCreateItem} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Item / Product Name</label>
                <input
                  type="text"
                  required
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g. Paneer Butter Masala or Fresh Milk 1L"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="Describe ingredients, portion size, freshness..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newItem.price}
                    onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                    placeholder="150.00"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={newItem.stockQuantity}
                    onChange={(e) => setNewItem({ ...newItem, stockQuantity: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    placeholder="Curries, Snacks, Dairy..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Diet Type</label>
                  <select
                    value={newItem.isVeg ? 'true' : 'false'}
                    onChange={(e) => setNewItem({ ...newItem, isVeg: e.target.value === 'true' })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="true">Pure Vegetarian</option>
                    <option value="false">Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Image URL (Optional)</label>
                <input
                  type="url"
                  value={newItem.imageUrl}
                  onChange={(e) => setNewItem({ ...newItem, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-xs"
                >
                  Add Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
