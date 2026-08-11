from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import FRONTEND_URL
from app.routers import perfiles, espacios, areas_comunes, libros, bitacora

app = FastAPI(
    title="Learning Commons API",
    description="Backend del sistema de biblioteca universitaria",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(perfiles.router)
app.include_router(espacios.router)
app.include_router(areas_comunes.router)
app.include_router(libros.router)
app.include_router(bitacora.router)


@app.get("/")
def root():
    return {"status": "ok", "mensaje": "Learning Commons API corriendo"}
