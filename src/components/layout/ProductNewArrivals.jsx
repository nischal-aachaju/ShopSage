import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts } from "../../api/product";
import Button from "../UI/Button";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "../UI/ProductCardSkeleton";


export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const navigate = useNavigate();

  useEffect(() => {

    async function loadProducts() {
      try {
        const { data } = await getProducts();
        const list = data?.filter((product) => product.stock > 0) || [];
        const newest = [...list]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 4);


        setProducts(newest);
        setStatus("ready");
      } catch (err) {
        console.error("Could not load new arrivals:", err);
        setStatus("error");
      }
    }
    loadProducts();


  }, []);

  return (
    <section className="mx-auto max-w-310 px-6 py-16">
      <h2 className="mb-12 text-center font-['Integral_CF','Archivo_Black',sans-serif] text-3xl font-bold uppercase text-black md:text-5xl">
        New Arrivals
      </h2>

      {/* {status === "loading" && <>{ProductCardSkeleton()}</>} */}
      {status === "loading" && <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => (
        ProductCardSkeleton({ key: i })
      ))}</div>}
      {status === "error" && <p className="text-center text-red-600">Could not load products.</p>}
      {status === "error" && products.length > 0 && (
        <Button variant="secondary" onClick={() => loadProducts()}>Retry</Button>
      )}
      {status === "ready" && products.length === 0 && (
        <p className="text-center text-gray-500">No products yet.</p>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <Button onClick={() => navigate("/products")}>View All</Button>
      </div>
    </section>
  );
}

