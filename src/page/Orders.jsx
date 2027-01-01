import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { toast } from "react-toastify";
import { getMyOrders } from "../api/order";
import { HOME_ROUTE, LOGIN_ROUTE } from "../constants/routes";

const currency = new Intl.NumberFormat("en-NP", {
  style: "currency",
  currency: "NPR",
  maximumFractionDigits: 0,
});

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  CONFIRMED: "bg-blue-50 text-blue-800 ring-blue-200",
  PROCESSING: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  SHIPPED: "bg-violet-50 text-violet-800 ring-violet-200",
  DELIVERED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  CANCELLED: "bg-red-50 text-red-800 ring-red-200",
};
const standardStatuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

const titleCase = (value = "Unknown") => value.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

const getOrderProduct = (item) => {
  const nestedProduct = item.product || item.productId || item.product_id || item.productDetails;
  const product = nestedProduct && typeof nestedProduct === "object" ? nestedProduct : item;
  const price = [item.price, item.unitPrice, item.productPrice, product.price]
    .find((value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value)));

  return {
    ...product,
    price: price === undefined ? 0 : Number(price),
    quantity: item.quantity ?? item.qty ?? 1,
  };
};

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const statusCounts = orders.reduce((counts, order) => {
    const status = (order.status || "UNKNOWN").toUpperCase();
    counts[status] = (counts[status] || 0) + 1;
    return counts;
  }, {});
  const statuses = [...standardStatuses, ...Object.keys(statusCounts).filter((status) => !standardStatuses.includes(status))];

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate(LOGIN_ROUTE, { replace: true });
      return;
    }

    getMyOrders()
      .then(setOrders)
      .catch((error) => toast.error(error.response?.data?.message || "Could not load your orders."))
      .finally(() => setLoading(false));
  }, [navigate]);

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <Link to={HOME_ROUTE} className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-black">
        <ArrowLeft size={16} aria-hidden="true" /> Continue shopping
      </Link>
      <div className="mb-8">
        <p className="text-sm text-gray-500">Your account</p>
        <h1 className="mt-1 text-3xl font-semibold text-gray-900">My orders</h1>
        <p className="mt-2 text-gray-600">View the status and details of your orders.</p>
      </div>

      {!loading && (
        <section aria-labelledby="order-status-heading" className="mb-8">
          <h2 id="order-status-heading" className="mb-3 text-lg font-semibold text-gray-900">Orders by status</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {statuses.map((status) => (
              <div key={status} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{titleCase(status)}</p>
                <p className="mt-1 text-2xl font-semibold text-gray-900">{statusCounts[status] || 0}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-14 text-center text-gray-500">Loading your orders…</div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-14 text-center">
          <PackageSearch className="mx-auto text-gray-400" size={38} aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">No orders yet</h2>
          <p className="mt-1 text-sm text-gray-600">Your orders will appear here after checkout.</p>
          <Link to={HOME_ROUTE} className="mt-5 inline-flex rounded bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90">Browse products</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const products = Array.isArray(order.orderedProducts)
              ? order.orderedProducts
              : Array.isArray(order.orderItems) ? order.orderItems : [];
            const address = [order.shippingAddress?.city, order.shippingAddress?.province, order.shippingAddress?.country].filter(Boolean).join(", ");
            const status = (order.status || "UNKNOWN").toUpperCase();
            const paymentReference = typeof order.payment === "object"
              ? order.payment?._id || order.payment?.id
              : order.payment;

            return (
              <article key={order._id || order.orderNumber} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <header className="flex flex-col gap-4 border-b border-gray-100 bg-gray-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Order number</p>
                    <h2 className="mt-1 break-all text-sm font-semibold text-gray-900">{order.orderNumber || order._id}</h2>
                    <p className="mt-1 text-sm text-gray-600">
                      {order.createdDate ? new Date(order.createdDate).toLocaleString() : "Date unavailable"}
                    </p>
                  </div>
                  <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[status] || "bg-gray-100 text-gray-700 ring-gray-200"}`}>
                    {titleCase(status)}
                  </span>
                </header>

                <div className="space-y-5 p-5 sm:px-6">
                  <section aria-label="Order details">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900">Order details</h3>
                    {products.length ? (
                      <ul className="divide-y divide-gray-100">
                        {products.map((item, index) => {
                          const product = getOrderProduct(item);
                          return (
                          <li key={item._id || product._id || `${product.name}-${index}`} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                            {product.imageUrls?.[0] ? (
                              <img src={product.imageUrls[0]} alt="" className="size-14 shrink-0 rounded-lg border border-gray-200 bg-gray-50 object-cover" />
                            ) : (
                              <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400"><PackageSearch size={21} aria-hidden="true" /></div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-gray-900">{product.name || "Product"}</p>
                              <p className="mt-1 text-sm text-gray-500">Qty {product.quantity}{product.brand ? ` · ${product.brand.trim()}` : ""}</p>
                            </div>
                            <p className="shrink-0 text-sm font-medium text-gray-900">{currency.format(product.price)}</p>
                          </li>
                          );
                        })}
                      </ul>
                    ) : <p className="text-sm text-gray-500">Product details unavailable.</p>}
                  </section>

                  <div className="grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
                    <div>
                      <h3 className="text-xs font-medium uppercase tracking-wide text-gray-500">Shipping address</h3>
                      <p className="mt-1 text-sm text-gray-800">{address || "Address unavailable"}</p>
                      {order.orderUser?.name && <p className="mt-1 text-sm text-gray-600">{order.orderUser.name}{order.orderUser.phone ? ` · ${order.orderUser.phone}` : ""}</p>}
                      {paymentReference && <p className="mt-1 break-all text-xs text-gray-500">Payment reference: {paymentReference}</p>}
                    </div>
                    <div className="sm:text-right">
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Order total</p>
                      <p className="mt-1 text-lg font-semibold text-gray-900">{currency.format(Number(order.totalPrice) || 0)}</p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
