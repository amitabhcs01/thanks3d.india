import { Tag, Clock, CheckCircle2, XCircle } from 'lucide-react';
import siteConfig from '../config/siteConfig';

const ProductCard = ({ product, onSelect }) => {
  const isOutOfStock = product.stock === 0 && !product.isPreOrder;
  const discount =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <div
      onClick={() => onSelect(product)}
      className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-pink-200 transition-all duration-200 cursor-pointer flex flex-col"
    >
      {/* Image Container */}
      <div className="relative aspect-square bg-gray-100 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {product.isPreOrder && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-white shadow">
              <Clock className="w-3 h-3" />
              Pre-Order
            </span>
          )}
          {product.isTrending && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-primary text-white shadow">
              Trending
            </span>
          )}
        </div>

        {discount > 0 && (
          <span className="absolute top-2.5 right-2.5 px-2 py-1 rounded-lg text-[11px] font-extrabold bg-emerald-600 text-white shadow">
            {discount}% OFF
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
            {product.category}
          </p>
          <h3 className="text-sm sm:text-base font-bold text-gray-900 line-clamp-2 group-hover:text-brand-primary transition-colors">
            {product.name}
          </h3>
        </div>

        <div className="mt-3 pt-2.5 border-t border-gray-100">
          {/* Price Row */}
          <div className="flex items-baseline gap-2">
            <span className="text-lg sm:text-xl font-extrabold text-gray-900">
              {siteConfig.currencySymbol}
              {product.price}
            </span>
            {product.mrp && product.mrp > product.price && (
              <span className="text-xs text-gray-400 line-through">
                {siteConfig.currencySymbol}
                {product.mrp}
              </span>
            )}
          </div>

          {/* Stock Pill */}
          <div className="mt-2 flex items-center justify-between">
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
                <XCircle className="w-3.5 h-3.5" />
                Out of Stock
              </span>
            ) : product.isPreOrder ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                <Clock className="w-3.5 h-3.5" />
                Available for Pre-Order
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                In Stock ({product.stock})
              </span>
            )}

            <span className="text-xs font-bold text-brand-primary group-hover:underline flex items-center gap-0.5">
              <Tag className="w-3 h-3" />
              Order
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
