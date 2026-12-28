import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProducts } from "../api/product";
import Button from "../components/UI/Button";
import ProductCard from "../components/layout/ProductCard";
import ProductCardSkeleton from "../components/UI/ProductCardSkeleton";


const PAGE_SIZE = 100;

export default function Products() {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  
  useEffect(() => {
    async function loadProducts() {
      setStatus("loading");

      try {
        const all = [];
        let page;

        do {
          page = await getProducts({ limit: PAGE_SIZE, offset: all.length, category });
          if (!Array.isArray(page)) {
            throw new Error("The products API returned an unexpected response.");
          }
          all.push(...page);
        } while (page.length === PAGE_SIZE);

        setProducts(all);
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    }

    loadProducts();
  }, [attempt, category]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">{category ? `${category} Products` : "Products"}</h1>


      {status === "loading" && <div className="pt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">{
        Array.from({ length: 4 }, (_, i) => (
          ProductCardSkeleton({ key: i })
        ))}</div>}


      {status === "error" && (
        <div className="mt-8 flex flex-col items-center gap-4">
          <p className="text-gray-600">Could not load products. Please try again.</p>
          <Button onClick={() => setAttempt((count) => count + 1)}>Retry</Button>
        </div>
      )}

      {status === "ready" && products.length === 0 && (
        <p className="mt-8 text-center text-gray-600">No products found.</p>
      )}

      {status === "ready" && products.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
