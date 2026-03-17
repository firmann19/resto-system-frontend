import { useState, useEffect } from "react";
import api from "@/lib/axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, ShoppingCart, UtensilsCrossed } from "lucide-react";

export default function OrderModal({ isOpen, onClose, table, onSuccess }) {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchProducts();
      setCart([]);
    }
  }, [isOpen]);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get("/products");
      setProducts(data);
    } catch (error) {
      console.error("Gagal mengambil menu", error);
    }
  };

  const updateCart = (product, delta) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item.product_id === product.id,
      );
      if (existingItem) {
        const newQty = existingItem.quantity + delta;
        if (newQty <= 0)
          return prevCart.filter((item) => item.product_id !== product.id);
        return prevCart.map((item) =>
          item.product_id === product.id ? { ...item, quantity: newQty } : item,
        );
      }
      if (delta > 0) {
        return [
          ...prevCart,
          {
            product_id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
          },
        ];
      }
      return prevCart;
    });
  };

  const calculateTotal = () =>
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const getItemQty = (productId) =>
    cart.find((item) => item.product_id === productId)?.quantity || 0;

  const handleSubmit = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      if (table.status === "occupied" && table.orders?.length > 0) {
        const activeOrderId = table.orders[0].id;

        await api.put(`/orders/${activeOrderId}/add-items`, {
          items: cart,
        });
      } else {
        await api.post("/orders", {
          table_id: table.id,
          items: cart,
        });
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error Detail:", error.response?.data);
      alert(
        "Gagal memproses pesanan: " +
          (error.response?.data?.message || "Terjadi kesalahan"),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[90vw] md:max-w-[85vw] lg:max-w-300 p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-6 bg-slate-900 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className={`${table?.status === "occupied" ? "bg-amber-500" : "bg-emerald-500"} p-3 rounded-xl shadow-lg`}
              >
                <UtensilsCrossed className="h-6 w-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-black tracking-tight">
                  {table?.status === "occupied"
                    ? "Tambah Pesanan"
                    : "Buka Pesanan Baru"}
                </DialogTitle>
                <p className="text-slate-400 text-sm font-medium">
                  Meja {table?.table_number} • Status:{" "}
                  {table?.status === "occupied" ? "Aktif" : "Baru"}
                </p>
              </div>
            </div>
            <Badge
              variant="secondary"
              className="bg-slate-800 text-slate-300 border-slate-700 px-4 py-1 text-sm"
            >
              {products.length} Menu Tersedia
            </Badge>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-12 h-162.5 bg-white">
          <div className="md:col-span-8 p-8 overflow-hidden flex flex-col">
            <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-1.5 bg-emerald-500 rounded-full"></div>
              <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">
                Katalog Menu
              </h3>
            </div>

            <ScrollArea className="grow pr-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex justify-between items-center p-5 border border-slate-100 rounded-2xl hover:border-emerald-200 hover:bg-emerald-50/30 transition-all group shadow-sm hover:shadow-md"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-slate-800 text-lg group-hover:text-emerald-700 transition-colors">
                        {product.name}
                      </span>
                      <span className="text-emerald-600 font-black">
                        Rp {product.price.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 bg-white border border-slate-200 p-1.5 rounded-2xl shadow-sm">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-9 w-9 rounded-xl hover:bg-rose-50 hover:text-rose-500 transition-colors"
                        onClick={() => updateCart(product, -1)}
                      >
                        <Minus className="h-5 w-5" />
                      </Button>
                      <span className="w-8 text-center font-black text-slate-800 text-lg">
                        {getItemQty(product.id)}
                      </span>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-9 w-9 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                        onClick={() => updateCart(product, 1)}
                      >
                        <Plus className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="md:col-span-4 bg-slate-50 p-8 flex flex-col border-l border-slate-200">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-slate-200 p-2 rounded-lg">
                <ShoppingCart className="h-5 w-5 text-slate-600" />
              </div>
              <h3 className="font-black text-slate-700 uppercase tracking-widest text-sm">
                Ringkasan Order
              </h3>
            </div>

            <ScrollArea className="grow mb-6">
              <div className="space-y-5">
                {cart.map((item) => (
                  <div
                    key={item.product_id}
                    className="flex justify-between items-start animate-in fade-in slide-in-from-right-4 duration-300"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-bold text-slate-800 italic">
                        {item.name}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {item.quantity} Unit x Rp {item.price.toLocaleString()}
                      </span>
                    </div>
                    <span className="text-sm font-black text-slate-900">
                      Rp {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
                {cart.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-24 text-slate-300">
                    <div className="bg-slate-100 p-6 rounded-full mb-4">
                      <ShoppingCart className="h-12 w-12 opacity-20" />
                    </div>
                    <p className="text-sm font-bold italic tracking-tighter uppercase opacity-40">
                      Keranjang Kosong
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="mt-auto space-y-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">
                  Total Estimasi
                </span>
                <span className="text-3xl font-black text-emerald-600 tracking-tighter">
                  Rp {calculateTotal().toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <Button
                  onClick={handleSubmit}
                  disabled={loading || cart.length === 0}
                  className={`h-14 ${table?.status === "occupied" ? "bg-amber-600 hover:bg-amber-700 shadow-amber-200" : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200"} text-white font-black text-lg rounded-2xl shadow-xl transition-all active:scale-95 disabled:opacity-50`}
                >
                  {loading
                    ? "MENGIRIM..."
                    : table?.status === "occupied"
                      ? "UPDATE PESANAN"
                      : "KONFIRMASI PESANAN"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={onClose}
                  className="h-10 text-slate-400 hover:text-rose-500 font-bold uppercase text-[10px] tracking-widest"
                >
                  Batalkan Transaksi
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
