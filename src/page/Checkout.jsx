import { useEffect, useMemo, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { ArrowLeft, CreditCard, MapPin, ShoppingBag } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { createOrder, payOrderViaCash } from "../api/order"
import { getMerchantById } from "../api/merchant"
import { getCart, replaceCart } from "../utils/cart"
import { getCurrentUserId, normalizeUser } from "../utils/user"
import { LOGIN_ROUTE, PRODUCTS_ROUTE, CART_ROUTE } from "../constants/routes"

const inputClass = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"

const provinces = ["Koshi", "Madhesh", "Bagmati", "Gandaki", "Lumbini", "Karnali", "Sudurpashchim"]

const formatPrice = (price) => `Rs. ${Number(price || 0).toLocaleString("en-IN")}`

function Field({ label, name, error, children }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-gray-800">
        {label}
      </label>

      {children}

      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default function Checkout() {
  const location = useLocation()
  const [orderResult, setOrderResult] = useState(null)
  const [submitError, setSubmitError] = useState("")
 
  const navigate = useNavigate()

  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: "", email: "", phone: "", province: "", city: "", address: "", paymentMethod: "cod" },
  })

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate(LOGIN_ROUTE, { replace: true })
      return
    }

    const id = getCurrentUserId()
    if (!id) return

    getMerchantById(id)
      .then((response) => {
        const user = normalizeUser(response)
        reset({
          name: user.name,
          email: user.email,
          phone: user.phone,
          province: user.address.province,
          city: user.address.city,
          address: user.address.line,
          paymentMethod: "cod",
        })
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || "Could not load your profile details.")
      })
  }, [navigate, reset])

  const items = useMemo(() => {
    const cart = getCart()
    const requestedIds = location.state?.itemIds

    return Array.isArray(requestedIds) ? cart.filter((item) => requestedIds.includes(item._id)) : cart
  }, [location.state])

  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0)
  const deliveryCharge = items.length > 0 && subtotal > 10000 ? subtotal * 0.1 : 0
  const total = Number(subtotal.toFixed(2)) + Number(deliveryCharge.toFixed(2))

  async function onSubmit(values) {
    setSubmitError("")
    setOrderResult(null)

  
    const orderItems = items.map((item) => ({
      product: item._id,
      quantity: Number(item.quantity),
    }))

    if (orderItems.some((item) => !item.product || !Number.isInteger(item.quantity) || item.quantity < 1)) {
      setSubmitError("Your cart contains an invalid item. Return to your cart and review it.")
      return
    }

    try {
      const response = await createOrder({
        orderItems,
        shippingAddress: {
          city: values.city,
          province: values.province,
          country: "Nepal",
        },
        totalPrice: Number(total.toFixed(2)),
      })
      const order = response?.order ?? response?.data?.order ?? response?.data ?? response
      const orderId = order?._id ?? order?.id ?? order?.orderId
      const paymentUrl = order?.payment_url ?? order?.paymentUrl ?? order?.payment?.payment_url ?? order?.payment?.paymentUrl

      if (values.paymentMethod === "cod") {
        if (!orderId) throw new Error("Order was created, but the API did not return an order ID for cash payment.")
        await payOrderViaCash(orderId)
      }

      const result = {
        id: orderId ?? null,
        status: order?.status ?? order?.orderStatus ?? "created",
        total: Number(total.toFixed(2)),
        paymentMethod: values.paymentMethod,
        paymentUrl,
      }

      setOrderResult(result)
      replaceCart(getCart().filter((item) => !items.some((ordered) => ordered._id === item._id)))

      if (values.paymentMethod === "khalti" && paymentUrl) {
        window.location.assign(paymentUrl)
      } else if (values.paymentMethod === "khalti") {
        toast.warning("Your order was created, but the API did not return a Khalti payment URL.")
      } else {
        toast.success("Your order was placed.")
      }
    } catch (error) {
      const status = error.response?.status
      const data = error.response?.data
      const message = data?.message || data?.error || "Could not place your order. Please try again."

      if (status === 401 || status === 403) {
        setSubmitError("Your session is not authorized to place this order. Please sign in again.")
      } else if (status === 409) {
        setSubmitError(message || "Stock changed while checking out. Return to your cart to review availability.")
      } else {
        setSubmitError(message)
      }

      const fieldErrors = data?.errors

      if (fieldErrors && typeof fieldErrors === "object") {
        Object.entries(fieldErrors).forEach(([field, detail]) => {
          const fieldMessage = typeof detail === "string" ? detail : detail?.message

          if (fieldMessage) setError(field, { type: "server", message: fieldMessage })
        })
      }
    }
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <ShoppingBag className="text-gray-400" size={36} />

        <h1 className="mt-4 text-2xl font-bold text-gray-900">Your cart is empty</h1>

        <p className="mt-2 text-sm text-gray-600">Add an item before starting checkout.</p>

        <Link to={PRODUCTS_ROUTE} className="mt-5 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white">
          Continue shopping
        </Link>
      </section>
    )
  }

  const required = (label) => ({ required: `${label} is required`, validate: (value) => Boolean(value.trim()) || `${label} is required` })

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
      <Link to={CART_ROUTE} className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-black">
        <ArrowLeft size={16} /> Back to cart
      </Link>

      <div className="mb-4 mt-2">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Checkout</h1>

        <p className="mt-1 text-sm text-gray-600">Enter the contact and delivery information for this order.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr] lg:gap-x-6">
        <aside className="order-1 min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5 lg:col-start-2 lg:row-start-1">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-bold text-gray-900">Order summary</h2>

            <p className="text-sm text-gray-500">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </div>

          <ul className="mt-3 max-h-44 divide-y divide-gray-100 overflow-y-auto">
            {items.map((item) => (
              <li key={item._id} className="flex gap-3 py-2">
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                  {item.imageUrls?.[0] ? (
                    <img src={item.imageUrls[0].replace(/^http:/, "https:")} alt="" className="size-full object-contain p-1" />
                  ) : (
                    <ShoppingBag size={20} className="text-gray-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-medium text-gray-900">{item.name}</p>

                  <p className="mt-1 text-xs text-gray-500">
                    Qty {item.quantity} · {formatPrice(item.price)} each
                  </p>
                </div>

                <span className="whitespace-nowrap text-sm font-semibold text-gray-900">
                  {formatPrice(Number(item.price) * Number(item.quantity))}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-2 space-y-2 border-t border-gray-200 pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium text-gray-900">{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-600">Delivery Charge</span>
              <span className={`font-semibold ${deliveryCharge === 0 ? "text-green-600" : "text-gray-900"}`}>
                {deliveryCharge === 0 ? "Free" : formatPrice(deliveryCharge)}
              </span>
            </div>

            <div className="flex justify-between border-t border-gray-200 pt-3 text-base">
              <span className="font-semibold text-gray-900">Total Amount</span>
              <span className="font-bold text-gray-900">{formatPrice(total)}</span>
            </div>
          </div>

          <p className="mt-3 text-xs text-gray-500">Final amount and stock are confirmed by the server when the order is created.</p>
        </aside>

        <form
          id="checkout-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="order-2 min-w-0 space-y-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start"
        >
          {submitError && (
            <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
              {submitError}

              {(submitError.includes("sign in") || submitError.includes("session")) && (
                <Link to={LOGIN_ROUTE} className="ml-1 font-semibold underline">
                  Sign in
                </Link>
              )}
            </div>
          )}

          {orderResult && (
            <div role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-900">
              <p className="font-semibold">Order created{orderResult.id ? ` · ${orderResult.id}` : ""}</p>

              <p className="mt-1">Status: {orderResult.status}</p>

              <p className="mt-1">Total: {formatPrice(orderResult.total)}</p>

              {orderResult.paymentMethod === "khalti" && !orderResult.paymentUrl && (
                <p className="mt-2 text-amber-800">
                  Khalti initiation is not available in the order response. The order was created and the cart was cleared.
                </p>
              )}
            </div>
          )}

          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <MapPin size={19} /> Contact and delivery
            </h2>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="Full name" name="name" error={errors.name?.message}>
                <input
                  id="name"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className={inputClass}
                  {...register("name", {
                    ...required("Name"),
                    minLength: { value: 2, message: "Name must be at least 2 characters" },
                    maxLength: { value: 100, message: "Name must be 100 characters or fewer" },
                  })}
                />
              </Field>

              <Field label="Email" name="email" error={errors.email?.message}>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className={inputClass}
                  {...register("email", {
                    ...required("Email"),
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" },
                  })}
                />
              </Field>

              <Field label="Phone number" name="phone" error={errors.phone?.message}>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  className={inputClass}
                  {...register("phone", {
                    ...required("Phone number"),
                    pattern: { value: /^\d{10}$/, message: "Enter a 10-digit phone number" },
                  })}
                />
              </Field>

              <Field label="Province" name="province" error={errors.province?.message}>
                <select
                  id="province"
                  autoComplete="address-level1"
                  aria-invalid={Boolean(errors.province)}
                  aria-describedby={errors.province ? "province-error" : undefined}
                  className={inputClass}
                  {...register("province", { required: "Province is required" })}
                >
                  <option value="">Select province</option>

                  {provinces.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Delivery Address" name="city" error={errors.city?.message}>
                <input
                  id="city"
                  autoComplete="address-level2"
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? "city-error" : undefined}
                  className={inputClass}
                  {...register("city", {
                    ...required("City"),
                    maxLength: { value: 100, message: "City must be 100 characters or fewer" },
                  })}
                />
              </Field>

            </div>
          </div>

          <fieldset>
            <legend className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <CreditCard size={19} /> Payment method
            </legend>

            {errors.paymentMethod && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                {errors.paymentMethod.message}
              </p>
            )}

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                { value: "cod", label: "Cash on delivery", detail: "Pay when your order arrives" },
                { value: "khalti", label: "Khalti", detail: "Unavailable ", disabled: true },
              ].map((method) => (
                <label
                  key={method.value}
                  className={`flex items-start gap-3 rounded-lg border border-gray-200 p-3 ${method.disabled ? "cursor-not-allowed bg-gray-50 opacity-60" : "cursor-pointer has-[:checked]:border-gray-900 has-[:checked]:bg-gray-50"}`}
                >
                  <input
                    type="radio"
                    value={method.value}
                    disabled={method.disabled}
                    className="mt-1 accent-black"
                    aria-invalid={Boolean(errors.paymentMethod)}
                    {...register("paymentMethod", { required: "Choose a payment method" })}
                  />

                  <span>
                    <span className="block text-sm font-semibold text-gray-900">{method.label}</span>
                    <span className="mt-1 block text-xs text-gray-500">{method.detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </form>

        <button
          type="submit"
          form="checkout-form"
          disabled={isSubmitting || items.length === 0 || Boolean(orderResult)}
          className="order-3 h-12 w-full self-start rounded-full bg-black px-5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300 lg:col-start-2 lg:row-start-2"
        >
          {isSubmitting ? "Placing order…" : orderResult ? "Order placed" : "Place order"}
        </button>
      </div>
    </section>
  )
}
