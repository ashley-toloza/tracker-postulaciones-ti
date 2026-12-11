import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, login } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slowResponse, setSlowResponse] = useState(false);

  useEffect(() => {
    if (!submitting) {
      setSlowResponse(false);
      return;
    }

    const timer = setTimeout(() => {
      setSlowResponse(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, [submitting]);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    const cleanEmail = email.trim();
    setSubmitting(true);

    try {
      await register({
        full_name: fullName.trim(),
        email: cleanEmail,
        password,
      });

      if (typeof login === "function") {
        await login(cleanEmail, password);
      }

      navigate("/");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail[0]?.msg || "Revisa los datos ingresados."
          : "No se pudo completar el registro."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-10">
      <div className="pointer-events-none absolute -top-40 right-1/4 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-slate-900/75 backdrop-blur-xl border border-slate-800/90 shadow-[0_25px_90px_-20px_rgba(0,0,0,0.85)] overflow-hidden">
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60 border-r border-slate-800/80">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Nuevo espacio personal</span>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tight text-white leading-tight">
                Empieza a ordenar tu búsqueda laboral hoy.
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Crea tu cuenta en segundos y lleva un registro claro de empresas,
                roles, estados de proceso y preparación técnica.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Panel de postulaciones con filtros y métricas</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Notas técnicas vinculadas a ofertas o etiquetas</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Acceso inmediato tras registrarte</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800/70 text-xs text-slate-500">
            Contraseña mínima de 8 caracteres para proteger tu cuenta.
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-7">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-white whitespace-nowrap">
                Crear cuenta
              </h1>
              <p className="text-sm text-slate-400 truncate">
                Completa tus datos para comenzar
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm leading-relaxed">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="register-name"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
              >
                Nombre completo
              </label>
              <div className="relative group">
                <User className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                <input
                  id="register-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej. Camila Rojas"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 hover:border-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
              >
                Correo electrónico
              </label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                <input
                  id="register-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu-correo@ejemplo.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 hover:border-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="register-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Contraseña
                </label>
                <div className="relative group">
                  <Lock className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mín. 8 caracteres"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 hover:border-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className="text-slate-400 hover:text-slate-100 absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-slate-800/70 transition cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Confirmar clave
                </label>
                <div className="relative group">
                  <Lock className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                  <input
                    id="register-confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repite tu clave"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/90 border text-sm text-slate-100 placeholder:text-slate-500 hover:border-slate-700 focus:outline-none focus:ring-2 transition ${
                      passwordsMismatch
                        ? "border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20"
                        : passwordsMatch
                        ? "border-emerald-500/50 focus:border-emerald-500 focus:ring-emerald-500/20"
                        : "border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/25"
                    }`}
                  />
                </div>
                {passwordsMismatch && (
                  <p className="mt-1.5 text-xs text-rose-300">
                    Las contraseñas no coinciden.
                  </p>
                )}
                {passwordsMatch && (
                  <p className="mt-1.5 text-xs text-emerald-300">
                    Las contraseñas coinciden.
                  </p>
                )}
              </div>
            </div>

            {submitting && slowResponse && (
              <p className="text-xs text-indigo-300/90 bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-3 py-2">
                Creando tu espacio... si el servidor está despertando, puede tardar unos segundos.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-3 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-cyan-500 active:scale-[0.99] disabled:opacity-50 text-white text-sm font-semibold shadow-lg shadow-indigo-950/60 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>{submitting ? "Creando cuenta..." : "Crear cuenta"}</span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-sm text-slate-400">
            ¿Ya tienes una cuenta?{" "}
            <Link
              to="/login"
              className="text-indigo-400 hover:text-cyan-300 font-semibold transition"
            >
              Inicia sesión aquí
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}