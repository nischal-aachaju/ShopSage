import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import { getCart, removeFromCart, setCartQuantity } from "../utils/cart"


const formatPrice = (price) => `Rs. ${Number(price).toLocaleString("en-IN")}`

export default function Cart() {
  const [items, setItems] = useState(() => getCart())
  const [selectedItems, setSelectedItems] = useState(
    () => getCart().map((item) => item._id)
  )

  useEffect(() => {
    const refresh = () => {
      const updatedItems = getCart()
      setItems(updatedItems)

      // Keep existing selections and select newly added items
      setSelectedItems((previous) => {
        const updatedIds = updatedItems.map((item) => item._id)
        return updatedIds.filter(
          (id) => previous.includes(id) || !items.some((item) => item._id === id)
        )
      })
    }

    window.addEventListener("shopsage:cart-change", refresh)
    window.addEventListener("storage", refresh)

    return () => {
      window.removeEventListener("shopsage:cart-change", refresh)
      window.removeEventListener("storage", refresh)
    }
  }, [items])

  function toggleSelection(id) {
    setSelectedItems((previous) =>
      previous.includes(id)
        ? previous.filter((itemId) => itemId !== id)
        : [...previous, id]
    )
  }

  function changeQuantity(item, quantity) {
    try {
      setCartQuantity(item._id, quantity)
      setItems(getCart())
    } catch (error) {
      toast.error(error.message || "Could not update quantity.")
    }
  }

  function removeItem(item) {
    removeFromCart(item._id)
    setItems(getCart())
    setSelectedItems((previous) =>
      previous.filter((id) => id !== item._id)
    )
    toast.success(`${item.name} removed from your cart.`)
  }

  const selectedCartItems = items.filter((item) =>
    selectedItems.includes(item._id)
  )

  const subtotal = selectedCartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  )

  const deliveryCharge =
    selectedCartItems.length > 0 && subtotal > 10000
      ? subtotal*0.1
      : 0

  const total = subtotal + deliveryCharge

  return (
    <section className="mx-auto min-h-[60vh] w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-2 md:mb-4 text-sm text-gray-500">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/" className="hover:text-black">Home</Link>
          </li>
          <li aria-hidden="true">›</li>
          <li className="text-gray-900">Cart</li>
        </ol>
      </nav>

      <div className="mb-2 md:mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Your Cart
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-gray-200 bg-gray-50 px-5 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-gray-500">
            <ShoppingBag size={28} />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-gray-900">
            Your cart is empty
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Explore our products and find something you love.
          </p>

          <Link
            to="/products"
            className="mt-6 rounded-full bg-black px-7 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Shopping items */}
          <div className="min-w-0 flex-1">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">
                Shopping Items
              </h2>

              <span className="text-sm text-gray-500">
                {selectedItems.length} of {items.length} selected
              </span>
            </div>

            <div className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200 bg-white">
              {items.map((item) => {
                const quantity = Number(item.quantity) || 1
                const stock = Number(item.stock)
                const maxQuantity =
                  Number.isFinite(stock) && stock > 0 ? stock : Infinity
                const image = item.imageUrls?.[0]?.replace(/^http:/, "https:")
                const isSelected = selectedItems.includes(item._id)

                return (
                  <div
                    key={item._id}
                    className={`flex flex-wrap items-center gap-3 p-3 transition sm:flex-nowrap sm:gap-4 sm:p-4 ${
                      isSelected ? "bg-white" : "bg-gray-50/70"
                    }`}
                  >
                    {/* Selection checkbox */}
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelection(item._id)}
                      aria-label={`Select ${item.name}`}
                      className="h-4 w-4 shrink-0 cursor-pointer accent-black"
                    />

                    {/* Product image */}
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50 sm:h-24 sm:w-24">
                      {image ? (
                        <img
                          src={image}
                          alt={item.name}
                          className="block h-full w-full object-contain p-2"
                        />
                      ) : (
                        <ShoppingBag size={26} className="text-gray-300" />
                      )}
                    </div>

                    {/* Product details */}
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-gray-900 sm:text-base">
                        {item.name}
                      </h3>

                      <p className="mt-2 text-sm font-semibold text-gray-900">
                        {formatPrice(item.price)}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Total: {formatPrice(Number(item.price || 0) * quantity)}
                      </p>
                    </div>

                    {/* Quantity and delete */}
                    <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
                      <div className="flex h-10 w-32 shrink-0 items-center justify-between rounded-full border border-gray-200 bg-gray-50 px-1">
                        <button
                          type="button"
                          disabled={quantity <= 1}
                          onClick={() => changeQuantity(item, quantity - 1)}
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Minus size={15} />
                        </button>

                        <span className="min-w-5 text-center text-sm font-semibold text-gray-900">
                          {quantity}
                        </span>

                        <button
                          type="button"
                          disabled={quantity >= maxQuantity}
                          onClick={() => changeQuantity(item, quantity + 1)}
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item)}
                        aria-label={`Remove ${item.name}`}
                        title="Remove item"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Order summary */}
          <div className="w-full shrink-0 rounded-xl border border-gray-200 bg-white p-5 sm:p-6 lg:sticky lg:top-24 lg:w-80">
            <h2 className="text-lg font-bold text-gray-900">
              Order Summary
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {selectedCartItems.length}{" "}
              {selectedCartItems.length === 1 ? "item" : "items"} selected
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium text-gray-900">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-600">Delivery Charge</span>
                <span className={`font-semibold ${deliveryCharge === 0 ? "text-green-600" : "text-gray-900"}`}>
                  {deliveryCharge === 0 ? "Free" : formatPrice(deliveryCharge)}
                </span>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-gray-900">
                    Total Amount
                  </span>
                  <span className="text-xl font-bold text-gray-900">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={selectedCartItems.length === 0}
              onClick={() => toast.info("Checkout will be available soon.")}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-black px-5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Proceed to Checkout
            </button>

            {selectedCartItems.length === 0 && (
              <p className="mt-3 text-center text-xs text-gray-500">
                Select at least one item to continue.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
