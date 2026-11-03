import React, { useState, useEffect } from 'react';
import { Bike, MapPin, Store, Clock, X, Check, DollarSign, Navigation } from 'lucide-react';

export default function IncomingRequestModal({ request, onAccept, onReject }) {
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (!request) return;

    // Optional subtle alert ping sound using Web Audio API
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12); // A5
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }
    } catch (e) {
      // AudioContext policy safe fallback
    }

    const duration = request.countdownSeconds || 30;
    setTimeLeft(duration);

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onReject(request.orderId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [request]);

  if (!request) return null;

  const totalTime = request.countdownSeconds || 30;
  const progressPercent = Math.max(0, Math.min(100, (timeLeft / totalTime) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border-2 border-emerald-500 overflow-hidden transform animate-in zoom-in-95 duration-200">
        {/* Animated Countdown Progress Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white relative">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping" />
              Incoming Dispatch Ping
            </span>
            <div className="flex items-center gap-1 text-sm font-mono font-black bg-black/20 px-2.5 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>{timeLeft}s</span>
            </div>
          </div>

          <h2 className="text-xl font-black">New Delivery Offer!</h2>
          <p className="text-xs text-emerald-100 mt-0.5">
            Auto-reassigns to the next nearby courier if not accepted in {timeLeft} seconds.
          </p>

          {/* Progress Bar */}
          <div className="w-full bg-black/20 h-2 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-amber-400 h-full transition-all duration-1000 ease-linear rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Order Details Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                #{request.orderNumber || request.orderId}
              </span>
              <span className="ml-2 text-xs text-slate-500 font-medium">
                {request.pickupDistanceKm ? `${request.pickupDistanceKm} km away` : 'Nearby'}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Earnings</span>
              <span className="text-lg font-black text-emerald-600">
                +₹{Number(request.deliveryFee || 30).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Pickup & Drop Details */}
          <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
            {/* Pickup */}
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                <Store className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Pickup Location</span>
                <strong className="text-slate-900 text-sm block truncate">{request.storeName || 'Partner Store'}</strong>
                <p className="text-slate-500 line-clamp-1">{request.storeAddress || 'Store Pickup Counter'}</p>
              </div>
            </div>

            <div className="border-l-2 border-dashed border-slate-200 ml-3.5 h-3" />

            {/* Dropoff */}
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Customer Drop-off</span>
                <p className="text-slate-800 font-semibold line-clamp-2">{request.customerAddress || 'Customer Residence'}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => onReject(request.orderId)}
              className="py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-100 active:scale-98 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4 text-slate-500" />
              <span>Decline / Pass</span>
            </button>

            <button
              onClick={() => onAccept(request.orderId)}
              className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-black text-xs shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Accept Offer (+₹{Number(request.deliveryFee || 30).toFixed(0)})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
