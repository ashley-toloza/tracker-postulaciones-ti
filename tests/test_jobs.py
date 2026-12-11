def test_job_crud_stats_and_study_tags(client, auth_headers):
    create_job = client.post(
        "/jobs",
        headers=auth_headers,
        json={
            "company": "Empresa Tech Chile",
            "role": "Backend Python Junior",
            "status": "prueba_tecnica",
            "notes": "Enfoque en FastAPI y SQL",
        },
    )
    assert create_job.status_code == 201
    job_id = create_job.json()["id"]

    list_jobs = client.get("/jobs", headers=auth_headers)
    assert list_jobs.status_code == 200
    assert len(list_jobs.json()) == 1

    # Crear pregunta vinculada a la postulación con etiquetas normalizadas
    create_q = client.post(
        "/study/questions",
        headers=auth_headers,
        json={
            "prompt": "Explica la diferencia entre selectinload y joinedload en SQLAlchemy",
            "answer_notes": "Evitan problemas N+1 según cómo se cargan colecciones",
            "job_application_id": job_id,
            "tags": ["Python", "SQL", "python"],
        },
    )
    assert create_q.status_code == 201
    tag_names = {t["name"] for t in create_q.json()["tags"]}
    assert tag_names == {"python", "sql"}

    # Filtrar preguntas por etiqueta
    filtered_q = client.get(
        "/study/questions", params={"tag": "sql"}, headers=auth_headers
    )
    assert filtered_q.status_code == 200
    assert len(filtered_q.json()) == 1

    # Revisar estadísticas del embudo
    stats = client.get("/jobs/stats", headers=auth_headers)
    assert stats.status_code == 200
    stats_data = stats.json()
    assert stats_data["total_applications"] == 1
    assert stats_data["active_applications"] == 1
    assert stats_data["response_rate_percent"] == 100.0
    assert stats_data["top_tags"][0]["tag"] in {"python", "sql"}

    # Borrar postulación
    delete_job = client.delete(f"/jobs/{job_id}", headers=auth_headers)
    assert delete_job.status_code == 204