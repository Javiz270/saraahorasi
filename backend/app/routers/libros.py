import httpx
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from app.core.config import supabase, GOOGLE_BOOKS_API_KEY
from app.core.security import get_current_user, requiere_rol

router = APIRouter(prefix="/libros", tags=["Libros"])

GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes"


@router.get("/buscar-externo")
def buscar_en_google_books(q: str):
    """
    Busca en Google Books (para que la bibliotecaria vea info del libro
    antes de darlo de alta). No requiere login.
    """
    params = {"q": q}
    if GOOGLE_BOOKS_API_KEY:
        params["key"] = GOOGLE_BOOKS_API_KEY

    with httpx.Client(timeout=10) as client:
        resp = client.get(GOOGLE_BOOKS_URL, params=params)

    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail="Error consultando Google Books")

    items = resp.json().get("items", [])
    resultados = []
    for item in items[:10]:
        info = item.get("volumeInfo", {})
        identificadores = info.get("industryIdentifiers", [])
        isbn = next((i["identifier"] for i in identificadores if "ISBN" in i["type"]), None)
        resultados.append({
            "google_books_id": item.get("id"),
            "titulo": info.get("title", "Sin título"),
            "autor": ", ".join(info.get("authors", [])) or "Autor desconocido",
            "isbn": isbn,
            "portada_url": info.get("imageLinks", {}).get("thumbnail"),
        })
    return resultados


@router.get("/")
def listar_libros(busqueda: Optional[str] = None):
    """Catálogo local (público), con copias disponibles."""
    query = supabase.table("libros").select("*")
    if busqueda:
        query = query.ilike("titulo", f"%{busqueda}%")
    resultado = query.order("titulo").execute()
    return resultado.data


@router.get("/{libro_id}/historial", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def historial_prestamos_libro(libro_id: str):
    """A quiénes se les ha prestado este libro antes (lo que pidió el profe)."""
    resultado = (
        supabase.table("prestamos")
        .select("*, perfiles!prestamos_estudiante_id_fkey(matricula, nombre, carrera)")
        .eq("libro_id", libro_id)
        .order("fecha_prestamo", desc=True)
        .execute()
    )
    return resultado.data


class AltaLibroRequest(BaseModel):
    isbn: Optional[str] = None
    google_books_id: Optional[str] = None
    titulo: str
    autor: Optional[str] = None
    portada_url: Optional[str] = None
    copias_totales: int = 1


@router.post("/", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def dar_alta_libro(datos: AltaLibroRequest):
    """Da de alta un libro en el catálogo local (después de buscarlo en Google Books)."""
    resultado = (
        supabase.table("libros")
        .insert({**datos.model_dump(), "copias_disponibles": datos.copias_totales})
        .execute()
    )
    return resultado.data[0]


class PrestarLibroRequest(BaseModel):
    libro_id: str
    matricula: str


@router.post("/prestar", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def prestar_libro(datos: PrestarLibroRequest, usuario: dict = Depends(get_current_user)):
    estudiante = (
        supabase.table("perfiles")
        .select("id")
        .eq("matricula", datos.matricula)
        .maybe_single()
        .execute()
    )
    if not estudiante.data:
        raise HTTPException(status_code=404, detail="No existe un estudiante con esa matrícula")

    libro = (
        supabase.table("libros")
        .select("copias_disponibles")
        .eq("id", datos.libro_id)
        .single()
        .execute()
    )
    if not libro.data or libro.data["copias_disponibles"] < 1:
        raise HTTPException(status_code=409, detail="No hay copias disponibles de este libro")

    resultado = (
        supabase.table("prestamos")
        .insert({
            "libro_id": datos.libro_id,
            "estudiante_id": estudiante.data["id"],
            "bibliotecaria_id": usuario["id"],
        })
        .execute()
    )
    return resultado.data[0]


@router.post("/devolver/{prestamo_id}", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def devolver_libro(prestamo_id: str):
    hoy = datetime.now(timezone.utc).date().isoformat()
    resultado = (
        supabase.table("prestamos")
        .update({"fecha_devolucion": hoy})
        .eq("id", prestamo_id)
        .execute()
    )
    if not resultado.data:
        raise HTTPException(status_code=404, detail="Préstamo no encontrado")
    return resultado.data[0]


@router.get("/prestamos/activos", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def prestamos_activos():
    resultado = (
        supabase.table("prestamos")
        .select("*, perfiles!prestamos_estudiante_id_fkey(matricula, nombre), libros(titulo)")
        .eq("estado", "activo")
        .order("fecha_limite")
        .execute()
    )
    return resultado.data
