import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getProductCategory, getProducts } from "../api/product";
import Button from "../components/UI/Button";
import ProductCard from "../components/layout/ProductCard";
import ProductCardSkeleton from "../components/UI/ProductCardSkeleton";
import { ArrowUpDown, ChevronDown, Settings2, X } from "lucide-react";
import { PRODUCTS_ROUTE } from "../constants/routes";

const PAGE_SIZE = 10;
const emptyFilters = { categories: [], min: "", max: "" };
const SORT_MODES = {
  newest: { label: "Newest", sort: { createdAt: -1 }, opposite: "oldest" },
  oldest: { label: "Oldest", sort: { createdAt: 1 }, opposite: "newest" },
  "price-high": { label: "Price: High to Low", sort: { price: -1 }, opposite: "price-low" },
  "price-low": { label: "Price: Low to High", sort: { price: 1 }, opposite: "price-high" },
};

function normalizeFilters(filters) {
  return {
    categories: filters.categories,
    min: filters.min ? Number(filters.min) : undefined,
    max: filters.max ? Number(filters.max) : undefined,
  };
}

function buildProductsUrl(path, searchQuery, min = "", max = "") {
  const params = new URLSearchParams();
  if (searchQuery) params.set("search", searchQuery);
  if (min) params.set("min", min);
  if (max) params.set("max", max);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

function sortProductData(products, mode) {
  const sorted = [...products];

  if (mode === "price-high" || mode === "price-low") {
    const direction = mode === "price-high" ? -1 : 1;
    return sorted.sort((a, b) => direction * ((Number(a.price) || 0) - (Number(b.price) || 0)));
  }

  const direction = mode === "newest" ? -1 : 1;
  const getDate = (product) => {
    const value = product.createdAt ?? product.created_at ?? product.updatedAt ?? product.date;
    const date = new Date(value ?? 0).getTime();
    return Number.isNaN(date) ? 0 : date;
  };

  return sorted.sort((a, b) => direction * (getDate(a) - getDate(b)));
}

function ProductListing({ category, initialMin, initialMax, searchQuery }) {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [hasMore, setHasMore] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [categories, setCategories] = useState([]);
  const [categoryStatus, setCategoryStatus] = useState("loading");
  const initialFilters = {
    categories: category ? [category] : [],
    min: initialMin,
    max: initialMax,
  };
  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortMode, setSortMode] = useState("newest");
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getProductCategory()
      .then((response) => {
        const items = Array.isArray(response.data) ? response.data : [];
        if (active) {
          setCategories(items.map((item) => typeof item === "string" ? item : item?.name).filter(Boolean));
          setCategoryStatus("ready");
        }
      })
      .catch(() => {
        if (active) setCategoryStatus("error");
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadFirstPage() {
      setStatus("loading");
      setProducts([]);
      setHasMore(false);

      try {
        const filters = normalizeFilters(appliedFilters);
        const page = await getProducts({
          limit: PAGE_SIZE + 1,
          offset: 0,
          sort: SORT_MODES[sortMode].sort,
          category: filters.categories.length ? filters.categories : undefined,
          name: searchQuery || undefined,
          min: filters.min,
          max: filters.max,
        });
        if (!Array.isArray(page)) throw new Error("Unexpected products response");
        if (active) {
          const sortedPage = sortProductData(page, sortMode);
          setProducts(sortedPage.slice(0, PAGE_SIZE));
          setHasMore(page.length > PAGE_SIZE);
          setStatus("ready");
        }
      } catch {
        if (active) setStatus("error");
      }
    }

    loadFirstPage();
    return () => { active = false; };
  }, [attempt, appliedFilters, category, searchQuery, sortMode]);

  const loadMore = useCallback(async () => {
    if (status === "loadingMore" || !hasMore) return;
    setStatus("loadingMore");

    try {
      const filters = normalizeFilters(appliedFilters);
      const page = await getProducts({
        limit: PAGE_SIZE + 1,
        offset: products.length,
        sort: SORT_MODES[sortMode].sort,
        category: filters.categories.length ? filters.categories : undefined,
        name: searchQuery || undefined,
        min: filters.min,
        max: filters.max,
      });
      if (!Array.isArray(page)) throw new Error("Unexpected products response");
      const sortedPage = sortProductData(page, sortMode);
      setProducts((current) => sortProductData([...current, ...sortedPage.slice(0, PAGE_SIZE)], sortMode));
      setHasMore(page.length > PAGE_SIZE);
      setStatus("ready");
    } catch {
      setStatus("moreError");
    }
  }, [appliedFilters, hasMore, products.length, searchQuery, sortMode, status]);

  const toggleCategory = (name) => {
    setDraftFilters((current) => ({
      ...current,
      categories: [name],
    }));
  };

  const applyFilters = () => {
    const nextFilters = {
      ...draftFilters,
      min: draftFilters.min === "" ? "" : String(Math.max(0, Number(draftFilters.min) || 0)),
      max: draftFilters.max === "" ? "" : String(Math.max(0, Number(draftFilters.max) || 0)),
    };
    setAppliedFilters(nextFilters);
    setFilterOpen(false);

    const selectedCategory = nextFilters.categories[0];
    const path = selectedCategory
      ? `${PRODUCTS_ROUTE}/category/${encodeURIComponent(selectedCategory)}`
      : PRODUCTS_ROUTE;
    navigate(buildProductsUrl(path, searchQuery, nextFilters.min, nextFilters.max));
  };

  const resetFilters = () => {
    const reset = category ? { ...emptyFilters, categories: [category] } : emptyFilters;
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setFilterOpen(false);
    const path = category ? `${PRODUCTS_ROUTE}/category/${encodeURIComponent(category)}` : PRODUCTS_ROUTE;
    navigate(buildProductsUrl(path, searchQuery));
  };

  const clearAllFilters = () => {
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    navigate(buildProductsUrl(PRODUCTS_ROUTE, searchQuery));
  };

  const removeAppliedCategory = (name) => {
    const categories = appliedFilters.categories.filter((item) => item !== name);
    const next = { ...appliedFilters, categories };
    setAppliedFilters(next);
    setDraftFilters(next);

    const selectedCategory = categories[0];
    const path = selectedCategory
      ? `${PRODUCTS_ROUTE}/category/${encodeURIComponent(selectedCategory)}`
      : PRODUCTS_ROUTE;
    navigate(buildProductsUrl(path, searchQuery, next.min, next.max));
  };

  const removePriceFilter = () => {
    const next = { ...appliedFilters, min: "", max: "" };
    setAppliedFilters(next);
    setDraftFilters(next);
    const path = category
      ? `${PRODUCTS_ROUTE}/category/${encodeURIComponent(category)}`
      : PRODUCTS_ROUTE;
    navigate(buildProductsUrl(path, searchQuery));
  };

  const filterCount = Number(appliedFilters.categories.length > 0) + Number(Boolean(appliedFilters.min || appliedFilters.max));

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-4 mt-2 flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
        <h1 className="text-2xl font-bold md:text-3xl">{category ? `${category} Products` : searchQuery ? `Results for “${searchQuery}”` : "Products"}</h1>

        <div className="relative flex w-full gap-2 md:w-auto">
          <div className="flex-1 md:flex-none">
            <button
              type="button"
              aria-expanded={filterOpen}
              aria-controls="product-filter-popup"
              onClick={() => setFilterOpen((open) => !open)}
              className="flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm md:w-auto md:gap-3 md:px-4 md:text-base"
            >
              <Settings2 size={20} strokeWidth={1.5} />
              <span>Filters</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-black text-xs text-white">{filterCount}</span>
            </button>

            {filterOpen && (
              <div id="product-filter-popup" className="absolute right-0 top-full z-50 mt-3 w-[min(25rem,calc(100vw-2rem))] rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.18)]">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-bold tracking-tight">Filter products</h2>
                  <button type="button" aria-label="Close filters" onClick={() => setFilterOpen(false)} className="rounded-lg p-1.5 text-gray-700 transition hover:bg-gray-100 hover:text-black">
                    <X size={22} />
                  </button>
                </div>

                <fieldset>
                  <legend className="mb-2 text-base font-semibold">Category</legend>
                  {categoryStatus === "loading" && <p className="py-2 text-sm text-gray-500">Loading categories…</p>}
                  {categoryStatus === "error" && <p className="py-2 text-sm text-red-600">Could not load categories.</p>}
                  {categoryStatus === "ready" && (
                    <div className="max-h-44 space-y-0.5 overflow-y-auto overscroll-contain pr-2">
                      {categories.map((name) => (
                        <label key={name} className="flex min-h-8 cursor-pointer items-center gap-3 rounded-lg px-1 text-sm text-gray-700 transition hover:bg-gray-50">
                          <input
                            type="radio"
                            name="product-category-filter"
                            checked={draftFilters.categories.includes(name)}
                            onChange={() => toggleCategory(name)}
                            className="size-4 cursor-pointer accent-violet-600"
                          />
                          <span>{name}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </fieldset>

                <div className="my-4 border-t border-gray-200" />
                <fieldset>
                  <legend className="mb-2 text-base font-semibold">Price range</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="rounded-xl border border-gray-200 px-3 py-2 text-xs text-gray-600 transition focus-within:border-gray-400">
                      Min price
                      <input type="number" min="0" value={draftFilters.min} onChange={(event) => setDraftFilters((current) => ({ ...current, min: event.target.value }))} placeholder="Rs. 1,000" className="mt-1 w-full bg-transparent text-base text-gray-900 outline-none" />
                    </label>
                    <label className="rounded-xl border border-gray-200 px-3 py-2 text-xs text-gray-600 transition focus-within:border-gray-400">
                      Max price
                      <input type="number" min="0" value={draftFilters.max} onChange={(event) => setDraftFilters((current) => ({ ...current, max: event.target.value }))} placeholder="Rs. 50,000" className="mt-1 w-full bg-transparent text-base text-gray-900 outline-none" />
                    </label>
                  </div>
                </fieldset>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button type="button" onClick={resetFilters} className="h-11 rounded-xl border border-gray-200 bg-gray-50 text-sm font-medium transition hover:bg-gray-100">Reset</button>
                  <button type="button" onClick={applyFilters} className="h-11 rounded-xl bg-black text-sm font-medium text-white transition hover:bg-gray-800">Apply Filters</button>
                </div>
              </div>
            )}
          </div>

          <div className="relative flex flex-1 md:flex-none">
            <button
              type="button"
              onClick={() => setSortMode(SORT_MODES[sortMode].opposite)}
              className="flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 px-3 text-sm transition hover:bg-gray-100 md:flex-none md:gap-3 md:px-4 md:text-base"
              aria-label={`Current sort: ${SORT_MODES[sortMode].label}. Click to reverse sort direction.`}
            >
              <ArrowUpDown size={20} strokeWidth={1.5} />
              <span>Sort: {SORT_MODES[sortMode].label}</span>
            </button>
            <button
              type="button"
              aria-label="Choose sort order"
              aria-expanded={sortOpen}
              onClick={() => setSortOpen((open) => !open)}
              className="flex h-11 items-center rounded-r-xl border border-gray-200 bg-gray-50 px-2 transition hover:bg-gray-100"
            >
              <ChevronDown size={18} strokeWidth={1.5} />
            </button>
            {sortOpen && (
              <div className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl" role="menu" aria-label="Sort products">
                {Object.entries(SORT_MODES).map(([value, option]) => (
                  <button
                    key={value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={sortMode === value}
                    onClick={() => { setSortMode(value); setSortOpen(false); }}
                    className={`w-full rounded-lg px-3 py-2 text-left text-sm transition hover:bg-gray-100 ${sortMode === value ? "bg-gray-100 font-semibold text-black" : "text-gray-700"}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {(appliedFilters.categories.length > 0 || appliedFilters.min || appliedFilters.max) && (
        <div className="mb-5 flex flex-wrap items-center gap-2.5">
          {appliedFilters.categories.map((name) => (
            <button key={name} type="button" onClick={() => removeAppliedCategory(name)} className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 text-sm text-gray-800 shadow-sm transition hover:border-gray-300 hover:bg-gray-100">
              {name}<X size={15} className="text-gray-500" />
            </button>
          ))}
          {(appliedFilters.min || appliedFilters.max) && (
            <button type="button" onClick={removePriceFilter} className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 text-sm text-gray-800 shadow-sm transition hover:border-gray-300 hover:bg-gray-100">
              {appliedFilters.min ? `Rs. ${Number(appliedFilters.min).toLocaleString()}` : "Any"} – {appliedFilters.max ? `Rs. ${Number(appliedFilters.max).toLocaleString()}` : "Any"}<X size={15} className="text-gray-500" />
            </button>
          )}
          <button type="button" onClick={clearAllFilters} className="h-10 px-2 text-sm font-medium text-violet-600 transition hover:text-violet-800">Clear all</button>
        </div>
      )}

      {status === "loading" && <div className="grid grid-cols-2 gap-4 pt-6 lg:grid-cols-4" aria-label="Loading products">{Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>}
      {status === "error" && <div className="mt-8 flex flex-col items-center gap-4"><p className="text-gray-600">Could not load products. Please try again.</p><Button onClick={() => setAttempt((count) => count + 1)}>Retry</Button></div>}
      {status !== "loading" && status !== "error" && products.length === 0 && <p className="mt-8 text-center text-gray-600">No products found.</p>}

      {products.length > 0 && (
        <>
          <p className="mt-6 text-sm text-gray-600" aria-live="polite">Showing {products.length} products{hasMore ? "" : " — all products loaded"}</p>
          <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product._id} product={product} />)}
            {status === "loadingMore" && Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={`loading-${i}`} />)}
          </div>
          {hasMore && <div className="mt-10 flex flex-col items-center gap-3">{status === "moreError" && <p className="text-sm text-red-600" role="alert">Could not load more products.</p>}<Button onClick={loadMore} disabled={status === "loadingMore"}>{status === "loadingMore" ? "Loading…" : status === "moreError" ? "Try again" : "Load more ..."}</Button></div>}
        </>
      )}
    </section>
  );
}

export default function Products() {
  const { category } = useParams();
  const [searchParams] = useSearchParams();
  const initialMin = searchParams.get("min") ?? "";
  const initialMax = searchParams.get("max") ?? "";
  const searchQuery = searchParams.get("search")?.trim() ?? "";
  const key = `${category ?? "all-products"}:${initialMin}:${initialMax}:${searchQuery}`;
  return <ProductListing key={key} category={category} initialMin={initialMin} initialMax={initialMax} searchQuery={searchQuery} />;
}
