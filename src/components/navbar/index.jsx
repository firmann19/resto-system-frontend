import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  LogOut,
  LayoutDashboard,
  ClipboardList,
  Utensils,
  UserCircle,
} from "lucide-react";
import { logout } from "@/store/authslice";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md px-6 py-3">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => navigate("/dashboard")}
        >
          <div className="bg-slate-900 text-white p-2 rounded-xl transition-transform group-hover:scale-110 shadow-lg shadow-slate-200">
            <Utensils className="h-5 w-5" />
          </div>
          <span className="font-black text-xl tracking-tighter text-slate-800">
            RESTO<span className="text-emerald-600">APP</span>
          </span>
        </div>

        <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-2xl gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/dashboard")}
            className={cn(
              "rounded-xl px-4 font-bold transition-all",
              isActive("/dashboard")
                ? "bg-white shadow-sm text-emerald-600"
                : "text-slate-500 hover:text-slate-800",
            )}
          >
            <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/orders")}
            className={cn(
              "rounded-xl px-4 font-bold transition-all",
              isActive("/orders")
                ? "bg-white shadow-sm text-emerald-600"
                : "text-slate-500 hover:text-slate-800",
            )}
          >
            <ClipboardList className="mr-2 h-4 w-4" /> History
          </Button>

          {user?.role === "kasir" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/master-menu")}
              className={cn(
                "rounded-xl px-4 font-bold transition-all",
                isActive("/master-menu")
                  ? "bg-white shadow-sm text-emerald-600"
                  : "text-slate-500 hover:text-slate-800",
              )}
            >
              <Utensils className="mr-2 h-4 w-4" /> Menu
            </Button>
          )}
        </div>

        <div className="flex items-center gap-4 border-l pl-4 ml-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-black text-slate-800 leading-tight">
              {user?.name}
            </p>
            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
              {user?.role}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="h-9 w-9 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 border-2 border-white shadow-sm">
              <UserCircle className="h-6 w-6" />
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="h-9 w-9 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
