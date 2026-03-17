import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "@/lib/axios";
import Navbar from "@/components/navbar";

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        console.error(err);
      }
    };

    loadOrders();
  }, [id]);

  if (!order) return <div className="p-6">Loading...</div>;

  return (
    <div>
      <Navbar />
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-xl font-bold mb-4">Detail Order #{order.id}</h1>

        <div className="mb-4">
          <p>Meja: {order.table?.table_number}</p>
          <p>Status: {order.status}</p>
          <p>Total: Rp {order.total_price.toLocaleString()}</p>
        </div>

        <div className="border rounded-lg p-4">
          {order.order_items.map((item, i) => (
            <div key={i} className="flex justify-between mb-2">
              <span>{item.product.name}</span>
              <span>
                {item.qty} x Rp {item.price.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
