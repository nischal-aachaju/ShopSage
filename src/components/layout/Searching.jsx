
import { useCallback, useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PRODUCTS_ROUTE } from '../../constants/routes'

const SearchInput = ({ mobile, initialSearch }) => {
    const [search, setSearch] = useState(initialSearch)
    const searchTimer = useRef(null)
    const navigate = useNavigate()

    const submitSearch = useCallback((event, value = search) => {
        event?.preventDefault()
        if (searchTimer.current) {
            clearTimeout(searchTimer.current)
            searchTimer.current = null
        }
        const query = value.trim()
        navigate(query ? `${PRODUCTS_ROUTE}?search=${encodeURIComponent(query)}` : PRODUCTS_ROUTE)
    }, [navigate, search])

    const clearSearch = () => {
        if (searchTimer.current) {
            clearTimeout(searchTimer.current)
            searchTimer.current = null
        }
        setSearch("")
        navigate(PRODUCTS_ROUTE)
    }

    useEffect(() => {
        if (mobile || !search.trim()) return

        searchTimer.current = setTimeout(() => {
            searchTimer.current = null
            submitSearch(undefined, search)
        }, 1000)

        return () => {
            if (searchTimer.current) {
                clearTimeout(searchTimer.current)
                searchTimer.current = null
            }
        }
    }, [mobile, search, submitSearch])

    // Mobile view
    if (mobile) {
        return (
            <form onSubmit={submitSearch} role="search" className="w-full py-3 md:hidden 0">
                <label htmlFor="mobile-search" className="sr-only">Search products</label>
                <div className="flex w-full items-center rounded-full bg-gray-100 pl-4 pr-2">
                    <input
                        id="mobile-search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search products"
                        className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
                    />
                   {search!=="" && (
                     <button type="button" aria-label="Clear search" className="shrink-0 p-2" onClick={clearSearch}>
                        <X size={18} aria-hidden="true" />
                    </button>
                   )}
                    <button type="submit" aria-label="Search" className="shrink-0 p-2">
                        <Search size={18} aria-hidden="true" />
                    </button>
                </div>
            </form>
        )
    }

    // Laptop view (unchanged)
    return (
        <div className="flex items-center w-full h-10 min-w-0 gap-2 px-4">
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
                    {search !=="" && (
                     <button type="button" aria-label="Clear search" className="shrink-0 p-2" onClick={clearSearch}>
                        <X size={18} aria-hidden="true" />
                    </button>
                   )}
                    <button type="submit" className="sr-only">Search</button>
                </div>
            </form>
        </div>
    )
}

const Searching = ({ mobile }) => {
    const [searchParams] = useSearchParams()
    const initialSearch = searchParams.get('search') ?? ""
    return <SearchInput key={initialSearch} mobile={mobile} initialSearch={initialSearch} />
}

export default Searching
