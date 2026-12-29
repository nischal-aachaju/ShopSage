import { useEffect, useRef, useState } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { Menu, Search, ShoppingCart, UserRound, X } from "lucide-react"
import { getCartItemCount } from "../../utils/cart"
import {
    CART_ROUTE,
    DASHBOARD_ROUTE,
    HOME_ROUTE,
    LOGIN_ROUTE,
    PRODUCTS_ROUTE,
    REGISTER_ROUTE,
} from "../../constants/routes"

const navLinkClass = ({ isActive }) =>
    `rounded px-2 py-2 text-sm hover:text-gray-600 focus-visible:outline-2 focus-visible:outline-offset-2 ${isActive ? "font-semibold text-black" : "text-gray-700"
    }`

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const [search, setSearch] = useState("")
    const profileRef = useRef(null)
    const profileButtonRef = useRef(null)
    const navigate = useNavigate()
    const isSignedIn = Boolean(localStorage.getItem("token"))

    const [cartCount, setCartCount] = useState(() => getCartItemCount())

    useEffect(() => {
        const refreshCartCount = () => setCartCount(getCartItemCount())

        window.addEventListener("shopsage:cart-change", refreshCartCount)
        window.addEventListener("storage", refreshCartCount)

        return () => {
            window.removeEventListener("shopsage:cart-change", refreshCartCount)
            window.removeEventListener("storage", refreshCartCount)
        }
    }, [])

    useEffect(() => {
        function handleOutsideClick(event) {
            if (!profileRef.current?.contains(event.target)) {
                setProfileOpen(false)
            }
        }

        function handleEscape(event) {
            if (event.key === "Escape") {
                if (profileOpen) profileButtonRef.current?.focus()
                setProfileOpen(false)
                setMobileOpen(false)
            }
        }

        document.addEventListener("mousedown", handleOutsideClick)
        document.addEventListener("keydown", handleEscape)

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick)
            document.removeEventListener("keydown", handleEscape)
        }
    }, [profileOpen])

    useEffect(() => {
        if (profileOpen) {
            profileRef.current?.querySelector('[role="menuitem"]')?.focus()
        }
    }, [profileOpen])

    function submitSearch(event) {
        event.preventDefault()
        const query = search.trim()
        navigate(query ? `${PRODUCTS_ROUTE}?search=${encodeURIComponent(query)}` : PRODUCTS_ROUTE)
        setMobileOpen(false)
    }

    function signOut() {
        localStorage.removeItem("token")
        setProfileOpen(false)
        navigate(LOGIN_ROUTE)
    }

    function handleProfileMenuKeyDown(event) {
        const menuItems = Array.from(
            profileRef.current?.querySelectorAll('[role="menuitem"]') ?? []
        )
        const currentIndex = menuItems.indexOf(document.activeElement)

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault()
            const direction = event.key === "ArrowDown" ? 1 : -1
            const nextIndex = (currentIndex + direction + menuItems.length) % menuItems.length
            menuItems[nextIndex]?.focus()
            return
        }

        if (event.key === "Home" || event.key === "End") {
            event.preventDefault()
            menuItems[event.key === "Home" ? 0 : menuItems.length - 1]?.focus()
            return
        }

        if (event.key === "Tab") {
            event.preventDefault()
            const focusableElements = Array.from(
                document.querySelectorAll(
                    'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
            ).filter((element) => element.getClientRects().length > 0)
            const previousElements = focusableElements.filter((element) =>
                profileRef.current.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_PRECEDING
            )
            const nextElements = focusableElements.filter((element) =>
                profileRef.current.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING
            )

            setProfileOpen(false)
            if (event.shiftKey) {
                previousElements.at(-1)?.focus()
            } else {
                nextElements[0]?.focus()
            }
        }
    }

    return (
        <header className="sticky top-0 z-50 border-b border-gray-200 bg-white ">
            <a
                href="#main-content"
                className="sr-only z-50 rounded bg-white p-2 focus:not-sr-only focus:absolute focus:left-2 focus:top-2"
            >
                Skip to content
            </a>

            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 md:py-4 lg:px-8">                <Link
                to={HOME_ROUTE}
                className="flex shrink-0 items-center justify-self-start"
                aria-label="ShopSage home"
                onClick={() => setMobileOpen(false)}
            >
                <img
                    src="/images/shop-sage-logo.png"
                    alt="ShopSage"
                    className="h-10 w-auto object-contain"
                />
            </Link>


                <nav aria-label="Main navigation" className="hidden items-center gap-3 md:flex">
                    <NavLink to={HOME_ROUTE} className={navLinkClass}>Home</NavLink>
                    <NavLink to={PRODUCTS_ROUTE} className={navLinkClass}>Products</NavLink>
                </nav>
                <div className="flex min-w-0 items-center justify-end gap-1">
                    <form
                        onSubmit={submitSearch}
                        role="search"
                        className="mr-2 hidden w-72 md:flex lg:w-96"
                    >
                        <label htmlFor="desktop-search" className="sr-only">Search products</label>
                        <div className="flex w-full items-center rounded-full bg-gray-100 px-4">
                            <Search size={18} aria-hidden="true" />
                            <input
                                id="desktop-search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search products"
                                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none"
                            />
                            <button type="submit" className="sr-only">Search</button>
                        </div>
                    </form>

                    <Link
                        to={CART_ROUTE}
                        className="relative rounded-full p-2 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2"
                        aria-label="Shopping cart, 0 items"
                    >
                        <ShoppingCart size={21} aria-hidden="true" />
                        <span aria-label={`Shopping cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`} className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-black text-[10px] text-white">
                            {cartCount > 99 ? "99+" : cartCount}
                        </span>
                    </Link>

                    <div className="relative" ref={profileRef}>
                        <button
                            ref={profileButtonRef}
                            type="button"
                            aria-label="Profile menu"
                            aria-expanded={profileOpen}
                            aria-haspopup="menu"
                            onClick={() => setProfileOpen((open) => !open)}
                            className="rounded-full p-2 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            <UserRound size={21} aria-hidden="true" />
                        </button>

                        {profileOpen && (
                            <div
                                role="menu"
                                aria-label="Profile"
                                onKeyDown={handleProfileMenuKeyDown}
                                className="absolute right-0 z-20 mt-2 w-44 rounded-lg border border-gray-200 bg-white p-2 shadow-lg"
                            >
                                {isSignedIn ? (
                                    <>
                                        <Link
                                            role="menuitem"
                                            to={DASHBOARD_ROUTE}
                                            onClick={() => setProfileOpen(false)}
                                            className="block rounded px-3 py-2 text-sm hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-2 focus-visible:outline-black"
                                        >
                                            Dashboard
                                        </Link>
                                        <button
                                            role="menuitem"
                                            type="button"
                                            onClick={signOut}
                                            className="w-full rounded px-3 py-2 text-left text-sm hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-2 focus-visible:outline-black"
                                        >
                                            Sign out
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            role="menuitem"
                                            to={LOGIN_ROUTE}
                                            onClick={() => setProfileOpen(false)}
                                            className="block rounded px-3 py-2 text-sm hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-2 focus-visible:outline-black"
                                        >
                                            Sign in
                                        </Link>
                                        <Link
                                            role="menuitem"
                                            to={REGISTER_ROUTE}
                                            onClick={() => setProfileOpen(false)}
                                            className="block rounded px-3 py-2 text-sm hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-2 focus-visible:outline-black"
                                        >
                                            Create account
                                        </Link>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        className="rounded-full p-2 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 md:hidden"
                        aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-navigation"
                        onClick={() => setMobileOpen((open) => !open)}
                    >
                        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>
            </div>

            {mobileOpen && (
                <div id="mobile-navigation" className="border-t border-gray-200 px-4 py-4 md:hidden">
                    <form onSubmit={submitSearch} role="search" className="mb-3 flex">
                        <label htmlFor="mobile-search" className="sr-only">Search products</label>
                        <input
                            id="mobile-search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search products"
                            className="min-w-0 flex-1 rounded-l border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-0.5 focus:ring-primary"
                        />
                        <button
                            type="submit"
                            aria-label="Search products"
                            className="rounded-r bg-black px-3 text-white"
                        >
                            <Search size={18} aria-hidden="true" />
                        </button>
                    </form>

                    <nav aria-label="Mobile navigation" className="flex flex-col">
                        <NavLink to={HOME_ROUTE} onClick={() => setMobileOpen(false)} className={navLinkClass}>
                            Home
                        </NavLink>
                        <NavLink to={PRODUCTS_ROUTE} onClick={() => setMobileOpen(false)} className={navLinkClass}>
                            Products
                        </NavLink>
                        <Link to={LOGIN_ROUTE} onClick={() => setMobileOpen(false)} className="rounded px-2 py-2 text-sm hover:bg-gray-100">
                            Sign in
                        </Link>
                        <Link to={REGISTER_ROUTE} onClick={() => setMobileOpen(false)} className="rounded px-2 py-2 text-sm hover:bg-gray-100">
                            Create account
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    )
}
