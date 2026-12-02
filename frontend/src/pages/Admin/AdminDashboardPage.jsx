import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  Database,
  Users,
  Store as StoreIcon,
  Package,
  ShoppingBag,
  Trash2,
  Plus,
  RefreshCw,
  BarChart3,
  Cpu,
  CheckCircle2,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('OVERVIEW'); // OVERVIEW | ORDERS | PRODUCTS | STORES | USERS
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Quick Add Forms
  const [newUser, setNewUser] = useState({ name: '', email: '', password: 'password123', phone: '', role: 'ROLE_CUSTOMER', address: '' });
  const [newItem, setNewItem] = useState({ name: '', price: '', category: 'Specials', stockQuantity: 50, storeId: '', isVeg: true, description: '' });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const fetchAllAdminData = async () => {
    try {
      const [ovRes, uRes, sRes, iRes, oRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/users'),
        api.get('/admin/stores'),
        api.get('/admin/items'),
        api.get('/admin/orders'),
      ]);
      setOverview(ovRes.data);
      setUsers(uRes.data || []);
      setStores(sRes.data || []);
      setItems(iRes.data || []);
      setOrders(oRes.data || []);
      if (sRes.data?.length > 0 && !newItem.storeId) {
        setNewItem((prev) => ({ ...prev, storeId: sRes.data[0].id }));
      }
    } catch (err) {
      console.error('Failed to load admin portal data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, [user]);

  const handleOrderStatusChange = async (orderId, status) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      notify(`Order #${orderId} updated to ${status}`);
      fetchAllAdminData();
    } catch (err) {
      alert('Failed to update order status: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteOrder = async (orderId) => {
    try {
      await api.delete(`/admin/orders/${orderId}`);
      notify(`Order #${orderId} deleted`);
      fetchAllAdminData();
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', newUser);
      setNewUser({ name: '', email: '', password: 'password123', phone: '', role: 'ROLE_CUSTOMER', address: '' });
      notify('User created in database!');
      fetchAllAdminData();
    } catch (err) {
      alert('Failed to create user: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      notify('User deleted');
      fetchAllAdminData();
    } catch (err) {
      alert('Could not delete user (may own active orders/stores): ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/items', {
        ...newItem,
        price: parseFloat(newItem.price),
        stockQuantity: parseInt(newItem.stockQuantity, 10),
        storeId: Number(newItem.storeId),
      });
      setNewItem({ ...newItem, name: '', price: '', description: '' });
      notify('Product added to catalog!');
      fetchAllAdminData();
    } catch (err) {
      alert('Failed to add item: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteItem = async (id) => {
    try {
      await api.delete(`/admin/items/${id}`);
      notify('Item removed');
      fetchAllAdminData();
    } catch (err) {
      alert('Could not delete item (referenced by existing orders)');
    }
  };

  const handleToggleStoreOpen = async (store) => {
    try {
      await api.put(`/admin/stores/${store.id}`, { isOpen: !store.isOpen });
      notify(`${store.name} is now ${!store.isOpen ? 'OPEN' : 'CLOSED'}`);
      fetchAllAdminData();
    } catch (err) {
      alert('Failed to update store');
    }
  };

  const dbStats = overview?.hibernateStats || {};
  const analytics = overview?.analytics || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-indigo-300" />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold mb-1">
              <Database className="w-3.5 h-3.5" />
              <span>{dbStats.databaseProductName || 'SQL'} &bull; Hibernate ORM {dbStats.hibernateVersion || '6.x'}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black">Admin Control Center &amp; SQL Telemetry</h1>
            <p className="text-xs text-slate-300">
              Unified management across Users, Stores, Products, and Real-Time Orders (Inspired by FoodFrenzy Admin)
            </p>
          </div>
        </div>

        <button
          onClick={fetchAllAdminData}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Live Stats</span>
        </button>
      </div>

      {toast && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'OVERVIEW', label: 'SQL & Hibernate Analytics', icon: BarChart3 },
          { id: 'ORDERS', label: `Orders (${orders.length})`, icon: Package },
          { id: 'PRODUCTS', label: `Products (${items.length})`, icon: ShoppingBag },
          { id: 'STORES', label: `Stores (${stores.length})`, icon: StoreIcon },
          { id: 'USERS', label: `Users (${users.length})`, icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & HIBERNATE / SQL TELEMETRY */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Gross Platform Revenue</span>
              <div className="text-2xl font-black text-emerald-600 mt-1">
                ₹{Number(analytics.grossRevenue || 0).toFixed(2)}
              </div>
              <span className="text-[11px] text-slate-400">Avg Order: ₹{analytics.averageOrderValue || 0}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Total Orders</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{overview?.orderCount || 0}</div>
              <span className="text-[11px] text-slate-400">Real-Time State Machine</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Catalog Items</span>
              <div className="text-2xl font-black text-orange-600 mt-1">{overview?.itemCount || 0}</div>
              <span className="text-[11px] text-slate-400">Across {overview?.storeCount || 0} Multi-Vendor Stores</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Registered Users</span>
              <div className="text-2xl font-black text-indigo-600 mt-1">{overview?.userCount || 0}</div>
              <span className="text-[11px] text-slate-400">{overview?.planCount || 0} Subscription Plans</span>
            </div>
          </div>

          {/* Hibernate ORM & Database Engine Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                <Cpu className="w-4 h-4 text-indigo-600" />
                <span>Live Hibernate ORM &amp; JDBC Diagnostics</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="text-slate-400 block">Database Engine</span>
                  <strong className="text-slate-900">{dbStats.databaseProductName} {dbStats.databaseProductVersion}</strong>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="text-slate-400 block">JDBC Driver</span>
                  <strong className="text-slate-900 truncate block">{dbStats.driverName}</strong>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="text-slate-400 block">Hibernate Queries Executed</span>
                  <strong className="text-indigo-700 font-mono text-base">{dbStats.queriesExecuted ?? 0}</strong>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="text-slate-400 block">Entity Loads / Inserts</span>
                  <strong className="text-emerald-700 font-mono text-base">
                    {dbStats.entityLoads ?? 0} / {dbStats.entityInserts ?? 0}
                  </strong>
                </div>
              </div>
            </div>

            {/* Top Selling Items (Native SQL Aggregation) */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-slate-900">Top Selling Dishes (Native SQL GROUP BY)</h3>
              <div className="divide-y divide-slate-100 text-xs">
                {(analytics.topSellingItems || []).length === 0 ? (
                  <p className="text-slate-500">Place orders to populate sales analytics.</p>
                ) : (
                  analytics.topSellingItems.map((it, i) => (
                    <div key={i} className="py-2 flex items-center justify-between">
                      <span className="font-semibold text-slate-800">{it.itemName}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500">{it.unitsSold} sold</span>
                        <span className="font-bold text-emerald-700">₹{it.totalSales}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS */}
      {activeTab === 'ORDERS' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
              <tr>
                <th className="p-4">Order #</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Store</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="p-4 font-mono font-bold text-slate-900">#{o.orderNumber}</td>
                  <td className="p-4">{o.customer?.name}</td>
                  <td className="p-4">{o.store?.name}</td>
                  <td className="p-4 font-bold text-orange-600">₹{o.totalAmount?.toFixed(2)}</td>
                  <td className="p-4">
                    <select
                      value={o.status}
                      onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                      className="border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold bg-white"
                    >
                      {['PLACED', 'PREPARING', 'SEARCHING_FOR_PARTNER', 'PARTNER_ASSIGNED', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDeleteOrder(o.id)} className="text-red-500 hover:text-red-700 p-1 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: PRODUCTS */}
      {activeTab === 'PRODUCTS' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateItem} className="bg-white p-5 rounded-3xl border border-slate-200 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end text-xs">
            <div className="sm:col-span-2">
              <label className="font-bold text-slate-600 block mb-1">Product Name</label>
              <input required value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} placeholder="e.g. Chicken Biryani" className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Store</label>
              <select value={newItem.storeId} onChange={(e) => setNewItem({ ...newItem, storeId: e.target.value })} className="w-full px-3 py-2 border rounded-xl bg-white">
                {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Price (₹)</label>
              <input required type="number" step="0.01" value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Category</label>
              <input value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <button type="submit" className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </form>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4">Store</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((it) => (
                  <tr key={it.id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono text-slate-500">{it.id}</td>
                    <td className="p-4 font-bold text-slate-900">{it.name}</td>
                    <td className="p-4 text-slate-600">{it.store?.name}</td>
                    <td className="p-4">{it.category}</td>
                    <td className="p-4 font-bold">₹{it.price}</td>
                    <td className="p-4">{it.stockQuantity}</td>
                    <td className="p-4 text-right">
                      <button onClick={() => handleDeleteItem(it.id)} className="text-red-500 hover:text-red-700 p-1 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: STORES */}
      {activeTab === 'STORES' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stores.map((s) => (
            <div key={s.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-800">{s.storeType}</span>
                <h3 className="font-bold text-slate-900 text-base mt-1">{s.name}</h3>
                <p className="text-xs text-slate-500">{s.address}</p>
                <p className="text-[11px] font-mono text-slate-400 mt-1">GPS: {s.latitude}, {s.longitude}</p>
              </div>
              <button
                onClick={() => handleToggleStoreOpen(s)}
                className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  s.isOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}
              >
                {s.isOpen ? 'OPEN' : 'CLOSED'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: USERS */}
      {activeTab === 'USERS' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateUser} className="bg-white p-5 rounded-3xl border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs">
            <div>
              <label className="font-bold text-slate-600 block mb-1">Full Name</label>
              <input required value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Email</label>
              <input required type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Phone</label>
              <input value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Role</label>
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full px-3 py-2 border rounded-xl bg-white">
                <option value="ROLE_CUSTOMER">Customer</option>
                <option value="ROLE_VENDOR">Vendor</option>
                <option value="ROLE_DELIVERY_PARTNER">Delivery Partner</option>
                <option value="ROLE_ADMIN">Admin</option>
              </select>
            </div>
            <button type="submit" className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-4 h-4" /> Add User
            </button>
          </form>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono text-slate-500">{u.id}</td>
                    <td className="p-4 font-bold text-slate-900">{u.name}</td>
                    <td className="p-4">{u.email}</td>
                    <td className="p-4">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => handleDeleteUser(u.id)} className="text-red-500 hover:text-red-700 p-1 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
