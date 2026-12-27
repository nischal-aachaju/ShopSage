import { Link } from "react-router-dom"
import { HOME_ROUTE, LOGIN_ROUTE, PRODUCTS_ROUTE } from "../../constants/routes"

export default function Footer() {
    return (
        <footer className="border-t border-gray-200 bg-white">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                <Link to={HOME_ROUTE} className="font-semibold text-black">
                    <img
                        src="/images/shop-sage-logo.png"
                        alt="ShopSage"
                        className="h-10 w-auto object-contain"
                    />        </Link>

                <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
                    <Link className="hover:text-black" to={PRODUCTS_ROUTE}>Products</Link>
                    <Link className="hover:text-black" to={LOGIN_ROUTE}>Sign in</Link>
                </nav>

                <p>&copy; {new Date().getFullYear()} ShopSage</p>
            </div>
        </footer>
    )
}