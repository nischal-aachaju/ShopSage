import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import { getProductById } from "../api/product"
import { addToCart, getCart } from "../utils/cart"
import { Minus, Plus } from "lucide-react"

function renderInlineMarkdown(text) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }

    return part
  })
}

function DescriptionSection({ section }) {
  return (
    <section className="mt-5">
      <h3 className="text-xl font-semibold text-black">{section.title}</h3>

      {section.paragraphs.map((paragraph, index) => (
        <p key={index} className="mt-1 leading-7 text-gray-700">
          {renderInlineMarkdown(paragraph)}
        </p>
      ))}

      {section.bullets.length > 0 && (
        <ul className="mt-1 list-disc space-y-1 pl-6 text-gray-700">
          {section.bullets.map((bullet, index) => (
            <li key={index}>{renderInlineMarkdown(bullet)}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function getProductFromResponse(payload, id) {
  const result =
    payload?.product ??
    payload?.data?.product ??
    payload?.data ??
    payload

  if (Array.isArray(result)) {
    return result.find((product) => product._id === id) ?? null
  }

  if (Array.isArray(result?.products)) {
    return result.products.find((product) => product._id === id) ?? null
  }

  return result?._id ? result : null
}

function getImages(product) {
  return (Array.isArray(product.imageUrls) ? product.imageUrls : [])
    .filter((url) => typeof url === "string" && url.trim())
    .map((url) => url.replace(/^http:/, "https:"))
}

function getPopulatedName(value) {
  if (!value || typeof value !== "object") return ""
  return value.name || value.businessName || ""
}

function parseDescription(markdown = "") {
  const sections = []
  let current = null

  function saveCurrent() {
    if (current && (current.paragraphs.length || current.bullets.length)) {
      sections.push(current)
    }
  }

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim()

    if (!line || line.startsWith("# ")) continue

    const heading = line.match(/^##\s+(.+)$/)
    if (heading) {
      saveCurrent()
      current = {
        title: heading[1].trim(),
        paragraphs: [],
        bullets: [],
      }
      continue
    }

    if (/^\*\*(Brand|Category):\*\*/i.test(line)) continue

    if (!current) {
      current = { title: "Overview", paragraphs: [], bullets: [] }
    }

    const bullet = line.match(/^(?:\*|-)\s+(.+)$/)
    if (bullet) {
      current.bullets.push(bullet[1])
    } else {
      current.paragraphs.push(line)
    }
  }

  saveCurrent()
  return sections
}

function getShortDescription(markdown = "") {
  const lines = markdown.split(/\r?\n/)
  const descriptionLines = []
  let inFeatures = false

  for (const rawLine of lines) {
    const line = rawLine.trim()

    // Stop when Key Features starts
    if (/^##\s+Key Features\s*$/i.test(line)) {
      inFeatures = true
    }

    if (inFeatures) break

    // Skip empty lines and product title
    if (!line || /^#\s/.test(line)) continue

    // Skip Brand and Category
    if (/^\*\*(Brand|Category):\*\*/i.test(line)) continue

    // Skip Overview heading
    if (/^##\s+Overview\s*$/i.test(line)) continue

    descriptionLines.push(line)
  }

  return descriptionLines
    .join(" ")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
}


export default function ProductDetails() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [status, setStatus] = useState("loading")
  const [attempt, setAttempt] = useState(0)
  const [selectedImage, setSelectedImage] = useState(0)
  const [imageFailed, setImageFailed] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [inCartQuantity, setInCartQuantity] = useState(0)
  const [activeSection, setActiveSection] = useState("overview")

  useEffect(() => {
    let active = true

    async function loadProduct() {
      setStatus("loading")
      setProduct(null)

      try {
        const response = await getProductById(id)
        const result = getProductFromResponse(response, id)

        if (!active) return

        if (!result) {
          setStatus("not-found")
          return
        }

        setProduct(result)
        setSelectedImage(0)
        setImageFailed(false)
        setQuantity(1)
        setActiveSection("overview")
        setStatus("ready")
      } catch (error) {
        if (!active) return

        const code = error.response?.status
        setStatus(code === 404 || code === 410 ? "not-found" : "error")
      }
    }

    loadProduct()

    return () => {
      active = false
    }
  }, [id, attempt])

  useEffect(() => {
    if (!product?._id) return

    function updateInCartQuantity() {
      const item = getCart().find((entry) => entry._id === product._id)
      setInCartQuantity(Number(item?.quantity) || 0)
    }

    updateInCartQuantity()
    window.addEventListener("shopsage:cart-change", updateInCartQuantity)
    window.addEventListener("storage", updateInCartQuantity)

    return () => {
      window.removeEventListener("shopsage:cart-change", updateInCartQuantity)
      window.removeEventListener("storage", updateInCartQuantity)
    }
  }, [product?._id])

  if (status === "loading") {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p role="status">Loading product…</p>
      </section>
    )
  }

  if (status === "not-found") {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold">Product not found</h1>
        <p className="mt-2 text-gray-600">
          This product may have been deleted or is no longer available.
        </p>
        <Link className="mt-5 inline-block underline" to="/products">
          Back to products
        </Link>
      </section>
    )
  }

  if (status === "error") {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold">Could not load this product</h1>
        <p className="mt-2 text-gray-600">Please try again.</p>
        <button
          type="button"
          onClick={() => setAttempt((value) => value + 1)}
          className="mt-5 rounded-full bg-black px-6 py-3 text-sm font-medium text-white"
        >
          Retry
        </button>
      </section>
    )
  }

  const images = getImages(product)
  const stock = Number(product.stock) || 0
  const remainingStock = Math.max(0, stock - inCartQuantity)
  const quantityValid =
    Number.isInteger(quantity) && quantity >= 1 && quantity <= remainingStock
  const unavailable = stock < 1 || product.isAvailable === false

  const overviewSections = parseDescription(product.description).filter(
    (section) => !/key features/i.test(section.title)
  )
  const featuresSection = parseDescription(product.description).find((section) =>
    /key features/i.test(section.title)
  )
  const shortDescription = getShortDescription(product.description)

  const merchantName =
    getPopulatedName(product.merchant) ||
    getPopulatedName(product.seller) ||
    getPopulatedName(product.createdBy)

  const categoryPath = product.category
    ? `/products/category/${encodeURIComponent(product.category)}`
    : null

  function handleAddToCart() {
    if (unavailable || !quantityValid) {
      toast.error("Choose a valid quantity that is in stock.")
      return
    }

    try {
      addToCart(product, quantity)
      toast.success(`${quantity} added to your cart.`)
    } catch (error) {
      toast.error(error.message || "Could not add this product to your cart.")
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-500">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/" className="hover:text-black">Home</Link></li>

          {product.category && (
            <>
              <li aria-hidden="true">›</li>
              <li>
                <Link to={categoryPath} className="hover:text-black">
                  {product.category}
                </Link>
              </li>
            </>
          )}

          {product.brand && (
            <>
              <li aria-hidden="true">›</li>
              <li className="text-gray-900">{product.brand}</li>
            </>
          )}
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.05fr_1.15fr] lg:gap-10">
        {/* Product image gallery */}
        <div
          className={`grid gap-3 ${images.length > 1 ? "sm:grid-cols-[5.5rem_minmax(0,1fr)]" : "grid-cols-1"
            }`}
        >
          {images.length > 1 && (
            <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => {
                    setSelectedImage(index)
                    setImageFailed(false)
                  }}
                  aria-label={`Show product image ${index + 1}`}
                  aria-pressed={selectedImage === index}
                  className={`size-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 focus-visible:outline-2 focus-visible:outline-black ${selectedImage === index ? "border border-black" : ""
                    }`}
                >
                  <img src={image} alt="" className="h-full w-full object-contain p-2" />
                </button>
              ))}
            </div>
          )}

          <div className="order-1 aspect-square overflow-hidden rounded-2xl bg-gray-100 sm:order-2">
            {images[selectedImage] && !imageFailed ? (
              <img
                src={images[selectedImage]}
                alt={product.name}
                onError={() => setImageFailed(true)}
                className="h-full w-full scale-125 object-contain p-3 sm:p-5"
              />
            ) : (
              <div className="grid h-full place-items-center p-8">
                <img
                  src="/images/shop-sage-logo.png"
                  alt="ShopSage"
                  className="max-h-32 w-2/3 max-w-48 object-contain opacity-40"
                />
              </div>
            )}
          </div>
        </div>


        {/* Product information and purchase controls */}
        <div>
          <h1 className="text-3xl font-bold leading-tight text-black sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-2 text-lg text-gray-600">
            {product.brand}
            {product.brand && product.category ? "  |  " : ""}
            {product.category}
          </p>

          {merchantName && (
            <p className="mt-1 text-sm text-gray-600">
              Sold by {merchantName}
            </p>
          )}

          <p className="mt-4 text-3xl font-bold text-black">
            Rs. {Number(product.price || 0).toLocaleString("en-US")}
          </p>

          <p
            aria-live="polite"
            className={`mt-2 font-semibold ${unavailable || remainingStock === 0 ? "text-red-700" : "text-green-700"
              }`}
          >
            {unavailable || remainingStock === 0
              ? "Out of Stock"
              : `${remainingStock} in stock`}
          </p>

          <hr className="my-5 border-gray-200" />

          {shortDescription && (
            <p className="max-w-3xl leading-7 text-gray-700">
              {shortDescription}
            </p>
          )}
          <div className="mt-7 flex flex-row gap-3">
           <div className="flex h-12 w-32 shrink-0 items-center justify-between rounded-full border border-gray-200 bg-gray-50 px-3 sm:w-44">
  <button
    type="button"
    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
    disabled={quantity <= 1}
    className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
  >
    <Minus size={16} />
  </button>

  <span className="text-sm font-semibold text-gray-900">
    {quantity}
  </span>

  <button
    type="button"
    onClick={() => setQuantity((prev) => Math.min(remainingStock, prev + 1))}
    disabled={unavailable || quantity >= remainingStock}
    className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
  >
    <Plus size={16} />
  </button>
</div>

            <button
              type="button"
              disabled={unavailable || !quantityValid}
              onClick={handleAddToCart}
              className="h-12 flex-1 rounded-full bg-black px-6 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {unavailable ? "Unavailable" : "Add to Cart"}
            </button>
          </div>

          {!unavailable && remainingStock > 0 && !quantityValid && (
            <p className="mt-2 text-sm text-red-700">
              Enter a whole number from 1 to {remainingStock}.
            </p>
          )}
          {!unavailable && remainingStock === 0 && (
            <p className="mt-2 text-sm text-gray-600">
              Your cart already contains all available stock.
            </p>
          )}
        </div>
      </div>

      {/* Description tabs */}
      {(overviewSections.length > 0 || featuresSection) && (
        <div className="mt-10 border-b border-gray-200">
          <div
            aria-label="Product information sections"
            className="flex justify-center gap-2 sm:gap-8"
          >
            <button
              type="button"
              aria-pressed={activeSection === "overview"}
              onClick={() => setActiveSection("overview")}
              className={`border-b-2 px-5 py-3 font-medium ${activeSection === "overview"
                  ? "border-black text-black"
                  : "border-transparent text-gray-500"
                }`}
            >
              Overview
            </button>

            {featuresSection && (
              <button
                type="button"
                aria-pressed={activeSection === "features"}
                onClick={() => setActiveSection("features")}
                className={`border-b-2 px-5 py-3 font-medium ${activeSection === "features"
                    ? "border-black text-black"
                    : "border-transparent text-gray-500"
                  }`}
              >
                Key Features
              </button>
            )}
          </div>

          <div className="pb-5 px-2">
            {activeSection === "overview" ? (
              overviewSections.length > 0 ? (
                overviewSections.map((section, index) => (
                  <DescriptionSection key={`${section.title}-${index}`} section={section} />
                ))
              ) : (
                <p className="text-gray-600">No overview is available.</p>
              )
            ) : featuresSection ? (
              <DescriptionSection section={featuresSection} />
            ) : null}
          </div>
        </div>
      )}

    </section>
  )
}
