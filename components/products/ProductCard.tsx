import Link from "next/link";
import Image from "next/image";
import type { Product, ProductWithStats } from "@/types/database";
import { getPricingLabel, getPricingColor } from "@/lib/utils";
import { PRODUCT_CATEGORIES, getCategoryColor } from "@/lib/categories";

interface ProductCardProps {
  product: Product | ProductWithStats;
  compact?: boolean;
  /** Where the card is shown, for click analytics (e.g. "home_popular") */
  trackSource?: string;
  /** 1-based position in its list, for click analytics */
  position?: number;
}

function isNew(createdAt: string): boolean {
  const created = new Date(createdAt).getTime();
  if (isNaN(created)) return false;
  return Date.now() - created < 7 * 24 * 60 * 60 * 1000;
}

function hasViewCount(product: Product | ProductWithStats): product is ProductWithStats {
  return "view_count" in product && typeof product.view_count === "number";
}

function getCategoryName(categoryId: string): string | undefined {
  return PRODUCT_CATEGORIES.find((c) => c.id === categoryId)?.name;
}

export function ProductCard({ product, compact = false, trackSource = "unknown", position }: ProductCardProps) {
  const productNew = isNew(product.created_at);
  const viewCount = hasViewCount(product) ? product.view_count : 0;
  const categoryName = getCategoryName(product.category);
  const screenshot = product.screenshots?.[0];
  const trackProps = {
    "data-track": "product_click",
    "data-track-slug": product.slug,
    "data-track-source": trackSource,
    ...(position !== undefined ? { "data-track-position": String(position) } : {}),
  };

  if (compact) {
    return (
      <Link
        href={`/products/${product.slug}`}
        {...trackProps}
        className="group card-interactive block p-4 rounded-xl border border-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
      >
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
            {product.logo_url ? (
              <Image
                src={product.logo_url}
                alt=""
                fill
                className="object-contain p-0.5"
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-400">
                {product.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-medium text-gray-900 group-hover:text-primary-600 truncate transition-colors text-sm">
              {product.name}
            </h3>
            <p className="text-xs text-gray-500 truncate">
              {product.tagline}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/products/${product.slug}`}
      {...trackProps}
      className="block group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
    >
      <div className="card card-interactive h-full overflow-hidden flex flex-col">
        {/* Cover zone */}
        <div className="relative h-40 flex-shrink-0 overflow-hidden">
          {screenshot ? (
            <Image
              src={screenshot}
              alt=""
              fill
              sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className={`w-full h-full ${getCategoryColor(product.category).gradient} flex items-center justify-center`}>
              {product.logo_url ? (
                <div className="relative w-20 h-20 bg-white rounded-2xl shadow-lg overflow-hidden p-2">
                  <Image
                    src={product.logo_url}
                    alt=""
                    fill
                    className="object-contain p-1"
                    unoptimized
                  />
                </div>
              ) : (
                <span className={`text-5xl font-bold opacity-20 ${getCategoryColor(product.category).text}`}>
                  {product.name.charAt(0)}
                </span>
              )}
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-1.5">
            {productNew && (
              <span className="bg-green-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full shadow-md ring-1 ring-white/40">
                新着
              </span>
            )}
            {viewCount >= 10 && (
              <span className="bg-amber-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full shadow-md ring-1 ring-white/40">
                人気
              </span>
            )}
          </div>

          {/* Logo overlay when screenshot is shown */}
          {screenshot && product.logo_url && (
            <div className="absolute bottom-3 left-3">
              <div className="relative w-10 h-10 bg-white rounded-lg shadow-md overflow-hidden">
                <Image
                  src={product.logo_url}
                  alt=""
                  fill
                  className="object-contain p-0.5"
                  unoptimized
                />
              </div>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-4 flex-1 flex flex-col">
          {categoryName && (
            <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
              {categoryName}
            </span>
          )}
          <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors mt-2">
            {product.name}
          </h3>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2 leading-relaxed">
            {product.tagline}
          </p>
          <div className="h-3" aria-hidden="true" />
          {product.price_info && (
            <p className="text-sm font-medium text-gray-800 -mt-1 mb-3 truncate">{product.price_info}</p>
          )}
          <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPricingColor(product.pricing_type)}`}
              >
                {getPricingLabel(product.pricing_type)}
              </span>
              {viewCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  {viewCount}
                </span>
              )}
            </div>
            <svg
              className="w-4 h-4 text-gray-300 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}
