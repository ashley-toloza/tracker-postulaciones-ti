from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app


def _build_test_client() -> TestClient:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    testing_session_local = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = testing_session_local()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def test_register_login_and_me():
    client = _build_test_client()
    try:
        register_res = client.post(
            "/auth/register",
            json={
                "email": "ashley@example.com",
                "full_name": "Ashley Toloza",
                "password": "PasswordSeguro123",
            },
        )
        assert register_res.status_code == 201
        user_data = register_res.json()
        assert user_data["email"] == "ashley@example.com"
        assert "hashed_password" not in user_data

        # Correo duplicado debe devolver 409
        dup_res = client.post(
            "/auth/register",
            json={
                "email": "ashley@example.com",
                "full_name": "Ashley Toloza",
                "password": "PasswordSeguro123",
            },
        )
        assert dup_res.status_code == 409

        # Login con formulario OAuth2
        login_res = client.post(
            "/auth/login",
            data={
                "username": "ashley@example.com",
                "password": "PasswordSeguro123",
            },
        )
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
        assert token

        # Consultar perfil protegido con Bearer Token
        me_res = client.get(
            "/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert me_res.status_code == 200
        assert me_res.json()["full_name"] == "Ashley Toloza"
    finally:
        app.dependency_overrides.clear()


def test_protected_route_without_token_returns_401():
    client = _build_test_client()
    try:
        res = client.get("/auth/me")
        assert res.status_code == 401
    finally:
        app.dependency_overrides.clear()