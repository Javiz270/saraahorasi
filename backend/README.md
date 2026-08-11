# Learning Commons — Backend (FastAPI)

## 1. Instalar

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Edita `.env` con tus datos reales:
- `SUPABASE_URL` y `SUPABASE_SERVICE_KEY` → Supabase Dashboard → Project Settings → API
  (usa la **service_role key**, no la anon key — el backend actúa con permisos administrativos)
- `GOOGLE_BOOKS_API_KEY` → opcional, funciona sin ella para búsquedas básicas

## 3. Correr

```bash
uvicorn app.main:app --reload --port 8000
```

Docs interactivas (Swagger) en: http://localhost:8000/docs

## 4. Endpoints principales

| Método | Ruta                              | Rol requerido           | Qué hace |
|--------|-----------------------------------|--------------------------|----------|
| GET    | `/perfiles/me`                    | cualquiera logueado      | perfil propio |
| GET    | `/perfiles/buscar/{matricula}`    | bibliotecaria, admin     | autocompletar datos del estudiante |
| GET    | `/perfiles/historial/{id}`        | dueño, bibliotecaria, admin | veces que usó espacios/áreas/libros |
| GET    | `/espacios/`                      | público                  | catálogo + disponibilidad (incluye `ocupados`/`libres`) |
| GET    | `/espacios/{id}/ocupaciones-activas` | bibliotecaria, admin   | quién(es) tienen ocupado el espacio ahora (para liberar) |
| POST   | `/espacios/ocupar`                | bibliotecaria, admin      | ocupar cubículo/salón/sala/PC |
| POST   | `/espacios/liberar/{id}`          | bibliotecaria, admin      | liberar espacio |
| GET    | `/areas-comunes/disponibilidad`   | público                  | cupos libres del área de uso común (50) |
| GET    | `/areas-comunes/dentro`           | bibliotecaria, admin      | quién está dentro ahora |
| POST   | `/areas-comunes/entrar`           | bibliotecaria, admin      | registrar entrada |
| POST   | `/areas-comunes/salir/{id}`       | bibliotecaria, admin      | registrar salida |
| GET    | `/libros/buscar-externo?q=...`    | público                   | busca en Google Books |
| POST   | `/libros/`                        | bibliotecaria, admin      | dar de alta libro en catálogo local |
| GET    | `/libros/{id}/historial`          | bibliotecaria, admin      | a quiénes se le prestó antes |
| POST   | `/libros/prestar`                 | bibliotecaria, admin      | prestar libro |
| POST   | `/libros/devolver/{id}`           | bibliotecaria, admin      | marcar devuelto |
| GET    | `/bitacora/hoy`                   | bibliotecaria, admin      | todo lo que pasó hoy |

## 5. Cómo se autentica cada petición

El frontend hace login con `supabase-js` (email/pass o Google), obtiene un
`access_token`, y lo manda en cada petición al backend:

```js
fetch("http://localhost:8000/espacios/ocupar", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${session.access_token}`,
  },
  body: JSON.stringify({ espacio_id, matricula, servicio, idioma }),
});
```

El backend valida ese token contra Supabase y revisa el rol en la tabla
`perfiles` antes de dejar pasar la petición.

## 6. Estructura

```
backend/
├── app/
│   ├── main.py              # arranca FastAPI, junta los routers
│   ├── core/
│   │   ├── config.py        # cliente Supabase + variables de entorno
│   │   └── security.py      # valida token y rol del usuario
│   └── routers/
│       ├── perfiles.py
│       ├── espacios.py
│       ├── areas_comunes.py
│       ├── libros.py
│       └── bitacora.py
├── requirements.txt
└── .env.example
```
