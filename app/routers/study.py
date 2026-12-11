from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import JobApplication, StudyQuestion, Tag, User
from app.schemas import StudyQuestionCreate, StudyQuestionResponse, StudyQuestionUpdate
from app.security import get_current_user

router = APIRouter(prefix="/study/questions", tags=["Banco de Estudio"])


def _resolve_tags(raw_tags: list[str], db: Session) -> list[Tag]:
    """Normaliza nombres de etiquetas, reutiliza existentes y crea las faltantes."""
    resolved: list[Tag] = []
    seen_names: set[str] = set()

    for raw in raw_tags:
        clean_name = raw.strip().lower()
        if not clean_name or clean_name in seen_names:
            continue
        seen_names.add(clean_name)

        existing_tag = db.scalar(select(Tag).where(Tag.name == clean_name))
        if existing_tag is not None:
            resolved.append(existing_tag)
        else:
            new_tag = Tag(name=clean_name)
            db.add(new_tag)
            db.flush()  # Asigna ID a new_tag antes de asociarlo en la tabla intermedia
            resolved.append(new_tag)

    return resolved


def _validate_job_ownership(job_application_id: Optional[int], user_id: int, db: Session) -> None:
    """Si se vincula una postulación, comprueba que exista y pertenezca al usuario."""
    if job_application_id is None:
        return

    job = db.scalar(
        select(JobApplication).where(
            JobApplication.id == job_application_id,
            JobApplication.owner_id == user_id,
        )
    )
    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="La postulación vinculada no existe o no pertenece al usuario",
        )


def _get_user_question_or_404(question_id: int, user_id: int, db: Session) -> StudyQuestion:
    """Obtiene una pregunta del usuario cargando sus etiquetas."""
    question = db.scalar(
        select(StudyQuestion)
        .options(selectinload(StudyQuestion.tags))
        .where(
            StudyQuestion.id == question_id,
            StudyQuestion.owner_id == user_id,
        )
    )
    if question is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pregunta no encontrada",
        )
    return question


@router.post("", response_model=StudyQuestionResponse, status_code=status.HTTP_201_CREATED)
def create_study_question(
    payload: StudyQuestionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StudyQuestion:
    """Crea una pregunta técnica con etiquetas normalizadas (relación N:M)."""
    _validate_job_ownership(payload.job_application_id, current_user.id, db)

    question = StudyQuestion(
        owner_id=current_user.id,
        job_application_id=payload.job_application_id,
        prompt=payload.prompt.strip(),
        answer_notes=payload.answer_notes,
        tags=_resolve_tags(payload.tags, db),
    )
    db.add(question)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya registraste esa misma pregunta en tu banco de estudio",
        )

    return _get_user_question_or_404(question.id, current_user.id, db)


@router.get("", response_model=list[StudyQuestionResponse])
def list_study_questions(
    tag: Optional[str] = Query(default=None, description="Filtra por nombre de etiqueta"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[StudyQuestion]:
    """Lista las preguntas del usuario, opcionalmente filtradas por etiqueta."""
    stmt = (
        select(StudyQuestion)
        .options(selectinload(StudyQuestion.tags))
        .where(StudyQuestion.owner_id == current_user.id)
    )
    if tag is not None and tag.strip():
        clean_tag = tag.strip().lower()
        stmt = stmt.join(StudyQuestion.tags).where(Tag.name == clean_tag)

    stmt = stmt.order_by(StudyQuestion.created_at.desc())
    return list(db.scalars(stmt).unique().all())


@router.patch("/{question_id}", response_model=StudyQuestionResponse)
def update_study_question(
    question_id: int,
    payload: StudyQuestionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StudyQuestion:
    """Actualiza una pregunta, sus notas o su conjunto de etiquetas."""
    question = _get_user_question_or_404(question_id, current_user.id, db)
    updates = payload.model_dump(exclude_unset=True)

    if "job_application_id" in updates:
        _validate_job_ownership(updates["job_application_id"], current_user.id, db)
        question.job_application_id = updates["job_application_id"]

    if "prompt" in updates and updates["prompt"] is not None:
        question.prompt = updates["prompt"].strip()

    if "answer_notes" in updates:
        question.answer_notes = updates["answer_notes"]

    if "tags" in updates and updates["tags"] is not None:
        question.tags = _resolve_tags(updates["tags"], db)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe otra pregunta idéntica en tu banco de estudio",
        )

    return _get_user_question_or_404(question.id, current_user.id, db)


@router.delete("/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_study_question(
    question_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    """Elimina una pregunta del banco de estudio del usuario."""
    question = _get_user_question_or_404(question_id, current_user.id, db)
    db.delete(question)
    db.commit()