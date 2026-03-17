import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Navbar from "@/components/navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { ReceiptText, ChevronRight } from "lucide-react";

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const { data } = await api.get("/orders");
        setOrders(data);
      } catch (err) {
        console.error(err);
      }
    };

    loadOrders();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-black text-slate-800">
            Riwayat Pesanan
          </h1>
          <p className="text-sm text-slate-500">
            Lihat semua transaksi yang sedang berjalan maupun selesai
          </p>
        </div>

        {/* Empty State */}
        {orders.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <ReceiptText className="mx-auto h-10 w-10 mb-2 opacity-50" />
            <p className="text-sm font-medium">Belum ada pesanan</p>
          </div>
        )}

        {/* List Orders */}
        <div className="space-y-4">
          {orders.map((order) => (
            <Card
              key={order.id}
              onClick={() => navigate(`/orders/${order.id}`)}
              className="cursor-pointer border-none shadow-sm hover:shadow-lg transition-all duration-200 group"
            >
              <CardContent className="flex items-center justify-between p-5">
                {/* LEFT */}
                <div className="flex items-center gap-4">
                  <div className="bg-slate-100 p-3 rounded-xl">
                    <ReceiptText className="h-5 w-5 text-slate-600" />
                  </div>

                  <div>
                    <p className="font-bold text-slate-800">
                      Order #{order.id}
                    </p>
                    <p className="text-sm text-slate-500">
                      Meja {order.table?.table_number || "-"}
                    </p>

                    {order.created_at && (
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                {/* RIGHT */}
                <div className="text-right flex items-center gap-4">
                  <div>
                    <p className="font-bold text-slate-900">
                      Rp {order.total_price.toLocaleString()}
                    </p>

                    <Badge
                      className={`mt-1 ${
                        order.status === "open"
                          ? "bg-orange-100 text-orange-600"
                          : "bg-emerald-100 text-emerald-600"
                      }`}
                    >
                      {order.status === "open" ? "Open" : "Closed"}
                    </Badge>
                  </div>

                  <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-slate-500 transition" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
