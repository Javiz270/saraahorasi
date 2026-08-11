# Proyecto: Learning Commons — Sistema de Biblioteca Universitaria

Proyecto de la materia **Integradora**, quinto cuatrimestre. No es proyecto profesional/laboral.
Entrega: 2-3 días desde que se inició la planeación.

---

## 1. Requisitos del profesor

- Fullstack: **React** (frontend, archivos `.jsx`), **Supabase** (base de datos + auth),
  **FastAPI / Python** (backend), y uso de **al menos una API externa**.
- Diseño visual de alto nivel: animaciones al hacer scroll, estilo **Apple** y **Sensata**
  (secciones con texto + imagen alternados, reveals al scrollear).
- HTML semántico.
- Navbar con: **Inicio, Quiénes somos, Dudas, Login, Registrarse, Ver cubículos**.
- No requiere complejidad de nivel profesional (sin RLS extremo, sin arquitectura enterprise).

---

## 2. Decisión de herramientas (ya tomada)

- **No se usó Lovable ni otra IA de frontend/backend separada.** Todo el proyecto (backend +
  frontend) se está construyendo directamente en conversación con Claude, generando archivos
  reales (no solo sugerencias), porque:
  - La base de datos ya se armó a mano en Supabase (el valor de "generar DB automático" de
    Lovable ya no aplicaba).
  - Evita fricción de copiar/pegar entre dos IAs distintas bajo presión de tiempo.
- **Framer Motion** se usará para animaciones (librería npm normal, no un "skill").
- Se usa el skill interno de diseño frontend de Claude (no `ui-ux-pro-max-skill`, que es
  exclusivo de Claude Code / terminal y no aplica en este chat).
- **API externa elegida: Google Books API** (búsqueda de libros por título/ISBN, sin necesidad
  de key para uso básico).
- Auth: **email/contraseña + Google Auth (OAuth)**, ambos vía Supabase Auth (pedido explícito
  del profesor).

---

## 3. Cómo funciona el sistema real (Learning Commons)

Es un sistema **operado por la bibliotecaria**, no de autoservicio total del estudiante.
El estudiante casi no interactúa directo con las reservas — llega físicamente con la
bibliotecaria y ella opera el sistema.

### Espacios físicos
- **5 cubículos**, nombrados como continentes: América, África, Asia, Europa, Oceanía.
- **2 salones de idiomas**: Japonés, Alemán.
- **1 sala de conferencias**.
- **28 computadoras** (Chromebooks), numeradas.
- **Áreas comunes**: sala de espera/relax + zona de silencio (unificadas en el sistema como
  un solo concepto "área común").
- **Libros** (vía catálogo local + Google Books API).

### Flujo: cubículos / salones de idioma / sala de conferencias / computadoras
Todos comparten el mismo patrón ("ocupar / liberar", **walk-in, sin reservar hora futura**):
1. Estudiante llega con la bibliotecaria.
2. Si hay espacio disponible, la bibliotecaria lo selecciona.
3. Pide la **matrícula** (formato: 4 dígitos, ej. `0000`).
4. Con la matrícula, se **autocompletan**: nombre, carrera, grado, grupo, idioma.
5. Se captura el **servicio usado** (y idioma si aplica, ej. práctica de inglés/francés/
   japonés/alemán).
6. Para computadoras: la bibliotecaria **elige el número específico** (1-28), no es automático.
7. Queda "ocupado" hasta que el estudiante regresa con la bibliotecaria y ella da **"liberar"**.

### Flujo: áreas comunes
1. Estudiante avisa que va a estar en áreas comunes.
2. Bibliotecaria selecciona "área común", escribe matrícula, se autocompletan datos.
3. Da clic en "usar" → el estudiante queda registrado como "dentro".
4. Cuando el estudiante sale, la bibliotecaria lo marca como "salió".

### Flujo: préstamo de libros
1. Estudiante lleva el libro físico con la bibliotecaria.
2. Bibliotecaria busca el libro (usa **Google Books API** para ver info, y el catálogo local
   para ver cuántas copias hay y a quién se le ha prestado antes).
3. Escribe la matrícula del estudiante → se autocompletan datos (nombre, carrera, grado,
   grupo, idioma) y el "servicio" queda como "préstamo de libro".
4. Da clic en "prestar libro" → se asigna el préstamo, se descuenta una copia disponible.
5. Al devolver, se marca como devuelto y se regresa la copia disponible (esto ya está
   automatizado con un trigger en la base de datos).

---

## 4. Roles y permisos

- **Estudiante**: solo lectura de su propio historial — libros prestados/devueltos/vencidos,
  cubículos que ha usado y cuántas veces, veces que usó áreas comunes. No opera el sistema
  directamente (la bibliotecaria lo hace por él).
- **Bibliotecaria**: opera todo — ocupar/liberar espacios y computadoras, marcar entrada/salida
  de áreas comunes, prestar/devolver libros, ver bitácora del día (todo lo que pasó hoy: quién
  usó qué, libros prestados/devueltos).
- **Admin**: todos los permisos de bibliotecaria + gestión de usuarios (dar de alta, cambiar
  roles).

---

## 5. Base de datos (Supabase) — YA TERMINADA

Archivo entregado: `supabase_schema.sql` (ya ejecutado por el usuario en su proyecto real
de Supabase).

**Tablas:** `perfiles`, `espacios`, `ocupaciones`, `areas_comunes_uso`, `libros`, `prestamos`, `faqs`.

**Triggers:**
- Al registrarse un usuario (Auth) → se crea automáticamente su fila en `perfiles`.
- Al insertar un préstamo → se descuenta `copias_disponibles`.
- Al marcar `fecha_devolucion` en un préstamo → se regresa la copia y el estado pasa a "devuelto".

**Vistas:**
- `vista_espacios_disponibles` — disponibilidad en tiempo real.
- `vista_bitacora_hoy` — todo lo que pasó hoy (espacios + áreas comunes + préstamos).
- `vista_historial_estudiante` — conteos por estudiante para su panel personal.

**Constraints clave:**
- Un espacio no se puede ocupar dos veces al mismo tiempo (índice único parcial).
- Un estudiante no puede estar dos veces "dentro" de áreas comunes al mismo tiempo.
- Matrícula validada con regex de 4 dígitos.
- `idioma` limitado a: inglés, francés, japonés, alemán.

**RLS:** básico — bibliotecaria/admin acceso total, estudiante solo ve lo propio, catálogo de
libros/espacios/faqs es público de lectura. Sin políticas complejas (a propósito, nivel
universidad).

**Usuarios de prueba:** se crean manualmente desde Supabase Auth → Authentication → Add user
(no por SQL directo), y luego se actualiza su fila en `perfiles` con matrícula/rol reales
(instrucciones exactas al final del archivo `supabase_schema.sql`).

---

## 6. Backend (FastAPI) — YA TERMINADO

Entregado como `learning-commons-backend.zip`. Probado: la app importa sin errores y registra
las rutas correctamente.

**Estructura:**
```
backend/
├── app/
│   ├── main.py              # arranca FastAPI, junta los routers, CORS
│   ├── core/
│   │   ├── config.py        # cliente Supabase (usa service_role key) + env vars
│   │   └── security.py      # valida el JWT del usuario y su rol (get_current_user, requiere_rol)
│   └── routers/
│       ├── perfiles.py      # /perfiles/me, /buscar/{matricula}, /historial/{id}, admin: listar/cambiar rol
│       ├── espacios.py      # /espacios/ (listar), /ocupar, /liberar/{id}
│       ├── areas_comunes.py # /areas-comunes/dentro, /entrar, /salir/{id}
│       ├── libros.py        # /libros/buscar-externo (Google Books), CRUD local, /prestar, /devolver/{id}
│       └── bitacora.py      # /bitacora/hoy
├── requirements.txt
├── .env.example
└── README.md                # instrucciones de instalación + tabla de endpoints
```

**Cómo se autentica:** el frontend hace login con `supabase-js`, obtiene un `access_token`, y
lo manda en cada petición como header `Authorization: Bearer <token>`. El backend valida ese
token contra Supabase y checa el rol en la tabla `perfiles` (no depende solo de RLS).

**Pendiente del lado del usuario:** correr `pip install -r requirements.txt`, llenar `.env`
con sus credenciales reales de Supabase (`SUPABASE_URL`, `SUPABASE_SERVICE_KEY`), y confirmar
que `uvicorn app.main:app --reload` funciona contra su base de datos real.

---

## 7. Frontend (React) — PENDIENTE, no iniciado

Esto es lo que falta por construir en la siguiente conversación:

- Proyecto Vite + React, archivos `.jsx`.
- Navbar: Inicio, Quiénes somos, Dudas, Login, Registrarse, Ver cubículos.
- Landing con animaciones al scroll (Framer Motion), estilo Apple/Sensata: secciones con
  texto + imagen alternados, reveals progresivos.
- HTML semántico (`<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).
- Login/registro conectado a Supabase Auth (email/pass + Google OAuth), captura de matrícula
  obligatoria al registrarse (error si ya existe).
- Vista "Ver cubículos" (catálogo público de espacios con disponibilidad).
- Panel de bibliotecaria: ocupar/liberar espacios y computadoras, entrar/salir áreas comunes,
  buscar/prestar/devolver libros (con integración a Google Books desde el backend), bitácora
  del día.
- Panel de estudiante: su historial (préstamos, cubículos usados, veces en áreas comunes).
- Panel de admin: gestión de usuarios.
- Conectar todo contra los endpoints del backend ya entregado (ver tabla de endpoints en el
  README del backend).

---

## 8. Cómo retomar esto en otra conversación

Pega este archivo completo al inicio del chat nuevo y di algo como:
> "Aquí está el contexto completo de mi proyecto. Ya tengo la base de datos y el backend
> terminados (adjunto los archivos). Ahora sigue el frontend en React."

Adjunta también `supabase_schema.sql` y el zip del backend si quieres que Claude pueda
revisar el código exacto en vez de solo el resumen.
