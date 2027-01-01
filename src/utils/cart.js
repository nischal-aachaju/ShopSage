const CART_KEY = "shopsage-cart"
const CART_CHANGE_EVENT = "shopsage:cart-change"

export function getCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_KEY) || "[]")
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart))
  window.dispatchEvent(new Event(CART_CHANGE_EVENT))
}

export function replaceCart(cart) {
  saveCart(Array.isArray(cart) ? cart : [])
  return getCart()
}

export function getCartItemCount() {
  return getCart().length
}

export function addToCart(product, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive whole number.")
  }

  const stock = Number(product.stock)
  if (!Number.isFinite(stock) || stock < 1) {
    throw new Error("This product is unavailable.")
  }

  const cart = getCart()
  const existingIndex = cart.findIndex((item) => item._id === product._id)
  const existingQuantity =
    existingIndex >= 0 ? Number(cart[existingIndex].quantity) || 0 : 0

  if (existingQuantity + quantity > stock) {
    const remaining = Math.max(0, stock - existingQuantity)
    throw new Error(
      remaining > 0
        ? `Only ${remaining} more available to add.`
        : "Your cart already has all available stock."
    )
  }

  if (existingIndex >= 0) {
    cart[existingIndex] = {
      ...cart[existingIndex],
      ...product,
      quantity: existingQuantity + quantity,
    }
  } else {
    cart.push({ ...product, quantity })
  }

  saveCart(cart)
  return cart
}

export function setCartQuantity(productId, quantity) {
  const cart = getCart()
  const item = cart.find((entry) => entry._id === productId)

  if (!item) return cart
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive whole number.")
  }
  if (quantity > Number(item.stock)) {
    throw new Error("Quantity cannot exceed available stock.")
  }

  const updated = cart.map((entry) =>
    entry._id === productId ? { ...entry, quantity } : entry
  )

  saveCart(updated)
  return updated
}

export function removeFromCart(productId) {
  const updated = getCart().filter((item) => item._id !== productId)
  saveCart(updated)
  return updated
}

export { CART_CHANGE_EVENT }
