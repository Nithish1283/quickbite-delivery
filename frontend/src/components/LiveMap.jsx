import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Compass, Gauge } from 'lucide-react';
import { subscribeToTracking } from '../api/websocket';
import api from '../api/axios';

export default function LiveMap({
  orderId,
  store,
  customer,
  courierLocation,
  courierName,
  courierPhone,
  status,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({
    store: null,
    courier: null,
    customer: null,
    plannedPolyline: null,
    trailPolyline: null,
  });

  const [distanceKm, setDistanceKm] = useState(null);
  const [etaMins, setEtaMins] = useState(null);
  const [streamActive, setStreamActive] = useState(false);
  const [speedKmh, setSpeedKmh] = useState(22);
  const [trailPoints, setTrailPoints] = useState([]);

  // Fallback coords
  const storeLat = store?.latitude || 12.9725;
  const storeLng = store?.longitude || 77.5960;
  const destLat = customer?.latitude || 12.9716;
  const destLng = customer?.longitude || 77.5946;

  // Local live position state
  const [liveCoords, setLiveCoords] = useState({
    lat: courierLocation?.latitude || storeLat,
    lng: courierLocation?.longitude || storeLng,
  });

  // Load persisted GPS breadcrumbs from SQL/Hibernate on mount or orderId change
  useEffect(() => {
    if (!orderId) return;
    api
      .get(`/tracking/orders/${orderId}/history`)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const pts = res.data.map((p) => [p.latitude, p.longitude]);
          setTrailPoints(pts);
          const last = res.data[res.data.length - 1];
          setLiveCoords({ lat: last.latitude, lng: last.longitude });
          if (last.speed) setSpeedKmh(Math.round(last.speed));
        } else {
          setTrailPoints([[storeLat, storeLng]]);
        }
      })
      .catch(() => {
        setTrailPoints([[storeLat, storeLng]]);
      });
  }, [orderId, storeLat, storeLng]);

  // Sync if prop changes externally
  useEffect(() => {
    if (courierLocation?.latitude && courierLocation?.longitude) {
      setLiveCoords({
        lat: courierLocation.latitude,
        lng: courierLocation.longitude,
      });
    }
  }, [courierLocation?.latitude, courierLocation?.longitude]);

  // Subscribe to real-time WebSocket telemetry stream
  useEffect(() => {
    if (!orderId) return;

    const unsubscribe = subscribeToTracking(orderId, (packet) => {
      if (packet && packet.latitude && packet.longitude) {
        const nextLat = Number(packet.latitude);
        const nextLng = Number(packet.longitude);
        setLiveCoords({ lat: nextLat, lng: nextLng });
        if (packet.speed) setSpeedKmh(Math.round(Number(packet.speed)));
        setTrailPoints((prev) => [...prev, [nextLat, nextLng]]);
        setStreamActive(true);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [orderId]);

  // Haversine distance calculator
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const currentCourierLat = liveCoords.lat;
    const currentCourierLng = liveCoords.lng;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView([currentCourierLat, currentCourierLng], 15);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    const storeIcon = L.divIcon({
      className: 'custom-leaflet-icon',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="w-9 h-9 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg border-2 border-white ring-2 ring-amber-500/30">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
          </div>
          <span class="absolute -bottom-5 bg-slate-900 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap">Store</span>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    const courierIcon = L.divIcon({
      className: 'custom-leaflet-icon',
      html: `
        <div class="relative w-12 h-12 flex items-center justify-center">
          <div class="radar-ring"></div>
          <div class="w-10 h-10 rounded-2xl bg-orange-600 text-white flex items-center justify-center shadow-xl border-2 border-white ring-2 ring-orange-500/40 relative z-10 transition-transform duration-500">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>
          </div>
          <span class="absolute -bottom-5 bg-orange-700 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow whitespace-nowrap z-20">Live Courier</span>
        </div>
      `,
      iconSize: [48, 48],
      iconAnchor: [24, 24],
    });

    const customerIcon = L.divIcon({
      className: 'custom-leaflet-icon',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg border-2 border-white ring-2 ring-emerald-500/30">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
          </div>
          <span class="absolute -bottom-5 bg-slate-900 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap">Destination</span>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    // 1. Store Marker
    if (!markersRef.current.store) {
      markersRef.current.store = L.marker([storeLat, storeLng], { icon: storeIcon })
        .addTo(map)
        .bindPopup(`<b>${store?.name || 'Restaurant'}</b><br/>${store?.address || ''}`);
    } else {
      markersRef.current.store.setLatLng([storeLat, storeLng]);
    }

    // 2. Customer Destination Marker
    if (!markersRef.current.customer) {
      markersRef.current.customer = L.marker([destLat, destLng], { icon: customerIcon })
        .addTo(map)
        .bindPopup(`<b>Destination</b><br/>${customer?.address || ''}`);
    } else {
      markersRef.current.customer.setLatLng([destLat, destLng]);
    }

    // 3. Courier Marker
    if (!markersRef.current.courier) {
      markersRef.current.courier = L.marker([currentCourierLat, currentCourierLng], {
        icon: courierIcon,
      })
        .addTo(map)
        .bindPopup(`<b>${courierName || 'Courier Partner'}</b><br/>${courierPhone || 'Live GPS Broadcaster'}`);
    } else {
      markersRef.current.courier.setLatLng([currentCourierLat, currentCourierLng]);
    }

    // 4. Actual Travelled Breadcrumb Trail (from MySQL/Hibernate + Live WS)
    const travelledCoords = trailPoints.length > 0
      ? [...trailPoints, [currentCourierLat, currentCourierLng]]
      : [[storeLat, storeLng], [currentCourierLat, currentCourierLng]];

    if (!markersRef.current.trailPolyline) {
      markersRef.current.trailPolyline = L.polyline(travelledCoords, {
        color: '#10b981',
        weight: 5,
        opacity: 0.9,
      }).addTo(map);
    } else {
      markersRef.current.trailPolyline.setLatLngs(travelledCoords);
    }

    // 5. Remaining Planned Route (Courier -> Customer)
    const plannedCoordinates = [
      [currentCourierLat, currentCourierLng],
      [destLat, destLng],
    ];

    if (!markersRef.current.plannedPolyline) {
      markersRef.current.plannedPolyline = L.polyline(plannedCoordinates, {
        color: '#ea580c',
        weight: 4,
        opacity: 0.85,
        dashArray: '6, 8',
      }).addTo(map);
    } else {
      markersRef.current.plannedPolyline.setLatLngs(plannedCoordinates);
    }

    const dist = calculateDistance(currentCourierLat, currentCourierLng, destLat, destLng);
    setDistanceKm(dist);
    const speed = speedKmh > 5 ? speedKmh : 22;
    const eta = Math.max(2, Math.round((dist / speed) * 60));
    setEtaMins(eta);
  }, [storeLat, storeLng, destLat, destLng, liveCoords.lat, liveCoords.lng, trailPoints, speedKmh]);

  const recenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([liveCoords.lat, liveCoords.lng], 16, {
        animate: true,
      });
    }
  };

  return (
    <div className="relative w-full h-80 sm:h-96 rounded-3xl overflow-hidden border border-slate-200 shadow-md">
      {/* Map DOM Container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Top Floating Live GPS Status Card */}
      <div className="absolute top-4 left-4 right-4 sm:right-auto z-20 flex flex-col gap-2">
        <div className="bg-slate-900/90 backdrop-blur-md text-white p-3 sm:px-4 sm:py-3 rounded-2xl shadow-xl border border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping shrink-0" />
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider text-orange-400">
                  Live GPS Active
                </span>
                <span className="text-[10px] text-slate-400">
                  ({liveCoords.lat.toFixed(4)}, {liveCoords.lng.toFixed(4)})
                </span>
                <span className="text-[9px] bg-slate-700 text-slate-200 px-1.5 py-0.2 rounded font-bold inline-flex items-center gap-1">
                  <Gauge className="w-2.5 h-2.5 text-emerald-400" />
                  {speedKmh} km/h
                </span>
                {streamActive && (
                  <span className="text-[9px] bg-emerald-600/60 text-emerald-200 px-1.5 py-0.2 rounded font-bold">
                    WS LIVE
                  </span>
                )}
              </div>
              <div className="text-xs font-bold text-slate-200 mt-0.5">
                {status === 'DELIVERED'
                  ? 'Courier has arrived!'
                  : status === 'OUT_FOR_DELIVERY'
                  ? `Courier is on the way (~${distanceKm !== null ? (distanceKm < 1 ? `${Math.round(distanceKm * 1000)}m` : `${distanceKm.toFixed(1)} km`) : '1 km'} away)`
                  : 'Preparing for pickup at store'}
              </div>
            </div>
          </div>

          {status !== 'DELIVERED' && etaMins && (
            <div className="bg-orange-500/20 border border-orange-500/40 px-3 py-1.5 rounded-xl text-center shrink-0">
              <span className="text-[9px] uppercase font-bold text-orange-300 block">Estimated ETA</span>
              <span className="text-sm font-black text-orange-400">~{etaMins} mins</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Floating Controls */}
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2">
        <button
          onClick={recenter}
          className="bg-white/95 hover:bg-white text-slate-800 p-2.5 rounded-2xl shadow-lg border border-slate-200 transition flex items-center gap-1.5 text-xs font-bold cursor-pointer"
          title="Recenter Map on Courier"
        >
          <Compass className="w-4 h-4 text-orange-600 animate-spin" />
          <span>Recenter on Driver</span>
        </button>

        <div className="hidden sm:flex items-center gap-3 bg-white/95 px-3 py-2 rounded-2xl shadow-lg border border-slate-200 text-[10px] font-bold text-slate-700">
          <span className="flex items-center gap-1">
            <span className="w-3 h-1 bg-emerald-500 rounded-full inline-block" /> Travelled Trail
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-1 border-b-2 border-dashed border-orange-600 inline-block" /> Route Ahead
          </span>
        </div>
      </div>
    </div>
  );
}
