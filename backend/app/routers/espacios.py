from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from postgrest.exceptions import APIError
from app.core.config import supabase
from app.core.security import get_current_user, requiere_rol

router = APIRouter(prefix="/espacios", tags=["Espacios"])


class OcuparEspacioRequest(BaseModel):
    espacio_id: str
    matricula: str
    servicio: Optional[str] = None
    idioma: Optional[str] = None  # inglés, francés, japonés, alemán


@router.get("/")
def listar_espacios(tipo: Optional[str] = None):
    """
    Público: catálogo de espacios con disponibilidad actual.
    tipo: cubiculo | salon_idioma | sala_conferencia | computadora
    """
    query = supabase.table("vista_espacios_disponibles").select("*")
    if tipo:
        query = query.eq("tipo", tipo)
    resultado = query.order("nombre").execute()
    return resultado.data


@router.get("/{espacio_id}/ocupaciones-activas", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def ocupaciones_activas(espacio_id: str):
    """
    Quién tiene ocupado un espacio ahora mismo (lo necesita el frontend para
    poder liberarlo, ya que vista_espacios_disponibles no expone esos ids).
    Puede haber varias filas a la vez en espacios con capacidad > 1
    (ej. sala_conferencia).
    """
    resultado = (
        supabase.table("ocupaciones")
        .select("*, perfiles!ocupaciones_estudiante_id_fkey(matricula, nombre, carrera)")
        .eq("espacio_id", espacio_id)
        .is_("hora_fin", "null")
        .order("hora_inicio")
        .execute()
    )
    return resultado.data


@router.post("/ocupar", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def ocupar_espacio(datos: OcuparEspacioRequest, usuario: dict = Depends(get_current_user)):
    """
    La bibliotecaria ocupa un espacio a nombre de un estudiante (por matrícula).
    Falla si el espacio ya está ocupado (constraint único en la BD).
    """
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
            supabase.table("ocupaciones")
            .insert({
                "espacio_id": datos.espacio_id,
                "estudiante_id": estudiante.data["id"],
                "bibliotecaria_id": usuario["id"],
                "servicio": datos.servicio,
                "idioma": datos.idioma,
            })
            .execute()
        )
    except APIError as e:
        # el trigger de capacidad en la BD avienta error si el espacio/sala está lleno
        raise HTTPException(status_code=409, detail=e.message or "Ese espacio ya está ocupado")

    return resultado.data[0]


@router.post("/liberar/{ocupacion_id}", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def liberar_espacio(ocupacion_id: str):
    """La bibliotecaria libera el espacio cuando el estudiante termina."""
    ahora = datetime.now(timezone.utc).isoformat()
    resultado = (
        supabase.table("ocupaciones")
        .update({"hora_fin": ahora})
        .eq("id", ocupacion_id)
        .is_("hora_fin", "null")
        .execute()
    )
    if not resultado.data:
        raise HTTPException(status_code=404, detail="Ocupación no encontrada o ya liberada")
    return resultado.data[0]
