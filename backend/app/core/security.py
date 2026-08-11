from fastapi import Header, HTTPException, Depends
from app.core.config import supabase


def get_current_user(authorization: str = Header(None)):
    """
    El frontend manda el JWT de Supabase en el header:
    Authorization: Bearer <access_token>
    (ese token lo obtiene el frontend al hacer login con supabase-js)
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Falta el token de autenticación")

    token = authorization.replace("Bearer ", "")
    try:
        user_response = supabase.auth.get_user(token)
        user = user_response.user
        if not user:
            raise HTTPException(status_code=401, detail="Token inválido o expirado")
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido o expirado")

    perfil = (
        supabase.table("perfiles")
        .select("*")
        .eq("id", user.id)
        .single()
        .execute()
    )
    if not perfil.data:
        raise HTTPException(status_code=404, detail="Perfil no encontrado para este usuario")

    return perfil.data  # dict con id, matricula, nombre, rol, etc.


def requiere_rol(*roles_permitidos):
    """
    Uso: Depends(requiere_rol("bibliotecaria", "admin"))
    """
    def verificar(usuario: dict = Depends(get_current_user)):
        if usuario["rol"] not in roles_permitidos:
            raise HTTPException(
                status_code=403,
                detail=f"Esta acción requiere rol: {', '.join(roles_permitidos)}"
            )
        return usuario
    return verificar
