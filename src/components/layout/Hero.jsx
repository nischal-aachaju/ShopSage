import BrandMarquee from "./BrandMarquee";
import heroImage from "../../assets/heroImage.svg";
import HeroStar from "../../assets/HeroStar.svg";
import { Link } from "react-router-dom";
const STATS = [
  { value: "5+", label: "International Brands" },
  { value: "200+", label: "High-Quality Products" },
  { value: "1,000+", label: "Happy Customers" },
];

export default function Hero() {
  return (
    
      <section className="overflow-hidden bg-secondary">
        <div className="mx-auto grid max-w-310 grid-cols-1 items-center gap-6 px-6 md:grid-cols-2">
          <div className="pt-10 md:py-16">
            <h1 className="mb-6 font-['Integral_CF','Archivo_Black',sans-serif] text-4xl font-bold uppercase leading-none text-black md:text-5xl lg:text-6xl">
              Find clothes that matches your style
            </h1>
            <p className="mb-8 max-w-135 leading-normal text-gray-500">
              Browse through our diverse range of meticulously crafted garments,
              designed to bring out your individuality and cater to your sense
              of style.
            </p>
            <Link
              to="/products"
              className="inline-block w-full rounded-full bg-black px-16 py-4 text-center text-white transition hover:bg-neutral-800 sm:w-auto"
            >
              Shop Now
            </Link>

            <ul className="mt-6 grid grid-cols-3 gap-x-2 md:mt-12">
              {STATS.map((stat) => (
                <li key={stat.label} className="min-w-0 border-r border-gray-300 px-2 first:pl-0 last:border-r-0 md:px-4">
                  <strong className="block text-xl text-black md:text-4xl">
                    {stat.value}
                  </strong>
                  <span className="block text-xs leading-snug text-gray-500 md:text-sm">{stat.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative self-end">
            <img
                src={heroImage}
              alt="Two models in black denim jackets"
              className="block h-auto w-full"
            />
            <img src={HeroStar} alt="" className="absolute right-0 top-[12%] w-14 md:w-22.5" />
            <img src={HeroStar} alt="" className="absolute left-0 top-[45%] w-8 md:w-12" />
          </div>
        </div>
        <BrandMarquee />
      </section>

   
  );
}
