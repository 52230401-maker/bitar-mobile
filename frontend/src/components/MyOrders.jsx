import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../utils/api";
import formatCurrency from "../utils/formatCurrency";

function MyOrders({ userId }) {
  const [orders, setOrders] = useState(null);
  const [message, setMessage] = useState("Loading orders...");

  useEffect(() => {
    api(`/orders?userId=${userId}`)
      .then(setOrders)
      .catch((error) => {
        toast.error(error.message);
        setMessage("Could not load your orders. Please refresh the page.");
      });
  }, [userId]);

  return (
    <article className="mt-6 max-w-3xl animate-fade-up rounded-3xl border border-zinc-200 bg-white p-6 shadow-card sm:p-10">
      <h2 className="text-xl font-bold text-zinc-950 sm:text-2xl">My orders</h2>
      {!orders && <p className="mt-3 text-zinc-600">{message}</p>}
      {orders?.length === 0 && <p className="mt-3 text-zinc-600">You have no orders yet.</p>}
      <ul className="mt-4 divide-y divide-zinc-200">
        {orders?.map((order) => (
          <li className="py-5" key={order.id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <strong className="text-zinc-950">Order #{order.id}</strong>
              <span className="text-sm text-zinc-600">
                {new Date(order.created_at).toLocaleDateString()} · {order.status}
              </span>
              <strong className="tabular-nums text-zinc-950">{formatCurrency(order.total)}</strong>
            </div>
            <ul className="mt-2 text-sm leading-6 text-zinc-600">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.name} ({formatCurrency(item.unit_price)} each)
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default MyOrders;
