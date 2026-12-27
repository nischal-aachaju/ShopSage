import { useEffect, useState } from "react";
import { getProductsBrands } from "../../api/product";



function cleanBrands(list) {
    const unique = new Map();
    for (const item of list) {
        const name = String(item).trim();
        const key = name.toLowerCase();
        if (name && !unique.has(key)) unique.set(key, name);
    }
    return [...unique.values()];
}

export default function BrandMarquee() {
    const [brands, setBrands] = useState([]);
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        const controller = new AbortController();

        async function loadBrands() {
            try {
            
                const { data } = await getProductsBrands(controller.signal);
                setBrands(cleanBrands(data));
                setStatus("ready");
            } catch (err) {
                if (controller.signal.aborted) return;
                console.error("Could not load brands:", err);
                setStatus("error");
            }
        }

        loadBrands();
        return () => controller.abort();
    }, []);

    if (status !== "ready" || brands.length === 0) {
        return (
            <div className="min-h-24 bg-black py-8 text-center text-white">
                {status === "loading" && "Loading brands..."}
                {status === "error" && "Brands are unavailable right now."}
            </div>
        );
    }

    return (
        <div
            aria-label="Our brands"
            className="group overflow-hidden bg-black py-8 text-white motion-reduce:overflow-x-auto"
        >
            <style>{`@keyframes brand-scroll { to { transform: translateX(-50%); } }`}</style>

            <div
                className="flex w-max animate-[brand-scroll_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none"
                style={{ animationDuration: `${brands.length * 3}s` }}
            >
                {[0, 1].map((copy) => (
                    <ul
                        key={copy}
                        aria-hidden={copy === 1}
                        className={`flex min-w-screen justify-around ${copy === 1 ? "motion-reduce:hidden" : ""}`}
                    >
                        {brands.map((brand) => (
                            <li key={brand} className="whitespace-nowrap px-10 text-2xl font-bold md:text-3xl">
                                {brand}
                            </li>
                        ))}
                    </ul>
                ))}
            </div>
        </div>
    );
}