from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app import models  # noqa: F401 - Garantiza que los modelos se registren en Base.metadata
from app.database import Base, engine
from app.routers import auth, jobs, study

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST = BASE_DIR / "frontend" / "dist"
FRONTEND_ASSETS = FRONTEND_DIST / "assets"
FRONTEND_INDEX = FRONTEND_DIST / "index.html"

API_PREFIXES = ("auth", "jobs", "study", "health", "docs", "redoc", "openapi.json")


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Inicializa el esquema de base de datos al arrancar la aplicación."""
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Tracker de Postulaciones TI y Banco de Estudio",
    description="API REST para gestionar postulaciones laborales, métricas de embudo y preguntas técnicas.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(jobs.router)
app.include_router(study.router)

if FRONTEND_ASSETS.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_ASSETS), name="assets")


@app.get("/", include_in_schema=False)
def serve_frontend():
    """Sirve la aplicación React compilada en frontend/dist/index.html."""
    if FRONTEND_INDEX.exists():
        return FileResponse(FRONTEND_INDEX)
    return {
        "message": "API activa. Ejecuta 'npm run build' en frontend/ para generar frontend/dist."
    }


@app.get("/{full_path:path}", include_in_schema=False)
def serve_spa_fallback(full_path: str):
    """Permite que rutas de React Router carguen index.html al recargar."""
    normalized = full_path.lstrip("/")
    if normalized == API_PREFIXES or normalized.startswith(
        tuple(f"{prefix}/" for prefix in API_PREFIXES)
    ):
        raise HTTPException(status_code=404, detail="Not Found")

    if FRONTEND_INDEX.exists():
        return FileResponse(FRONTEND_INDEX)

    raise HTTPException(status_code=404, detail="Not Found")


@app.get("/health", tags=["Salud"])
def health_check() -> dict[str, str]:
    """Verifica que el servicio esté activo y respondiendo."""
    return {"status": "ok"}