import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProducts } from "../api/product";
import Button from "../components/UI/Button";
import ProductCard from "../components/layout/ProductCard";
import ProductCardSkeleton from "../components/UI/ProductCardSkeleton";

const PAGE_SIZE = 10;

export default function Products() {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [hasMore, setHasMore] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadFirstPage() {
      setStatus("loading");
      setProducts([]);
      setHasMore(false);

      try {
        
        const page = await getProducts({ limit: PAGE_SIZE + 1, offset: 0, category });
        if (!Array.isArray(page)) {
          throw new Error("The products API returned an unexpected response.");
        }
        if (active) {
          setProducts(page.slice(0, PAGE_SIZE));
          setHasMore(page.length > PAGE_SIZE);
          setStatus("ready");
          // setStatus("error")
        }
      } catch {
        if (active) setStatus("error");
      }
    }

    loadFirstPage();
    return () => {
      active = false;
    };
  }, [attempt, category]);

  const loadMore = useCallback(async () => {
    if (status === "loadingMore" || !hasMore) return;
    setStatus("loadingMore");

    try {
      const page = await getProducts({
        limit: PAGE_SIZE + 1,
        offset: products.length,
        category,
      });
      if (!Array.isArray(page)) {
        throw new Error("The products API returned an unexpected response.");
      }
      setProducts((current) => [...current, ...page.slice(0, PAGE_SIZE)]);
      setHasMore(page.length > PAGE_SIZE);
      setStatus("ready");
    } catch {
      setStatus("moreError");
    }
  }, [category, hasMore, products.length, status]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">{category ? `${category} Products` : "Products"}</h1>

      {status === "loading" && (
        <div className="grid grid-cols-2 gap-4 pt-6 lg:grid-cols-4" aria-label="Loading products">
          {Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      )}

      {status === "error" && (
        <div className="mt-8 flex flex-col items-center gap-4">
          <p className="text-gray-600">Could not load products. Please try again.</p>
          <Button onClick={() => setAttempt((count) => count + 1)}>Retry</Button>
        </div>
      )}

      {status !== "loading" && status !== "error" && products.length === 0 && (
        <p className="mt-8 text-center text-gray-600">No products found.</p>
      )}

      {products.length > 0 && (
        <>
          <p className="mt-6 text-sm text-gray-600" aria-live="polite">
            Showing {products.length} products{hasMore ? "" : " — all products loaded"}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
            {status === "loadingMore" &&
              Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={`loading-${i}`} />)}
          </div>

          {hasMore && (
            <div className="mt-10 flex flex-col items-center gap-3">
              {status === "moreError" && (
                <p className="text-sm text-red-600" role="alert">Could not load more products.</p>
              )}
              <Button onClick={loadMore} disabled={status === "loadingMore"}>
                {status === "loadingMore" ? "Loading…" : status === "moreError" ? "Try again" : "Load more ..."}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
