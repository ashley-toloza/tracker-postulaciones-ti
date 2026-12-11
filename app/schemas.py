from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

ApplicationStatus = Literal[
    "postulado",
    "entrevista_rrhh",
    "prueba_tecnica",
    "oferta",
    "cerrado",
]


# --- Usuarios y Autenticación ---
class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=120)
    password: str = Field(..., min_length=8, max_length=128)


class UserResponse(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    is_admin: bool = False
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# --- Postulaciones ---
class JobApplicationCreate(BaseModel):
    company: str = Field(..., min_length=1, max_length=150)
    role: str = Field(..., min_length=1, max_length=150)
    status: ApplicationStatus = "postulado"
    job_url: Optional[str] = Field(default=None, max_length=500)
    notes: Optional[str] = None


class JobApplicationUpdate(BaseModel):
    company: Optional[str] = Field(default=None, min_length=1, max_length=150)
    role: Optional[str] = Field(default=None, min_length=1, max_length=150)
    status: Optional[ApplicationStatus] = None
    job_url: Optional[str] = Field(default=None, max_length=500)
    notes: Optional[str] = None


class JobApplicationResponse(BaseModel):
    id: int
    owner_id: int
    company: str
    role: str
    status: str
    job_url: Optional[str]
    notes: Optional[str]
    applied_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class FunnelStatsResponse(BaseModel):
    total_applications: int
    active_applications: int
    response_rate_percent: float
    by_status: dict[str, int]
    top_tags: list[dict[str, int | str]]


# --- Banco de Estudio y Etiquetas (N:M) ---
class TagResponse(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)


class StudyQuestionCreate(BaseModel):
    prompt: str = Field(..., min_length=5)
    answer_notes: Optional[str] = None
    job_application_id: Optional[int] = None
    tags: list[str] = Field(default_factory=list, max_length=15)


class StudyQuestionUpdate(BaseModel):
    prompt: Optional[str] = Field(default=None, min_length=5)
    answer_notes: Optional[str] = None
    job_application_id: Optional[int] = None
    tags: Optional[list[str]] = Field(default=None, max_length=15)


class StudyQuestionResponse(BaseModel):
    id: int
    owner_id: int
    job_application_id: Optional[int]
    prompt: str
    answer_notes: Optional[str]
    created_at: datetime
    tags: list[TagResponse]

    model_config = ConfigDict(from_attributes=True)