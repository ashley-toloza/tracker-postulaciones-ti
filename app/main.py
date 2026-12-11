from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.database import Base, engine
from app import models  # noqa: F401 - Garantiza que los modelos se registren en Base.metadata
from app.routers import auth, jobs, study

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_INDEX = BASE_DIR / "frontend" / "index.html"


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


@app.get("/", include_in_schema=False)
def serve_frontend():
    """Sirve la interfaz web ligera ubicada en frontend/index.html."""
    if FRONTEND_INDEX.exists():
        return FileResponse(FRONTEND_INDEX)
    return {"message": "API activa. Crea frontend/index.html para ver la interfaz."}


@app.get("/health", tags=["Salud"])
def health_check() -> dict[str, str]:
    """Verifica que el servicio esté activo y respondiendo."""
    return {"status": "ok"}