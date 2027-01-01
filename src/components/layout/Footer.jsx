
import { Link } from "react-router-dom"
import {
    HOME_ROUTE,
    LOGIN_ROUTE,
    PRODUCTS_ROUTE,
} from "../../constants/routes"

export default function Footer() {
    const isSignedIn = Boolean(localStorage.getItem("token"))

    return (
        <footer className="border-t border-gray-200 bg-white">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">

                {/* Logo */}
                <Link to={HOME_ROUTE}>
                    <img
                        src="/images/shop-sage-logo.png"
                        alt="ShopSage"
                        className="h-9 w-auto object-contain"
                    />
                </Link>

                {/* Navigation */}
                <nav
                    aria-label="Footer navigation"
                    className="flex items-center gap-6 text-sm text-gray-500"
                >
                    <Link
                        to={HOME_ROUTE}
                        className="transition hover:text-black"
                    >
                        Home
                    </Link>

                    <Link
                        to={PRODUCTS_ROUTE}
                        className="transition hover:text-black"
                    >
                        Products
                    </Link>

                    {!isSignedIn && (
                        <Link
                            to={LOGIN_ROUTE}
                            className="transition hover:text-black"
                        >
                            Sign in
                        </Link>
                    )}
                </nav>

                {/* Copyright */}
                <p className="text-xs text-gray-400">
                    &copy; {new Date().getFullYear()} ShopSage. 
                </p>

            </div>
        </footer>
    )
}
