# Tracker de Postulaciones TI y Banco de Estudio

Aplicación web full-stack y API REST desarrollada con **FastAPI**, **SQLAlchemy 2.0** y **React + Tailwind CSS** para gestionar procesos de selección en tecnología, visualizar métricas de conversión por etapa y organizar un banco de preguntas técnicas etiquetadas.

- **Demo en producción:** [Ver aplicación en Render](https://tracker-postulaciones-ti.onrender.com/login) *(plan gratuito de Render: puede tardar ~30s en despertar)*
- **Documentación interactiva:** [Ver Swagger UI (/docs)](https://tracker-postulaciones-ti.onrender.com/docs)

---

## Características principales

- **Autenticación y seguridad con JWT:** Registro de usuarios con inicio de sesión automático, login con tokens Bearer, consulta de perfil y flujo de recuperación/restablecimiento de contraseña integrado en la interfaz.
- **Control de acceso basado en roles (RBAC):** Soporte para cuentas administradoras (`is_admin`) configuradas mediante variable de entorno (`ADMIN_EMAIL`), con panel de administración en React y endpoints protegidos para listar y eliminar usuarios (con autoprotección de la cuenta activa y confirmación previa).
- **Gestión de postulaciones laborales:** CRUD completo por usuario con seguimiento de empresa, cargo, enlace a la oferta, notas, edición mediante modal, búsqueda textual y etapas del proceso (`postulado`, `entrevista_rrhh`, `prueba_tecnica`, `oferta`, `cerrado`).
- **Métricas de embudo (Funnel Stats):** Cálculo automático de totales, conteo por etapa interactivo para filtrar y tasas de avance/conversión.
- **Banco de estudio técnico:** Registro y edición de preguntas técnicas con notas de respuesta, vinculación opcional a una postulación, relación muchos-a-muchos (N:M) con etiquetas (`tags`) para filtrar por tema y **modo repaso** para ocultar/revelar respuestas.
- **Frontend integrado en React:** Interfaz SPA construida con React, React Router, Axios, Lucide React y Tailwind CSS, enfocada en usabilidad, estados de carga y navegación fluida.
- **Integración continua (CI) y despliegue:** Suite de pruebas automatizadas con `pytest` ejecutada en GitHub Actions y despliegue continuo en Render.

---

## Arquitectura y stack tecnológico

El proyecto unifica backend y frontend bajo un mismo servicio web: **FastAPI** expone los endpoints REST (`/auth`, `/jobs`, `/study`, `/health`) y sirve los archivos estáticos compilados de **React/Vite** (`frontend/dist`), conectándose a **PostgreSQL** en producción y a **SQLite** en desarrollo/pruebas locales.

- **Backend:** Python 3.14, FastAPI, Uvicorn, Pydantic v2, Pydantic Settings
- **Base de datos y ORM:** SQLAlchemy 2.0, PostgreSQL (`psycopg[binary]`) en producción y SQLite en desarrollo/tests
- **Seguridad:** PyJWT, Passlib / Bcrypt, OAuth2 Password Bearer
- **Frontend:** React, React Router, Axios, Lucide React, Tailwind CSS, Vite
- **Testing y CI/CD:** Pytest, HTTPX, GitHub Actions, Render

---

## Estructura del proyecto

```text
tracker-postulaciones-ti/
├── .github/
│   └── workflows/          # Pipeline de CI con pytest
├── app/
│   ├── routers/
│   │   ├── auth.py         # Registro, login, recuperación de clave y administración
│   │   ├── jobs.py         # CRUD de postulaciones y métricas de embudo
│   │   └── study.py        # Banco de preguntas técnicas y etiquetas
│   ├── config.py           # Configuración y variables de entorno
│   ├── database.py         # Conexión y sesión de SQLAlchemy
│   ├── main.py             # Punto de entrada FastAPI, salud y archivos estáticos
│   ├── models.py           # Modelos ORM (User, JobApplication, StudyQuestion, Tag)
│   ├── schemas.py          # Esquemas de validación Pydantic
│   └── security.py         # Hashing de contraseñas y generación/validación de JWT
├── frontend/
│   └── src/
│       ├── api/            # Configuración de cliente HTTP (Axios)
│       ├── components/     # Navbar, ProtectedRoute y componentes compartidos
│       ├── context/        # Contexto de autenticación y sesión (AuthContext)
│       ├── pages/          # Login, Register, Dashboard, StudyBank y AdminPanel
│       ├── App.jsx/        # Definición de rutas y estructura principal de la SPA
│       ├── pages/          # Login, Register, Dashboard, StudyBank y AdminPanel
││      ├── index.css       # Estilos base y configuración de Tailwind CSS
│       └── main.jsx        # Punto de entrada de React en el DOM

├── tests/                  # Pruebas automatizadas de integración
├── requirements.txt        # Dependencias del proyecto
└── README.md
```

---

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto (o configúralas en tu plataforma de despliegue) con las siguientes variables:

| Variable | Descripción | Ejemplo / Valor por defecto |
| :--- | :--- | :--- |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL o SQLite | `sqlite:///./tracker_dev.db` |
| `SECRET_KEY` | Clave secreta para firmar tokens JWT | `una_clave_secreta_larga_y_segura` |
| `ALGORITHM` | Algoritmo de firma JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Duración del token de acceso en minutos | `60` |
| `ADMIN_EMAIL` | Correo electrónico que recibirá permisos de administrador (`is_admin`) | `admin@ejemplo.com` |

---

## Instalación y ejecución en local

1. **Clonar el repositorio:**
   ```bash
   git clone git@github.com:ashley-toloza/tracker-postulaciones-ti.git
   cd tracker-postulaciones-ti
   ```

2. **Crear y activar un entorno virtual:**
   ```bash
   python -m venv .venv
   # En Linux / macOS:
   source .venv/bin/activate
   # En Windows (Git Bash):
   source .venv/Scripts/activate
   ```

3. **Instalar dependencias del backend:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz con al menos:
   ```env
   DATABASE_URL=sqlite:///./tracker_dev.db
   SECRET_KEY=cambia-esta-clave-en-produccion
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   ADMIN_EMAIL=tu-correo@ejemplo.com
   ```

5. **Levantar el servidor de desarrollo (Backend):**
   ```bash
   uvicorn app.main:app --reload
   ```
   La API quedará disponible en `http://127.0.0.1:8000` y la documentación Swagger en `http://127.0.0.1:8000/docs`.

6. **Instalar dependencias y ejecutar el frontend (React):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *(Para generar el build estático que sirve FastAPI en producción, ejecuta `npm run build` dentro de `frontend/`).*

---

## Ejecución de pruebas

Para correr la suite de pruebas automatizadas con `pytest`:

```bash
pytest -v
```

---

## Endpoints principales de la API

### Salud
- `GET /health` — Verificación del estado del servicio.

### Autenticación y Administración (`/auth`)
- `POST /auth/register` — Registro de nuevo usuario.
- `POST /auth/login` — Inicio de sesión y obtención de token JWT.
- `GET /auth/me` — Datos del usuario autenticado.
- `POST /auth/forgot-password` — Generación de token temporal de restablecimiento.
- `POST /auth/reset-password` — Actualización de contraseña mediante token.
- `GET /auth/admin/users` — Listado de usuarios registrados *(solo administradores)*.
- `DELETE /auth/admin/users/{user_id}` — Eliminación de un usuario por ID *(solo administradores)*.

### Postulaciones (`/jobs`)
- `POST /jobs` — Crear una nueva postulación.
- `GET /jobs` — Listar postulaciones del usuario (con filtros por estado o búsqueda).
- `GET /jobs/stats` — Obtener métricas y tasas de conversión del embudo.
- `GET /jobs/{job_id}` — Consultar el detalle de una postulación.
- `PATCH /jobs/{job_id}` — Actualizar estado, notas o datos de una postulación.
- `DELETE /jobs/{job_id}` — Eliminar una postulación.

### Banco de Estudio (`/study`)
- `POST /study/questions` — Crear una pregunta técnica con etiquetas (`tags`).
- `GET /study/questions` — Listar preguntas técnicas (con filtro por etiqueta o búsqueda).
- `PATCH /study/questions/{question_id}` — Editar enunciado, respuesta o etiquetas.
- `DELETE /study/questions/{question_id}` — Eliminar una pregunta técnica.

---

## Autor

Desarrollado por **Ashley Toloza** como proyecto full-stack de portafolio.