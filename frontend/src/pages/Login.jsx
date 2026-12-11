import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import api from "../api/axiosConfig";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // "login" | "recovery"

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slowResponse, setSlowResponse] = useState(false);

  // Estados para recuperar y cambiar contraseña
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [recoveryInfo, setRecoveryInfo] = useState("");
  const [recoveryError, setRecoveryError] = useState("");
  const [requestingToken, setRequestingToken] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);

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

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate("/");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "No se pudo iniciar sesión. Verifica tu correo y contraseña."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setRecoveryError("");
    setRecoveryInfo("");
    setRequestingToken(true);

    try {
      const response = await api.post("/auth/forgot-password", {
        email: recoveryEmail.trim(),
      });
      const data = response.data || {};
      if (data.dev_reset_token) {
        setResetToken(data.dev_reset_token);
        setRecoveryInfo(
          data.message ||
            "Código de recuperación generado. Ingresa tu nueva contraseña abajo."
        );
      } else {
        setRecoveryInfo(
          data.message ||
            "Si el correo está registrado, se ha generado un código de restablecimiento."
        );
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      setRecoveryError(
        typeof detail === "string"
          ? detail
          : "No se pudo solicitar el restablecimiento."
      );
    } finally {
      setRequestingToken(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setRecoveryError("");
    setRecoveryInfo("");
    setResettingPassword(true);

    try {
      const response = await api.post("/auth/reset-password", {
        token: resetToken.trim(),
        new_password: newPassword,
      });
      setEmail(recoveryEmail.trim());
      setPassword("");
      setNewPassword("");
      setResetToken("");
      setMode("login");
      setError("");
      setRecoveryInfo(
        response.data?.message ||
          "Contraseña actualizada correctamente. Ya puedes iniciar sesión."
      );
    } catch (err) {
      const detail = err.response?.data?.detail;
      setRecoveryError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail[0]?.msg || "Revisa el código y la nueva contraseña."
          : "No se pudo actualizar la contraseña."
      );
    } finally {
      setResettingPassword(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-10">
      <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-slate-900/75 backdrop-blur-xl border border-slate-800/90 shadow-[0_25px_90px_-20px_rgba(0,0,0,0.85)] overflow-hidden">
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-950 border-r border-slate-800/80">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Plataforma Fullstack · FastAPI + React</span>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tight text-white leading-tight">
                Tu centro de mando para procesos TI.
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Centraliza cada postulación técnica, organiza tus notas de
                entrevista con etiquetas y controla el acceso de tu espacio de
                trabajo desde un solo lugar.
              </p>
            </div>

            <div className="space-y-3 pt-2 pb-4">
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Seguimiento claro de postulaciones y etapas</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Banco de preguntas técnicas filtrable por etiqueta</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Sesión protegida con JWT y control de roles</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800/70 flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Autenticación activa
            </span>
            <span className="text-slate-500">Tracker Postulaciones TI</span>
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center">
          {mode === "login" ? (
            <>
              <div className="flex items-center gap-3 mb-7">
                <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-white whitespace-nowrap">
                    Iniciar sesión
                  </h1>
                  <p className="text-sm text-slate-400 truncate">
                    Ingresa tus credenciales para continuar
                  </p>
                </div>
              </div>

              {recoveryInfo && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-sm leading-relaxed">
                  {recoveryInfo}
                </div>
              )}

              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm leading-relaxed">
                  {error}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                  >
                    Correo electrónico
                  </label>
                  <div className="relative group">
                    <Mail className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                    <input
                      id="login-email"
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

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
                    >
                      Contraseña
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setRecoveryError("");
                        setRecoveryInfo("");
                        setRecoveryEmail(email);
                        setMode("recovery");
                      }}
                      className="text-xs text-slate-400 hover:text-indigo-300 transition cursor-pointer"
                    >
                      Recuperar contraseña
                    </button>
                  </div>

                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 hover:border-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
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

                {submitting && slowResponse && (
                  <p className="text-xs text-indigo-300/90 bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-3 py-2">
                    Conectando con el servidor... si está en suspensión, puede
                    tardar unos segundos.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-3 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-cyan-500 active:scale-[0.99] disabled:opacity-50 text-white text-sm font-semibold shadow-lg shadow-indigo-950/60 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>{submitting ? "Ingresando..." : "Iniciar sesión"}</span>
                  {!submitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-sm text-slate-400">
                ¿Aún no tienes una cuenta?{" "}
                <Link
                  to="/register"
                  className="text-indigo-400 hover:text-cyan-300 font-semibold transition"
                >
                  Crear cuenta aquí
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 flex items-center justify-center shrink-0">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-xl font-bold tracking-tight text-white whitespace-nowrap">
                      Recuperar contraseña
                    </h1>
                    <p className="text-sm text-slate-400 truncate">
                      Genera un código y define tu nueva clave
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRecoveryError("");
                    setRecoveryInfo("");
                    setMode("login");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-100 px-2.5 py-1.5 rounded-lg hover:bg-slate-800/70 transition cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Volver</span>
                </button>
              </div>

              {recoveryError && (
                <div className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm leading-relaxed">
                  {recoveryError}
                </div>
              )}

              {recoveryInfo && (
                <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-sm leading-relaxed">
                  {recoveryInfo}
                </div>
              )}

              <form onSubmit={handleRequestToken} className="space-y-3 mb-5">
                <label
                  htmlFor="recovery-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Paso 1 · Correo de tu cuenta
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="recovery-email"
                      type="email"
                      required
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      placeholder="tu-correo@ejemplo.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={requestingToken}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-sm font-medium text-white transition cursor-pointer shrink-0"
                  >
                    {requestingToken ? "Generando..." : "Generar código"}
                  </button>
                </div>
              </form>

              <form
                onSubmit={handleResetPassword}
                className="space-y-3.5 pt-4 border-t border-slate-800/80"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Paso 2 · Código y nueva contraseña
                </p>

                <div>
                  <input
                    type="text"
                    required
                    minLength={10}
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Pega aquí el código de recuperación"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                  />
                </div>

                <div>
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Nueva contraseña (mínimo 8 caracteres)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={resettingPassword}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white text-sm font-semibold shadow-lg shadow-indigo-950/60 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>
                    {resettingPassword
                      ? "Actualizando..."
                      : "Guardar nueva contraseña"}
                  </span>
                  {!resettingPassword && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}