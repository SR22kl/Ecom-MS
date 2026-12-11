import { auth } from "@clerk/nextjs/server";
import { OrderType } from "@repo/types";
import {
  Package,
  ShoppingBag,
  CalendarDays,
  CreditCard,
  ArrowRight,
  Receipt,
} from "lucide-react";

const fetchOrders = async (): Promise<OrderType[]> => {
  const { getToken } = await auth();
  const token = await getToken();

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_ORDER_SERVICE_URL}/user-orders`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch orders: ${res.status}`);
  }

  const data: OrderType[] = await res.json();
  return data;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const formatDate = (date?: string | Date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyles = (status: string) => {
  switch (status.toLowerCase()) {
    case "success":
    case "completed":
      return "bg-green-50 text-green-700 ring-green-600/20";

    case "pending":
      return "bg-yellow-50 text-yellow-700 ring-yellow-600/20";

    case "failed":
    case "cancelled":
      return "bg-red-50 text-red-700 ring-red-600/20";

    default:
      return "bg-gray-100 text-gray-600 ring-gray-500/20";
  }
};

const OrdersPage = async () => {
  const orders = await fetchOrders();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <ShoppingBag size={16} />
            <span>My Account</span>
            <ArrowRight size={14} />
            <span className="text-black">Orders</span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight">Your Orders</h1>

          <p className="text-gray-500 text-sm mt-2">
            Track and manage your recent purchases.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-gray-50 border rounded-xl px-4 py-3">
          <div className="bg-white border rounded-lg p-2">
            <Package size={20} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Orders</p>
            <p className="font-semibold text-lg">{orders.length}</p>
          </div>
        </div>
      </div>

      {/* EMPTY STATE */}
      {orders.length === 0 ? (
        <div className="border rounded-2xl py-20 px-6 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-5">
            <ShoppingBag size={28} className="text-gray-500" />
          </div>

          <h2 className="text-xl font-semibold">No orders yet</h2>

          <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
            Looks like you haven't made any purchases yet. Your orders will
            appear here once you complete your first purchase.
          </p>

          <a
            href="/products"
            className="inline-flex items-center gap-2 mt-6 bg-black text-white px-6 py-3 rounded-lg text-sm hover:bg-gray-800 transition"
          >
            Explore Products
            <ArrowRight size={16} />
          </a>
        </div>
      ) : (
        /* ORDER LIST */
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="border rounded-2xl overflow-hidden bg-white hover:shadow-md transition-shadow"
            >
              {/* ORDER HEADER */}
              <div className="bg-gray-50/80 border-b px-5 sm:px-7 py-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 flex-1">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                        <Receipt size={14} />
                        ORDER ID
                      </div>
                      <p className="font-medium text-sm truncate">
                        #{order._id}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                        <CalendarDays size={14} />
                        ORDER DATE
                      </div>
                      <p className="font-medium text-sm">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                        <CreditCard size={14} />
                        PAYMENT STATUS
                      </div>

                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset capitalize ${getStatusStyles(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="lg:text-right border-t lg:border-t-0 pt-4 lg:pt-0">
                    <p className="text-xs text-gray-500 mb-1">ORDER TOTAL</p>
                    <p className="text-xl font-semibold">
                      {formatCurrency(order.amount)}
                    </p>
                  </div>
                </div>
              </div>

              {/* ORDER PRODUCTS */}
              <div className="px-5 sm:px-7 py-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-sm">Items in this order</h3>
                  <span className="text-xs text-gray-500">
                    {order.products.length}{" "}
                    {order.products.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="divide-y">
                  {order.products.map((product) => (
                    <div
                      key={product._id.toString()}
                      className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 shrink-0 rounded-xl bg-gray-100 flex items-center justify-center">
                          <Package size={21} className="text-gray-500" />
                        </div>

                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Quantity: {product.quantity}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-medium text-sm">
                          {formatCurrency(product.price * product.quantity)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatCurrency(product.price)} / item
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ORDER FOOTER */}
              <div className="border-t px-5 sm:px-7 py-4 flex items-center justify-between bg-gray-50/50">
                <p className="text-xs text-gray-500">
                  {order.products.reduce(
                    (total, product) => total + product.quantity,
                    0,
                  )}{" "}
                  total units
                </p>

                <p className="text-sm font-semibold">
                  Total: {formatCurrency(order.amount)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
