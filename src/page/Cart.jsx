import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import { getCart, removeFromCart, setCartQuantity } from "../utils/cart"

export default function Cart() {
  const [items, setItems] = useState(() => getCart())

  useEffect(() => {
    const refresh = () => setItems(getCart())
    window.addEventListener("shopsage:cart-change", refresh)
    window.addEventListener("storage", refresh)

    return () => {
      window.removeEventListener("shopsage:cart-change", refresh)
      window.removeEventListener("storage", refresh)
    }
  }, [])

  function changeQuantity(item, quantity) {
    try {
      setCartQuantity(item._id, quantity)
      setItems(getCart())
    } catch (error) {
      toast.error(error.message)
    }
  }

  function removeItem(item) {
    removeFromCart(item._id)
    setItems(getCart())
    toast.success(`${item.name} removed from your cart.`)
  }

  const subtotal = items.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  )

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">Your cart</h1>

      {items.length === 0 ? (
        <p className="mt-6 text-gray-600">Your cart is empty.</p>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <ul className="divide-y divide-gray-200">
            {items.map((item) => (
              <li key={item._id} className="flex flex-wrap items-center gap-4 py-5">
                {item.imageUrls?.[0] && (
                  <img
                    src={item.imageUrls[0].replace(/^http:/, "https:")}
                    alt=""
                    className="size-20 rounded bg-ternary object-contain p-2"
                  />
                )}

                <div className="min-w-40 flex-1">
                  <h2 className="font-semibold">{item.name}</h2>
                  <p className="text-sm text-gray-600">
                    Rs. {Number(item.price || 0).toLocaleString("en-IN")}
                  </p>
                </div>

                <label className="text-sm">
                  Quantity
                  <input
                    type="number"
                    min="1"
                    max={Number(item.stock)}
                    step="1"
                    value={item.quantity}
                    onChange={(event) =>
                      changeQuantity(item, Number(event.target.value))
                    }
                    className="ml-2 w-20 rounded border border-gray-300 px-2 py-1"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => removeItem(item)}
                  className="text-sm underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-lg bg-gray-100 p-5">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <p className="mt-3 flex justify-between">
              <span>Subtotal</span>
              <span>Rs. {subtotal.toLocaleString("en-IN")}</span>
            </p>
          </aside>
        </div>
      )}
    </section>
  )
} 