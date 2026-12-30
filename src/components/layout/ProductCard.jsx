import { Image } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { name, brand, price, stock, imageUrls } = product;
  const image = imageUrls?.[0]?.replace(/^http:/, "https:");
  const detailPath = `/products/${encodeURIComponent(product._id)}`;

  return (
    <div onClick={() => navigate(detailPath)} className="w-full max-w-75 cursor-pointer">
      <div className="aspect-square overflow-hidden relative bg-ternary">
        <p className="absolute right-2 top-2 rounded-xl border border-white/50 bg-white/30 px-2 py-1 text-sm text-gray-800 shadow-md backdrop-blur-md">
          {brand}
        </p>
        {image && (
          <img
            src={image}
            alt={name}
            loading="lazy"
            className="h-full w-full object-contain p-4"
          />
        )}
       {!image && (
          <div className="flex h-full w-full items-center justify-center">
            <Image className="h-12 w-12 text-gray-400" />
          </div>
        )}
      </div>

      <h3 className="line-clamp-2 text-sm font-semibold text-black sm:text-lg">
        {name}
      </h3>
      <p className="mt-1 text-sm font-normal text-black">Stock:{stock}</p>

      <p className="mt-1 text-xl font-medium text-black">
        Rs. {Number(price || 0).toLocaleString("en-IN")}
      </p>

      <p className="mt-1 text-sm text-gray-600">
        {Number(stock) > 0 ? "In stock" : "Out of stock"}
      </p>
    </div>
  );
}
