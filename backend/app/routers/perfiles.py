from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from app.core.config import supabase
from app.core.security import get_current_user, requiere_rol

router = APIRouter(prefix="/perfiles", tags=["Perfiles"])


@router.get("/me")
def mi_perfil(usuario: dict = Depends(get_current_user)):
    """El estudiante/staff ve su propio perfil."""
    return usuario


@router.get("/buscar/{matricula}")
def buscar_por_matricula(
    matricula: str,
    _: dict = Depends(requiere_rol("bibliotecaria", "admin")),
):
    """
    Usado por la bibliotecaria: al escribir la matrícula, se autocompletan
    nombre, carrera, grado, grupo, idioma.
    """
    resultado = (
        supabase.table("perfiles")
        .select("id, matricula, nombre, carrera, grado, grupo, idioma, rol")
        .eq("matricula", matricula)
        .maybe_single()
        .execute()
    )
    if not resultado.data:
        raise HTTPException(status_code=404, detail="No existe un estudiante con esa matrícula")
    return resultado.data


@router.get("/historial/{estudiante_id}")
def historial_estudiante(estudiante_id: str, usuario: dict = Depends(get_current_user)):
    """
    Historial de uso (cubículos, áreas comunes, libros) de un estudiante.
    El propio estudiante puede ver el suyo; staff puede ver cualquiera.
    """
    if usuario["id"] != estudiante_id and usuario["rol"] not in ("bibliotecaria", "admin"):
        raise HTTPException(status_code=403, detail="No puedes ver el historial de otro usuario")

    resultado = (
        supabase.table("vista_historial_estudiante")
        .select("*")
        .eq("estudiante_id", estudiante_id)
        .maybe_single()
        .execute()
    )
    return resultado.data or {}


@router.get("/", dependencies=[Depends(requiere_rol("admin"))])
def listar_usuarios():
    """Solo admin: lista todos los usuarios (para poder gestionarlos)."""
    resultado = supabase.table("perfiles").select("*").order("creado_en", desc=True).execute()
    return resultado.data


class CambiarRolRequest(BaseModel):
    nuevo_rol: str


@router.patch("/{perfil_id}/rol", dependencies=[Depends(requiere_rol("admin"))])
def cambiar_rol(perfil_id: str, datos: CambiarRolRequest):
    """Solo admin: promover/cambiar rol de un usuario."""
    if datos.nuevo_rol not in ("estudiante", "bibliotecaria", "admin"):
        raise HTTPException(status_code=400, detail="Rol inválido")
    resultado = (
        supabase.table("perfiles")
        .update({"rol": datos.nuevo_rol})
        .eq("id", perfil_id)
        .execute()
    )
    return resultado.data
