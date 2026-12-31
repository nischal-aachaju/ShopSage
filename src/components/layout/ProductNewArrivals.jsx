import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts } from "../../api/product";
import Button from "../UI/Button";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "../UI/ProductCardSkeleton";

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const data = await getProducts({ limit: 4 });
        const list = data?.filter((product) => product.stock > 0) || [];
        const newest = [...list]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 4);

        if (!cancelled) {
          setProducts(newest);
          setStatus("ready");
        }
      } catch (error) {
        console.error("Could not load new arrivals:", error);
        if (!cancelled) {
          setStatus("error");
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  function handleRetry() {
    setStatus("loading");
    setRetryCount((prev) => prev + 1);
  }

  return (
    <section className="mx-auto max-w-310 px-6 py-16">
      <h2 className="mb-12 text-center font-['Integral_CF','Archivo_Black',sans-serif] text-3xl font-bold uppercase text-black md:text-5xl">
        New Arrivals
      </h2>

      {status === "loading" && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center gap-4">
          <p className="text-center text-red-600">Could not load products.</p>
          <Button variant="secondary" onClick={handleRetry}>
            Retry
          </Button>
        </div>
      )}

      {status === "ready" && products.length === 0 && (
        <p className="text-center text-gray-500">No products yet.</p>
      )}

      {status === "ready" && products.length > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      <div className="mt-10 flex justify-center">
        <Button onClick={() => navigate("/products")}>View All</Button>
      </div>
    </section>
  );
}
