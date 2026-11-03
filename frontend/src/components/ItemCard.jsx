import React from 'react';
import { useCart } from '../context/CartContext';
import { Plus, Minus, ShoppingBag, AlertCircle } from 'lucide-react';

export default function ItemCard({ item, store }) {
  const { cartItems, addToCart, updateQuantity } = useCart();
  const inCart = cartItems.find((i) => i.id === item.id);

  const isOutOfStock = item.stockQuantity !== null && item.stockQuantity <= 0;
  const isAvailable = Boolean(item.isAvailable) && !isOutOfStock;
  const isLowStock = item.stockQuantity !== null && item.stockQuantity > 0 && item.stockQuantity <= 5;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs hover:shadow-md transition-shadow flex gap-4">
      {/* Details column */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className={`w-3 h-3 rounded-full shrink-0 border ${
                item.isVeg
                  ? 'bg-emerald-500 border-emerald-600'
                  : 'bg-red-500 border-red-600'
              }`}
              title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            />
            {item.category && (
              <span className="text-[10px] font-semibold tracking-wider uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                {item.category}
              </span>
            )}
          </div>

          <h4 className="font-bold text-slate-900 text-sm">{item.name}</h4>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-extrabold text-slate-900">
              ₹{item.price.toFixed(2)}
            </span>
            {isLowStock && (
              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                <AlertCircle className="w-3 h-3" /> Only {item.stockQuantity} left!
              </span>
            )}
          </div>

          {/* Action button */}
          {!isAvailable ? (
            <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-xl">
              Sold Out
            </span>
          ) : inCart ? (
            <div className="flex items-center gap-2 bg-orange-600 text-white rounded-xl p-1 shadow-sm">
              <button
                onClick={() => updateQuantity(item.id, inCart.quantity - 1)}
                className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-orange-700 transition"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-bold min-w-4 text-center">
                {inCart.quantity}
              </span>
              <button
                onClick={() => updateQuantity(item.id, inCart.quantity + 1)}
                className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-orange-700 transition"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => addToCart(item, store)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-600 text-orange-700 hover:text-white font-bold text-xs transition shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>

      {/* Image thumbnail */}
      {item.imageUrl && (
        <div className="relative w-28 h-28 shrink-0 rounded-xl overflow-hidden bg-slate-100 border border-slate-100">
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
