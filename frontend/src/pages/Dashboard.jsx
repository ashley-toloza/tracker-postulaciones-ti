import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import api from "../api/axiosConfig";

const STATUS_META = {
  postulado: {
    label: "Postulado",
    badge: "bg-slate-800/90 text-slate-200 border-slate-700",
    bar: "bg-indigo-500",
    dot: "bg-indigo-400",
  },
  entrevista_rrhh: {
    label: "Entrevista RRHH",
    badge: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    bar: "bg-sky-400",
    dot: "bg-sky-400",
  },
  prueba_tecnica: {
    label: "Prueba Técnica",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    bar: "bg-amber-400",
    dot: "bg-amber-400",
  },
  oferta: {
    label: "Oferta",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    bar: "bg-emerald-400",
    dot: "bg-emerald-400",
  },
  cerrado: {
    label: "Cerrado",
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    bar: "bg-rose-500",
    dot: "bg-rose-400",
  },
};

const STATUS_KEYS = Object.keys(STATUS_META);

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({
    total_applications: 0,
    active_applications: 0,
    response_rate_percent: 0,
    by_status: {},
    top_tags: [],
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Modal de creación / edición
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("postulado");
  const [jobUrl, setJobUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const [jobsRes, statsRes] = await Promise.all([
        api.get("/jobs", { params }),
        api.get("/jobs/stats"),
      ]);
      setJobs(jobsRes.data);
      setStats(statsRes.data);
    } catch {
      setError("No se pudieron cargar las postulaciones o métricas.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingJobId(null);
    setCompany("");
    setRole("");
    setStatus("postulado");
    setJobUrl("");
    setNotes("");
    setIsModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJobId(job.id);
    setCompany(job.company || "");
    setRole(job.role || "");
    setStatus(job.status || "postulado");
    setJobUrl(job.job_url || "");
    setNotes(job.notes || "");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingJobId(null);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;

    setSaving(true);
    setError("");

    const payload = {
      company: company.trim(),
      role: role.trim(),
      status,
      job_url: jobUrl.trim() || null,
      notes: notes.trim() || null,
    };

    try {
      if (editingJobId !== null) {
        await api.patch(`/jobs/${editingJobId}`, payload);
      } else {
        await api.post("/jobs", payload);
      }
      closeModal();
      await loadData();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Error al guardar la postulación."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (jobId, newStatus) => {
    setError("");
    try {
      await api.patch(`/jobs/${jobId}`, { status: newStatus });
      await loadData();
    } catch {
      setError("No se pudo actualizar el estado.");
    }
  };

  const handleDeleteJob = async (jobId) => {
    setError("");
    try {
      await api.delete(`/jobs/${jobId}`);
      setConfirmDeleteId(null);
      await loadData();
    } catch {
      setError("No se pudo eliminar la postulación.");
    }
  };

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (job) =>
        job.company?.toLowerCase().includes(q) ||
        job.role?.toLowerCase().includes(q) ||
        job.notes?.toLowerCase().includes(q)
    );
  }, [jobs, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Encabezado hero + botón primario */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full mb-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Pipeline profesional</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Panel de Postulaciones
          </h1>
          <p className="text-slate-400 text-sm">
            Visualiza tu embudo de selección, edita etapas y mantén el foco en tus procesos activos.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-cyan-500 active:scale-[0.99] text-white text-sm font-semibold shadow-lg shadow-indigo-950/60 transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva postulación</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm">
          {error}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800/90 hover:border-slate-700/90 rounded-2xl p-5 flex items-center justify-between transition">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Postulaciones
            </p>
            <p className="text-3xl font-bold text-white mt-1.5">
              {stats.total_applications}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-300 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800/90 hover:border-slate-700/90 rounded-2xl p-5 flex items-center justify-between transition">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Procesos Activos
            </p>
            <p className="text-3xl font-bold text-white mt-1.5">
              {stats.active_applications}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800/90 hover:border-slate-700/90 rounded-2xl p-5 flex items-center justify-between transition">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tasa de Avance
            </p>
            <p className="text-3xl font-bold text-white mt-1.5">
              {stats.response_rate_percent}%
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-300 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Embudo interactivo por etapa */}
      <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800/90 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-white">
            Embudo por etapa
          </h2>
          {statusFilter ? (
            <button
              type="button"
              onClick={() => setStatusFilter("")}
              className="text-xs font-medium text-indigo-300 hover:text-cyan-300 transition cursor-pointer"
            >
              Mostrar todas las etapas
            </button>
          ) : (
            <span className="text-xs text-slate-400">
              Selecciona una etapa para filtrar
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
          {STATUS_KEYS.map((key) => {
            const count = stats.by_status?.[key] ?? 0;
            const total = stats.total_applications || 1;
            const widthPct = Math.min(100, Math.round((count / total) * 100));
            const isSelected = statusFilter === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(isSelected ? "" : key)}
                className={`text-left rounded-xl p-3.5 border transition cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 border-indigo-500/80 ring-2 ring-indigo-500/20"
                    : "bg-slate-950/90 border-slate-800/80 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span className="truncate">{STATUS_META[key].label}</span>
                  <span className="font-bold text-slate-100 ml-1">{count}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800/90 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${STATUS_META[key].bar} transition-all duration-300`}
                    style={{
                      width: `${count > 0 ? Math.max(widthPct, 12) : 0}%`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Área principal ancho completo: buscador + grid de postulaciones */}
      <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800/90 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-semibold text-white">
              Mis postulaciones
            </h2>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700/80">
              {filteredJobs.length}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative group">
              <Search className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar empresa, rol o nota..."
                className="w-full sm:w-64 pl-10 pr-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 hover:border-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-200 hover:border-slate-700 focus:outline-none focus:border-indigo-500 transition"
            >
              <option value="">Todos los estados</option>
              {STATUS_KEYS.map((key) => (
                <option key={key} value={key}>
                  {STATUS_META[key].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-36 rounded-2xl bg-slate-950/70 border border-slate-800/60 animate-pulse"
              />
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="py-14 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40 px-4">
            <Briefcase className="w-7 h-7 text-slate-500 mx-auto mb-2.5" />
            <p className="text-sm font-medium text-slate-300">
              No encontramos postulaciones con estos criterios.
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Prueba limpiando el filtro o registra una nueva oportunidad laboral.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Crear postulación</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredJobs.map((job) => {
              const meta =
                STATUS_META[job.status] || STATUS_META.postulado;

              return (
                <div
                  key={job.id}
                  className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800/90 hover:border-slate-700 flex flex-col justify-between gap-4 transition group"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-white text-base leading-snug truncate">
                          {job.role}
                        </h3>
                        <p className="text-sm text-slate-400 flex items-center gap-1.5 mt-0.5 truncate">
                          <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate">{job.company}</span>
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border shrink-0 ${meta.badge}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                    </div>

                    {job.notes && (
                      <p className="text-xs text-slate-400 bg-slate-900/75 border border-slate-800/70 rounded-xl p-3 leading-relaxed line-clamp-3">
                        {job.notes}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Estado de ${job.company}`}
                        value={job.status}
                        onChange={(e) =>
                          handleStatusChange(job.id, e.target.value)
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-slate-200 hover:border-slate-600 focus:outline-none focus:border-indigo-500 transition"
                      >
                        {STATUS_KEYS.map((key) => (
                          <option key={key} value={key}>
                            {STATUS_META[key].label}
                          </option>
                        ))}
                      </select>

                      {job.job_url && (
                        <a
                          href={job.job_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-xs font-medium text-indigo-300 transition"
                        >
                          <span>Oferta</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(job)}
                        title="Editar postulación"
                        className="p-2 rounded-xl text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 border border-transparent hover:border-indigo-500/25 transition cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {confirmDeleteId === job.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job.id)}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium transition cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(job.id)}
                          title="Eliminar"
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/25 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Crear / Editar Postulación */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-7 shadow-[0_25px_90px_-15px_rgba(0,0,0,0.9)] space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 flex items-center justify-center">
                  {editingJobId !== null ? (
                    <Edit3 className="w-4 h-4" />
                  ) : (
                    <Plus className="w-5 h-5" />
                  )}
                </span>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {editingJobId !== null
                      ? "Editar postulación"
                      : "Nueva postulación"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Completa los detalles del proceso de selección
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Cerrar modal"
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Empresa *
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Ej. Mercado Libre"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Cargo / Rol *
                  </label>
                  <input
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Ej. Fullstack Developer"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Estado del proceso
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  >
                    {STATUS_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {STATUS_META[key].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    URL de la oferta
                  </label>
                  <input
                    type="url"
                    value={jobUrl}
                    onChange={(e) => setJobUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Notas y contexto
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Stack requerido, reclutador, fechas o feedback..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium text-slate-200 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white text-sm font-semibold shadow-lg shadow-indigo-950/60 transition cursor-pointer"
                >
                  {saving
                    ? "Guardando..."
                    : editingJobId !== null
                    ? "Guardar cambios"
                    : "Crear postulación"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}