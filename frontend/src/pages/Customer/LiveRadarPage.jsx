import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import api from '../../api/axios';
import { subscribeToAllTracking, subscribeToAllOrders } from '../../api/websocket';
import {
  Radar,
  MapPin,
  Store as StoreIcon,
  Bike,
  Compass,
  Navigation,
  Star,
  Clock,
  ArrowRight,
  Radio,
  Sparkles,
} from 'lucide-react';

export default function LiveRadarPage() {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersRef = useRef({
    userPin: null,
    stores: [],
    couriers: new Map(), // orderId -> marker
    routes: new Map(), // orderId -> polyline
  });

  const [userCoords, setUserCoords] = useState({
    lat: Number(localStorage.getItem('user_lat')) || 12.9716,
    lng: Number(localStorage.getItem('user_lng')) || 77.5946,
  });
  const [stores, setStores] = useState([]);
  const [nearbySql, setNearbySql] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]);
  const [watchingGps, setWatchingGps] = useState(false);
  const [events, setEvents] = useState([]);
  const watchIdRef = useRef(null);

  const pushEvent = (msg) => {
    setEvents((prev) => [
      { id: Date.now() + Math.random(), time: new Date().toLocaleTimeString(), msg },
      ...prev.slice(0, 12),
    ]);
  };

  const fetchRadarData = async (lat = userCoords.lat, lng = userCoords.lng) => {
    try {
      const res = await api.get('/tracking/live', {
        params: { lat, lng, radiusKm: 25 },
      });
      setStores(res.data.stores || []);
      setNearbySql(res.data.nearbyStoresSql || []);
      setActiveOrders(res.data.activeOrders || []);
    } catch (err) {
      console.error('Failed to fetch live radar data', err);
    }
  };

  useEffect(() => {
    fetchRadarData();
    const interval = setInterval(() => fetchRadarData(), 10000);
    return () => clearInterval(interval);
  }, [userCoords.lat, userCoords.lng]);

  // WebSocket live radar listeners
  useEffect(() => {
    const unsubTrack = subscribeToAllTracking((packet) => {
      if (!packet || !packet.orderId || !packet.latitude || !packet.longitude) return;

      setActiveOrders((prev) =>
        prev.map((o) =>
          o.id === packet.orderId
            ? {
                ...o,
                currentLatitude: Number(packet.latitude),
                currentLongitude: Number(packet.longitude),
              }
            : o
        )
      );

      pushEvent(
        `Order #${packet.orderId} courier moved to (${Number(packet.latitude).toFixed(4)}, ${Number(
          packet.longitude
        ).toFixed(4)})`
      );
    });

    const unsubOrders = subscribeToAllOrders((update) => {
      if (!update) return;
      pushEvent(`Order #${update.orderNumber || update.orderId} transitioned -> ${update.status}`);
      fetchRadarData();
    });

    return () => {
      unsubTrack();
      unsubOrders();
    };
  }, []);

  // Cleanup GPS watch on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const toggleLiveDeviceGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    if (watchingGps) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setWatchingGps(false);
      pushEvent('Stopped real-time browser GPS tracking.');
      return;
    }

    setWatchingGps(true);
    pushEvent('Started live device GPS watchPosition()...');
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });
        localStorage.setItem('user_lat', lat);
        localStorage.setItem('user_lng', lng);
        window.dispatchEvent(new Event('location_changed'));
        pushEvent(`Live GPS pin updated: (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
      },
      () => {
        setWatchingGps(false);
        pushEvent('Location access denied; click anywhere on map to place pin.');
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
  };

  // Initialize and sync Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
      }).setView([userCoords.lat, userCoords.lng], 15);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Click anywhere on map to relocate customer GPS pin
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        setUserCoords({ lat, lng });
        localStorage.setItem('user_lat', lat);
        localStorage.setItem('user_lng', lng);
        window.dispatchEvent(new Event('location_changed'));
        pushEvent(`Pinned delivery location at (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
      });

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // 1. User Pin
    const userIcon = L.divIcon({
      className: 'custom-leaflet-icon',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg border-2 border-white ring-4 ring-blue-500/30">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/></svg>
          </div>
          <span class="absolute -bottom-5 bg-blue-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap">Your Pin</span>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    if (!layersRef.current.userPin) {
      layersRef.current.userPin = L.marker([userCoords.lat, userCoords.lng], { icon: userIcon })
        .addTo(map)
        .bindPopup('<b>Your Delivery Pin</b><br/>Click anywhere on map to move');
    } else {
      layersRef.current.userPin.setLatLng([userCoords.lat, userCoords.lng]);
    }

    // 2. Store Pins
    layersRef.current.stores.forEach((m) => map.removeLayer(m));
    layersRef.current.stores = [];

    stores.forEach((store) => {
      if (!store.latitude || !store.longitude) return;
      const colorClass =
        store.storeType === 'GROCERY'
          ? 'bg-emerald-600'
          : store.storeType === 'TIFFIN'
          ? 'bg-amber-500'
          : 'bg-orange-600';

      const storeIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="w-8 h-8 rounded-xl ${colorClass} text-white flex items-center justify-center shadow-md border-2 border-white font-black text-[10px]">
              ${store.storeType === 'GROCERY' ? 'GR' : store.storeType === 'TIFFIN' ? 'TF' : 'FD'}
            </div>
            <span class="absolute -bottom-5 bg-slate-900/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap">${store.name.split(' ')[0]}</span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([store.latitude, store.longitude], { icon: storeIcon })
        .addTo(map)
        .bindPopup(
          `<div style="min-width:170px">
            <b>${store.name}</b><br/>
            <span style="font-size:11px;color:#64748b">${store.storeType} &bull; ★ ${store.rating}</span><br/>
            <span style="font-size:11px">${store.address}</span><br/>
            <a href="/store/${store.id}" style="display:inline-block;margin-top:6px;color:#ea580c;font-weight:bold;font-size:12px;">Open Menu &rarr;</a>
          </div>`
        );
      layersRef.current.stores.push(marker);
    });

    // 3. Active Moving Couriers & Routes
    const activeIds = new Set();
    activeOrders.forEach((order) => {
      const cLat = order.currentLatitude || order.store?.latitude;
      const cLng = order.currentLongitude || order.store?.longitude;
      if (!cLat || !cLng) return;

      activeIds.add(order.id);

      const courierIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: `
          <div class="relative w-11 h-11 flex items-center justify-center">
            <div class="radar-ring"></div>
            <div class="w-9 h-9 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xl border-2 border-white relative z-10 text-[10px] font-black">
              🛵
            </div>
            <span class="absolute -bottom-5 bg-rose-700 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow whitespace-nowrap z-20">#${order.orderNumber}</span>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      if (!layersRef.current.couriers.has(order.id)) {
        const m = L.marker([cLat, cLng], { icon: courierIcon })
          .addTo(map)
          .bindPopup(
            `<b>Order #${order.orderNumber}</b><br/>Status: ${order.status}<br/>Courier: ${
              order.deliveryPartner?.name || 'Dispatching'
            }<br/><a href="/orders/${order.orderNumber}" style="color:#ea580c;font-weight:bold;">Track Order &rarr;</a>`
          );
        layersRef.current.couriers.set(order.id, m);
      } else {
        layersRef.current.couriers.get(order.id).setLatLng([cLat, cLng]);
      }

      if (order.deliveryLatitude && order.deliveryLongitude) {
        const coords = [
          [cLat, cLng],
          [order.deliveryLatitude, order.deliveryLongitude],
        ];
        if (!layersRef.current.routes.has(order.id)) {
          const line = L.polyline(coords, {
            color: '#e11d48',
            weight: 3,
            dashArray: '5, 6',
            opacity: 0.85,
          }).addTo(map);
          layersRef.current.routes.set(order.id, line);
        } else {
          layersRef.current.routes.get(order.id).setLatLngs(coords);
        }
      }
    });

    // Clean up completed courier markers
    for (const [id, marker] of layersRef.current.couriers.entries()) {
      if (!activeIds.has(id)) {
        map.removeLayer(marker);
        layersRef.current.couriers.delete(id);
      }
    }
    for (const [id, line] of layersRef.current.routes.entries()) {
      if (!activeIds.has(id)) {
        map.removeLayer(line);
        layersRef.current.routes.delete(id);
      }
    }
  }, [stores, activeOrders, userCoords.lat, userCoords.lng]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold mb-2">
            <Radar className="w-4 h-4 animate-spin" />
            <span>Real-Time Geospatial Operations Radar</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">Live Stores, Drivers & Delivery Map</h1>
          <p className="text-xs text-slate-300 mt-1">
            Click anywhere on the map to move your delivery pin (powered by MySQL Native SQL Haversine &amp; STOMP WebSockets).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={toggleLiveDeviceGps}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              watchingGps
                ? 'bg-emerald-500 text-white animate-pulse'
                : 'bg-orange-600 hover:bg-orange-700 text-white'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>{watchingGps ? 'Live GPS Tracking ON' : 'Stream My Live GPS'}</span>
          </button>
        </div>
      </div>

      {/* Map + Side Telemetry Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Map */}
        <div className="lg:col-span-8 bg-white p-2 rounded-3xl border border-slate-200 shadow-md relative h-[540px]">
          <div ref={mapContainerRef} className="w-full h-full rounded-2xl" />

          {/* Legend */}
          <div className="absolute bottom-5 left-5 z-20 bg-white/95 backdrop-blur-md px-3 py-2 rounded-2xl shadow-lg border border-slate-200 flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-700">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Your Pin</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-orange-600 inline-block" /> Restaurant</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Tiffins</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> Grocery</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-rose-600 inline-block" /> Live Courier</span>
          </div>
        </div>

        {/* Right Telemetry Panel */}
        <div className="lg:col-span-4 space-y-4">
          {/* Active In-Transit Shipments */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
                <Bike className="w-4 h-4 text-rose-600" />
                <span>Active Live Deliveries ({activeOrders.length})</span>
              </h2>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                WS LIVE
              </span>
            </div>

            {activeOrders.length === 0 ? (
              <p className="text-xs text-slate-500">No active deliveries in transit right now.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {activeOrders.map((o) => (
                  <Link
                    key={o.id}
                    to={`/orders/${o.orderNumber}`}
                    className="block p-3 rounded-2xl bg-slate-50 hover:bg-orange-50 border border-slate-100 transition"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-slate-900">#{o.orderNumber}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                        {o.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      {o.store?.name} &rarr; {o.customer?.name}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Native SQL Distance-Sorted Stores */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <StoreIcon className="w-4 h-4 text-orange-600" />
              <span>Nearest Stores (MySQL Haversine)</span>
            </h2>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {(nearbySql.length > 0 ? nearbySql : stores).map((s) => (
                <Link
                  key={s.id}
                  to={`/store/${s.id}`}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-orange-50 transition text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-bold text-slate-900 truncate">{s.name}</div>
                    <div className="text-[10px] text-slate-500">
                      {s.storeType} &bull; ★ {s.rating}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-lg">
                    {s.distanceKm !== undefined ? `${s.distanceKm} km` : 'Nearby'}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Live WebSocket Event Log */}
          <div className="bg-slate-900 text-slate-100 p-4 rounded-3xl space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
              <span className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> Real-Time WebSocket Telemetry
              </span>
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto font-mono text-[10px] text-slate-300">
              {events.length === 0 ? (
                <p className="text-slate-500">Listening on /topic/tracking/all &amp; /topic/orders/all...</p>
              ) : (
                events.map((ev) => (
                  <div key={ev.id}>
                    <span className="text-slate-500">[{ev.time}]</span> {ev.msg}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
