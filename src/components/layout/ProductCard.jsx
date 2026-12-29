import { Link } from "react-router-dom"

export default function ProductCard({ product }) {
    const { name, brand, price, stock, imageUrls } = product
    const image = imageUrls?.[0]?.replace(/^http:/, "https:")
    const detailPath = `/products/${encodeURIComponent(product._id)}`

    return (
        <Link to={detailPath} className="block w-full max-w-75">
            <div className="relative aspect-square overflow-hidden bg-ternary">
                {brand && (
                    <p className="absolute right-2 top-2 rounded-xl border border-white/50 bg-white/30 px-2 py-1 text-sm text-gray-800 shadow-md backdrop-blur-md">
                        {brand}
                    </p>
                )}

                {image ? (
                    <img
                        src={image}
                        alt={name || "Product"}
                        loading="lazy"
                        className="h-full w-full object-contain p-4"
                    />
                ) : (
                    <div className="grid h-full place-items-center text-sm text-gray-500">
                        No image available
                    </div>
                )}
            </div>


            <h3 className="line-clamp-2 text-sm font-semibold text-black sm:text-lg">
                {name}
            </h3>
            <p className="mt-1 text-sm  font-normal text-black">
                Stock:{stock}
            </p>

            <p className="mt-1 text-xl font-medium text-black">
                Rs. {Number(price || 0).toLocaleString("en-IN")}
            </p>

            <p className="mt-1 text-sm text-gray-600">
                {Number(stock) > 0 ? "In stock" : "Out of stock"}
            </p>
        </Link>
    )
}