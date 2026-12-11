from collections import Counter
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import JobApplication, StudyQuestion, User
from app.schemas import (
    ApplicationStatus,
    FunnelStatsResponse,
    JobApplicationCreate,
    JobApplicationResponse,
    JobApplicationUpdate,
)
from app.security import get_current_user

router = APIRouter(prefix="/jobs", tags=["Postulaciones"])


def _get_user_job_or_404(job_id: int, user_id: int, db: Session) -> JobApplication:
    """Busca una postulación y verifica que pertenezca al usuario autenticado."""
    job = db.scalar(
        select(JobApplication).where(
            JobApplication.id == job_id,
            JobApplication.owner_id == user_id,
        )
    )
    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Postulación no encontrada",
        )
    return job


@router.post("", response_model=JobApplicationResponse, status_code=status.HTTP_201_CREATED)
def create_job_application(
    payload: JobApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JobApplication:
    """Crea una nueva postulación asociada al usuario actual."""
    job = JobApplication(
        owner_id=current_user.id,
        company=payload.company.strip(),
        role=payload.role.strip(),
        status=payload.status,
        job_url=payload.job_url.strip() if payload.job_url else None,
        notes=payload.notes,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.get("", response_model=list[JobApplicationResponse])
def list_job_applications(
    status_filter: Optional[ApplicationStatus] = Query(default=None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[JobApplication]:
    """Lista las postulaciones del usuario actual, opcionalmente filtradas por estado."""
    stmt = select(JobApplication).where(JobApplication.owner_id == current_user.id)
    if status_filter is not None:
        stmt = stmt.where(JobApplication.status == status_filter)
    stmt = stmt.order_by(JobApplication.updated_at.desc())
    return list(db.scalars(stmt).all())


@router.get("/stats", response_model=FunnelStatsResponse)
def get_funnel_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FunnelStatsResponse:
    """Calcula métricas del embudo de postulaciones y etiquetas más frecuentes."""
    jobs = list(
        db.scalars(
            select(JobApplication).where(JobApplication.owner_id == current_user.id)
        ).all()
    )

    total = len(jobs)
    by_status: dict[str, int] = {
        "postulado": 0,
        "entrevista_rrhh": 0,
        "prueba_tecnica": 0,
        "oferta": 0,
        "cerrado": 0,
    }
    for job in jobs:
        by_status[job.status] = by_status.get(job.status, 0) + 1

    active_count = sum(1 for job in jobs if job.status != "cerrado")
    progressed_count = sum(
        1 for job in jobs if job.status in {"entrevista_rrhh", "prueba_tecnica", "oferta"}
    )
    response_rate = round((progressed_count / total) * 100, 1) if total > 0 else 0.0

    questions = list(
        db.scalars(
            select(StudyQuestion)
            .options(selectinload(StudyQuestion.tags))
            .where(StudyQuestion.owner_id == current_user.id)
        ).all()
    )
    tag_counter: Counter[str] = Counter()
    for question in questions:
        for tag in question.tags:
            tag_counter[tag.name] += 1

    top_tags = [
        {"tag": name, "count": count}
        for name, count in tag_counter.most_common(5)
    ]

    return FunnelStatsResponse(
        total_applications=total,
        active_applications=active_count,
        response_rate_percent=response_rate,
        by_status=by_status,
        top_tags=top_tags,
    )


@router.get("/{job_id}", response_model=JobApplicationResponse)
def get_job_application(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JobApplication:
    """Obtiene el detalle de una postulación del usuario actual."""
    return _get_user_job_or_404(job_id=job_id, user_id=current_user.id, db=db)


@router.patch("/{job_id}", response_model=JobApplicationResponse)
def update_job_application(
    job_id: int,
    payload: JobApplicationUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JobApplication:
    """Actualiza campos parciales de una postulación existente."""
    job = _get_user_job_or_404(job_id=job_id, user_id=current_user.id, db=db)
    updates = payload.model_dump(exclude_unset=True)

    if "company" in updates and updates["company"] is not None:
        updates["company"] = updates["company"].strip()
    if "role" in updates and updates["role"] is not None:
        updates["role"] = updates["role"].strip()
    if "job_url" in updates and updates["job_url"] is not None:
        updates["job_url"] = updates["job_url"].strip()

    for field, value in updates.items():
        setattr(job, field, value)

    db.commit()
    db.refresh(job)
    return job


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job_application(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    """Elimina una postulación del usuario actual."""
    job = _get_user_job_or_404(job_id=job_id, user_id=current_user.id, db=db)
    db.delete(job)
    db.commit()