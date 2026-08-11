from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from datetime import datetime, timezone
from postgrest.exceptions import APIError
from app.core.config import supabase
from app.core.security import get_current_user, requiere_rol

router = APIRouter(prefix="/areas-comunes", tags=["Áreas comunes"])

CAPACIDAD_AREA_COMUN = 50  # debe coincidir con el trigger limitar_capacidad_area_comun en la BD


class EntrarAreaComunRequest(BaseModel):
    matricula: str


@router.get("/disponibilidad")
def disponibilidad():
    """Público: cuántos lugares libres hay en el área de uso común ahora mismo."""
    resultado = (
        supabase.table("areas_comunes_uso")
        .select("id", count="exact")
        .is_("hora_salida", "null")
        .execute()
    )
    ocupados = resultado.count or 0
    return {
        "ocupados": ocupados,
        "capacidad": CAPACIDAD_AREA_COMUN,
        "libres": max(CAPACIDAD_AREA_COMUN - ocupados, 0),
    }


@router.get("/dentro", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def estudiantes_dentro():
    """Lista de quiénes están actualmente en áreas comunes."""
    resultado = (
        supabase.table("areas_comunes_uso")
        .select("*, perfiles!areas_comunes_uso_estudiante_id_fkey(matricula, nombre, carrera)")
        .is_("hora_salida", "null")
        .execute()
    )
    return resultado.data


@router.post("/entrar", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def entrar_area_comun(datos: EntrarAreaComunRequest, usuario: dict = Depends(get_current_user)):
    estudiante = (
        supabase.table("perfiles")
        .select("id")
        .eq("matricula", datos.matricula)
        .maybe_single()
        .execute()
    )
    if not estudiante.data:
        raise HTTPException(status_code=404, detail="No existe un estudiante con esa matrícula")

    try:
        resultado = (
            supabase.table("areas_comunes_uso")
            .insert({
                "estudiante_id": estudiante.data["id"],
                "bibliotecaria_id": usuario["id"],
            })
            .execute()
        )
    except APIError as e:
        raise HTTPException(status_code=409, detail=e.message or "Ese estudiante ya está registrado dentro")

    return resultado.data[0]


@router.post("/salir/{registro_id}", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def salir_area_comun(registro_id: str):
    ahora = datetime.now(timezone.utc).isoformat()
    resultado = (
        supabase.table("areas_comunes_uso")
        .update({"hora_salida": ahora})
        .eq("id", registro_id)
        .is_("hora_salida", "null")
        .execute()
    )
    if not resultado.data:
        raise HTTPException(status_code=404, detail="Registro no encontrado o ya cerrado")
    return resultado.data[0]
