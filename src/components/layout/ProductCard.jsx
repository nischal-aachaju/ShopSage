export default function ProductCard({ product }) {
    const { name, brand, price, stock, imageUrls } = product;

    // Cloudinary links come as http, which browsers can block on an https site
    const image = imageUrls?.[0]?.replace(/^http:/, "https:");

    return (
        <div className="w-full max-w-[300px]">
            <div className="aspect-square overflow-hidden rounded-[20px] bg-[#f0eeed]">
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