import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, MapPin, Sparkles } from 'lucide-react';

export default function StoreCard({ store }) {
  const typeConfig = {
    RESTAURANT: {
      label: 'Restaurant',
      bg: 'bg-orange-50 text-orange-700 border-orange-200',
    },
    TIFFIN: {
      label: 'Tiffin Center',
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    GROCERY: {
      label: 'Grocery Store',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
  };

  const badge = typeConfig[store.storeType] || typeConfig.RESTAURANT;

  return (
    <Link
      to={`/store/${store.id}`}
      className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1"
    >
      {/* Image container */}
      <div className="relative h-44 overflow-hidden bg-slate-100">
        <img
          src={store.imageUrl || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80'}
          alt={store.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Category Pill */}
        <div className="absolute top-3 left-3">
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border backdrop-blur-md shadow-xs ${badge.bg}`}>
            {badge.label}
          </span>
        </div>

        {/* Rating & Delivery Time Badge */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
          <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-bold">{store.rating ? store.rating.toFixed(1) : '4.5'}</span>
          </div>

          <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-slate-300" />
            <span>{store.deliveryTimeMinutes || 25} mins</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-1">
            {store.name}
          </h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {store.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1 truncate max-w-[200px]">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{store.address}</span>
          </div>

          <span className="text-orange-600 font-semibold text-xs group-hover:translate-x-0.5 transition-transform">
            View Menu &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
