import { NavLink, useNavigate } from "react-router-dom";
import { BookOpen, Briefcase, LogOut, Shield, UserCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
      isActive
        ? "bg-indigo-600/90 text-white shadow-md shadow-indigo-950/60 border border-indigo-400/25"
        : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 border border-transparent"
    }`;

  return (
    <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 sm:gap-7 min-w-0">
          <NavLink
            to="/"
            className="flex items-center gap-2.5 font-bold text-white tracking-tight shrink-0 group"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/10 border border-indigo-400/25 text-indigo-300 flex items-center justify-center group-hover:border-indigo-400/45 transition">
              <Briefcase className="w-4 h-4" />
            </span>
            <span className="text-base whitespace-nowrap">Tracker TI</span>
          </NavLink>

          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1"
          >
            <NavLink to="/" end className={linkClass}>
              <Briefcase className="w-4 h-4 shrink-0" />
              <span>Postulaciones</span>
            </NavLink>

            <NavLink to="/study" className={linkClass}>
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Banco de Estudio</span>
            </NavLink>

            {isAdmin && (
              <NavLink to="/admin" className={linkClass}>
                <Shield className="w-4 h-4 shrink-0" />
                <span>Admin</span>
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {user && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800/90 text-xs">
              {isAdmin ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 whitespace-nowrap">
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                  <span>Admin</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-indigo-300 whitespace-nowrap">
                  <UserCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Cuenta postulante</span>
                </span>
              )}
              <span className="text-slate-600">·</span>
              <span className="text-slate-300 max-w-[180px] truncate">
                {user.full_name || user.email}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-rose-200 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/25 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}