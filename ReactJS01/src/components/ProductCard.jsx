import { Link } from 'react-router-dom';
import { formatCurrency, getProductImage } from '../data/products';

const ProductCard = ({ product }) => {
  const image = getProductImage(product);

  return (
    <article className="group overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-900/80 shadow-xl shadow-slate-950/30 transition duration-300 hover:-translate-y-1 hover:border-amber-400/40">
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/10 to-transparent" />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            {product.isNew && (
              <span className="rounded-full bg-cyan-400 px-3 py-1 text-xs font-semibold text-slate-950">
                New
              </span>
            )}
            {product.isBestSeller && (
              <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-slate-950">
                Best seller
              </span>
            )}
          </div>
        </div>

        <div className="space-y-3 p-5">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{product.category}</p>
            <h3 className="mt-2 line-clamp-2 text-lg font-semibold text-white">{product.name}</h3>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-lg font-bold text-amber-300">{formatCurrency(product.price)}</p>
              <p className="text-xs text-slate-400">Đã bán {product.sold}</p>
            </div>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
              Còn {product.stock}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
};

export default ProductCard;