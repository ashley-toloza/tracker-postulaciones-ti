import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import api from "../api/axiosConfig";

function parseTagsInput(rawText) {
  return rawText
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export default function StudyBank() {
  const [questions, setQuestions] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [tagFilter, setTagFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Modo estudio: controlar respuestas ocultas / reveladas
  const [studyModeHidden, setStudyModeHidden] = useState(false);
  const [revealedIds, setRevealedIds] = useState({});

  // Modal crear / editar pregunta
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [answerNotes, setAnswerNotes] = useState("");
  const [jobApplicationId, setJobApplicationId] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = tagFilter.trim() ? { tag: tagFilter.trim() } : {};
      const [questionsRes, jobsRes] = await Promise.all([
        api.get("/study/questions", { params }),
        api.get("/jobs"),
      ]);
      setQuestions(questionsRes.data);
      setJobs(jobsRes.data);
    } catch {
      setError("No se pudieron cargar las preguntas del banco de estudio.");
    } finally {
      setLoading(false);
    }
  }, [tagFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingId(null);
    setPrompt("");
    setAnswerNotes("");
    setJobApplicationId("");
    setTagsText("");
    setIsModalOpen(true);
  };

  const openEditModal = (q) => {
    setEditingId(q.id);
    setPrompt(q.prompt || "");
    setAnswerNotes(q.answer_notes || "");
    setJobApplicationId(
      q.job_application_id ? String(q.job_application_id) : ""
    );
    setTagsText((q.tags || []).map((t) => t.name).join(", "));
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setSubmitting(true);
    setError("");

    const payload = {
      prompt: prompt.trim(),
      answer_notes: answerNotes.trim() ? answerNotes.trim() : null,
      job_application_id: jobApplicationId ? Number(jobApplicationId) : null,
      tags: parseTagsInput(tagsText),
    };

    try {
      if (editingId !== null) {
        await api.patch(`/study/questions/${editingId}`, payload);
      } else {
        await api.post("/study/questions", payload);
      }
      closeModal();
      await loadData();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail[0]?.msg || "Revisa los campos de la pregunta."
          : "No se pudo guardar la pregunta."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (questionId) => {
    setError("");
    try {
      await api.delete(`/study/questions/${questionId}`);
      setConfirmDeleteId(null);
      await loadData();
    } catch {
      setError("No se pudo eliminar la pregunta.");
    }
  };

  const toggleAnswerVisibility = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const availableTags = useMemo(() => {
    const set = new Set();
    questions.forEach((q) => {
      (q.tags || []).forEach((t) => set.add(t.name));
    });
    return Array.from(set).slice(0, 12);
  }, [questions]);

  const jobMap = new Map(
    jobs.map((j) => [j.id, `${j.role} · ${j.company}`])
  );

  return (
    <div className="space-y-8">
      {/* Encabezado hero + acciones */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full mb-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Preparación técnica</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Banco de Estudio Técnico
          </h1>
          <p className="text-slate-400 text-sm">
            Organiza preguntas de entrevistas, practica en modo repaso y filtra por stack.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setStudyModeHidden((prev) => !prev);
              setRevealedIds({});
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition cursor-pointer ${
              studyModeHidden
                ? "bg-cyan-500/15 border-cyan-400/35 text-cyan-200"
                : "bg-slate-900/90 hover:bg-slate-800 border-slate-700/90 text-slate-200"
            }`}
          >
            {studyModeHidden ? (
              <>
                <Eye className="w-4 h-4" />
                <span>Mostrar respuestas</span>
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4" />
                <span>Modo repaso</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-cyan-500 active:scale-[0.99] text-white text-sm font-semibold shadow-lg shadow-indigo-950/60 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva pregunta</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm">
          {error}
        </div>
      )}

      {/* Barra de búsqueda + etiquetas rápidas */}
      <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800/90 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-semibold text-white">
              Tarjetas de estudio
            </h2>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700/80">
              {questions.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative group flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
              <input
                type="text"
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                placeholder="Filtrar por etiqueta..."
                className="w-full sm:w-64 pl-10 pr-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 hover:border-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
              />
            </div>
            {tagFilter && (
              <button
                type="button"
                onClick={() => setTagFilter("")}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {availableTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-500 mr-1">Etiquetas:</span>
            {availableTags.map((tag) => {
              const active = tagFilter.trim().toLowerCase() === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setTagFilter(active ? "" : tag)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border transition cursor-pointer ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-400"
                      : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-40 rounded-2xl bg-slate-950/70 border border-slate-800/60 animate-pulse"
              />
            ))}
          </div>
        ) : questions.length === 0 ? (
          <div className="py-14 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40 px-4">
            <BookOpen className="w-7 h-7 text-slate-500 mx-auto mb-2.5" />
            <p className="text-sm font-medium text-slate-300">
              No hay preguntas registradas con este filtro.
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Guarda conceptos clave, patrones o preguntas reales de tus entrevistas.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar pregunta</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {questions.map((q) => {
              const isHidden = studyModeHidden && !revealedIds[q.id];

              return (
                <div
                  key={q.id}
                  className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800/90 hover:border-slate-700 flex flex-col justify-between gap-4 transition"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-white leading-snug">
                        {q.prompt}
                      </h3>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(q)}
                          title="Editar"
                          className="p-2 rounded-xl text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 border border-transparent hover:border-indigo-500/25 transition cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {confirmDeleteId === q.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(q.id)}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium transition cursor-pointer"
                            >
                              Borrar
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
                            onClick={() => setConfirmDeleteId(q.id)}
                            title="Eliminar"
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/25 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {q.answer_notes &&
                      (isHidden ? (
                        <button
                          type="button"
                          onClick={() => toggleAnswerVisibility(q.id)}
                          className="w-full py-4 px-3 rounded-xl bg-slate-900/70 hover:bg-slate-900 border border-dashed border-slate-700/80 text-xs font-medium text-cyan-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Revelar respuesta para comprobar</span>
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-sm text-slate-300 whitespace-pre-line bg-slate-900/85 border border-slate-800/80 rounded-xl p-3.5 leading-relaxed">
                            {q.answer_notes}
                          </p>
                          {studyModeHidden && (
                            <button
                              type="button"
                              onClick={() => toggleAnswerVisibility(q.id)}
                              className="text-xs text-slate-400 hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <EyeOff className="w-3 h-3" />
                              <span>Ocultar respuesta</span>
                            </button>
                          )}
                        </div>
                      ))}
                  </div>

                  <div className="pt-3 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(q.tags || []).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTagFilter(t.name)}
                          className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25 transition cursor-pointer"
                        >
                          #{t.name}
                        </button>
                      ))}
                    </div>

                    {q.job_application_id &&
                      jobMap.get(q.job_application_id) && (
                        <span className="text-xs text-slate-400 truncate max-w-[220px]">
                          Oferta: {jobMap.get(q.job_application_id)}
                        </span>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Crear / Editar Pregunta */}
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
                  {editingId !== null ? (
                    <Edit3 className="w-4 h-4" />
                  ) : (
                    <Plus className="w-5 h-5" />
                  )}
                </span>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {editingId !== null
                      ? "Editar pregunta"
                      : "Nueva pregunta técnica"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Documenta el concepto y asócialo a etiquetas o una oferta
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Pregunta o reto técnico *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ej. ¿Cómo funcionan los índices compuestos en PostgreSQL?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Notas de respuesta / explicación
                </label>
                <textarea
                  rows={4}
                  value={answerNotes}
                  onChange={(e) => setAnswerNotes(e.target.value)}
                  placeholder="Puntos clave, complejidad, ejemplos..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Etiquetas (por coma)
                  </label>
                  <div className="relative">
                    <Tag className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={tagsText}
                      onChange={(e) => setTagsText(e.target.value)}
                      placeholder="sql, react, jwt"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Postulación asociada
                  </label>
                  <select
                    value={jobApplicationId}
                    onChange={(e) => setJobApplicationId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  >
                    <option value="">Sin postulación</option>
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.role} · {j.company}
                      </option>
                    ))}
                  </select>
                </div>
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
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white text-sm font-semibold shadow-lg shadow-indigo-950/60 transition cursor-pointer"
                >
                  {submitting
                    ? "Guardando..."
                    : editingId !== null
                    ? "Guardar cambios"
                    : "Guardar pregunta"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}