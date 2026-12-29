import { Navigate } from "react-router-dom";

export default function ProductCard({ product }) {
    const { name, brand, price, stock, imageUrls } = product;
    const image = imageUrls?.[0]?.replace(/^http:/, "https:");

    return (
        <div onClick={() => Navigate(`/products/${product._id}`)} className="w-full max-w-75 cursor-pointer">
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
            </div>


            <h3 className="line-clamp-2 text-sm sm:text-lg font-semibold text-black">{name}</h3>
 <p className="mt-1 text-sm  font-normal text-black">
                Stock:{stock}
            </p>


            <p className="mt-1 text-xl sm:text-xl font-medium text-black">
                Rs. {price.toLocaleString("en-IN")}
            </p>
        </div>
    );
}