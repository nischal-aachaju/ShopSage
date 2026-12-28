import { Navigate } from "react-router-dom";

export default function ProductCard({ product }) {
    const { name, brand, price, stock, imageUrls } = product;
    const image = imageUrls?.[0]?.replace(/^http:/, "https:");

    return (
        <div onClick={() => Navigate(`/products/${product._id}`)} className="w-full max-w-75 cursor-pointer">
            <div className="aspect-square overflow-hidden rounded-[20px] bg-ternary">
                {image && (
                    <img
                        src={image}
                        alt={name}
                        loading="lazy"
                        className="h-full w-full object-contain p-4"
                    />
                )}
            </div>

            <p className="mt-4 text-sm text-gray-500">{brand}</p>
            <h3 className="line-clamp-2 text-xl font-bold text-black">{name}</h3>

            <p className={`mt-1 text-sm ${stock > 0 ? "text-green-600" : "text-red-600"}`}>
                {stock > 0 ? `${stock} in stock` : "Out of stock"}
            </p>

            <p className="mt-1 text-2xl font-bold text-black">
                Rs. {price.toLocaleString("en-IN")}
            </p>
        </div>
    );
}