import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Utensils,
  PlusCircle,
  CheckCircle2,
  CreditCard,
  ReceiptText,
} from "lucide-react";
import Navbar from "@/components/navbar";
import OrderModal from "@/components/orderModal";
import { useSelector } from "react-redux";

export default function Dashboard() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const user = useSelector((state) => state.auth.user);
  const isCashier = user?.role === "cashier";

  const fetchTables = async () => {
    try {
      const { data } = await api.get("/tables");
      setTables(data);
    } catch (error) {
      console.error("Gagal mengambil data meja", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
    const interval = setInterval(fetchTables, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenOrder = (table) => {
    setSelectedTable(table);
    setIsOrderModalOpen(true);
  };

  const handleCheckout = async (table) => {
    if (!window.confirm(`Bayar Meja ${table.table_number}?`)) return;

    try {
      const orderId = table.orders[0].id;

      await api.post(`/orders/${orderId}/checkout`);

      const response = await api.get(`/orders/${orderId}/receipt`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `receipt-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      fetchTables();
    } catch (error) {
      console.error(error);
      alert("Checkout gagal");
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-slate-500 font-medium">
          Memuat data meja...
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900">
              Manajemen Meja
            </h1>
            <p className="text-slate-500 text-sm font-medium">
              Pantau status meja dan pesanan secara real-time
            </p>
          </div>
          <div className="flex gap-3">
            <Badge
              variant="outline"
              className="px-4 py-1.5 bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm"
            >
              Tersedia: {tables.filter((t) => t.status === "available").length}
            </Badge>
            <Badge
              variant="outline"
              className="px-4 py-1.5 bg-rose-50 text-rose-700 border-rose-200 shadow-sm"
            >
              Terisi: {tables.filter((t) => t.status === "occupied").length}
            </Badge>
          </div>
        </div>

        {/* Tables Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tables.map((table) => (
            <Card
              key={table.id}
              className={`group overflow-hidden border-none shadow-md transition-all hover:shadow-xl ${
                table.status === "available" ? "bg-white" : "bg-slate-50"
              }`}
            >
              <div
                className={`h-1.5 w-full ${
                  table.status === "available"
                    ? "bg-emerald-500"
                    : "bg-rose-500"
                }`}
              />

              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-xl font-black text-slate-800">
                    Meja {table.table_number}
                  </CardTitle>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      table.status === "available"
                        ? "text-emerald-500"
                        : "text-rose-500"
                    }`}
                  >
                    {table.status === "available" ? "Available" : "In Use"}
                  </span>
                </div>
                <div
                  className={`p-2 rounded-xl ${
                    table.status === "available"
                      ? "bg-emerald-50"
                      : "bg-rose-50"
                  }`}
                >
                  {table.status === "available" ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                  ) : (
                    <Utensils className="h-6 w-6 text-rose-500" />
                  )}
                </div>
              </CardHeader>

              <CardContent className="pt-4">
                {/* Order Summary Area */}
                <div className="min-h-[100px] mb-6">
                  {table.status === "occupied" && table.orders?.[0] ? (
                    <div className="p-3 bg-white border border-slate-100 rounded-xl shadow-inner">
                      <div className="flex justify-between items-center mb-2 border-b border-slate-50 pb-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                          <ReceiptText className="h-3 w-3" /> Bill Pesanan
                        </span>
                        <span className="text-xs font-bold text-emerald-600">
                          Rp {table.orders[0].total_price.toLocaleString()}
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {table.orders[0].order_items
                          .slice(0, 3)
                          .map((item, idx) => (
                            <li
                              key={idx}
                              className="flex justify-between text-xs animate-in fade-in duration-300"
                            >
                              <span className="text-slate-600 truncate max-w-[120px]">
                                {item.product.name}
                              </span>
                              <span className="font-bold text-slate-900 bg-slate-100 px-1.5 rounded">
                                x{item.qty}
                              </span>
                            </li>
                          ))}
                        {table.orders[0].order_items.length > 3 && (
                          <li className="text-[10px] text-slate-400 italic pt-1 text-center border-t border-dashed mt-1">
                            +{table.orders[0].order_items.length - 3} item
                            lainnya
                          </li>
                        )}
                      </ul>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl py-6 opacity-40">
                      <PlusCircle className="h-8 w-8 text-slate-300 mb-1" />
                      <p className="text-[10px] font-bold uppercase">
                        Siap Melayani
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2">
                  {table.status === "available" ? (
                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700 font-bold shadow-lg shadow-emerald-100 h-10 transition-transform active:scale-95"
                      onClick={() => handleOpenOrder(table)}
                    >
                      <PlusCircle className="mr-2 h-4 w-4" /> Buka Pesanan
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        className="w-full border-amber-200 text-amber-600 hover:bg-amber-50 font-bold h-10 transition-colors"
                        onClick={() => handleOpenOrder(table)}
                      >
                        <PlusCircle className="mr-2 h-4 w-4" /> Tambah Item
                      </Button>

                      {isCashier && (
                        <Button
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 shadow-lg shadow-blue-100 transition-transform active:scale-95"
                          onClick={() => handleCheckout(table)}
                        >
                          <CreditCard className="mr-2 h-4 w-4" /> Bayar & Cetak
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Modal Pesanan */}
      {selectedTable && (
        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => {
            setIsOrderModalOpen(false);
            setSelectedTable(null);
          }}
          table={selectedTable}
          onSuccess={fetchTables}
        />
      )}
    </div>
  );
}
