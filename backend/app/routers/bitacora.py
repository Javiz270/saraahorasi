from fastapi import APIRouter, Depends
from app.core.config import supabase
from app.core.security import requiere_rol

router = APIRouter(prefix="/bitacora", tags=["Bitácora"])


@router.get("/hoy", dependencies=[Depends(requiere_rol("bibliotecaria", "admin"))])
def bitacora_de_hoy():
    """
    Todo lo que pasó hoy: espacios usados, áreas comunes, libros prestados.
    Ya viene resuelto por la vista SQL, aquí solo se expone.
    """
    resultado = (
        supabase.table("vista_bitacora_hoy")
        .select("*")
        .order("hora", desc=True)
        .execute()
    )
    return resultado.data
