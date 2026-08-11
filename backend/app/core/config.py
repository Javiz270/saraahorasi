import os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
GOOGLE_BOOKS_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY", "")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    raise RuntimeError(
        "Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY en tu archivo .env "
        "(copia .env.example como .env y llénalo)."
    )

# Cliente con service_role: el backend actúa con permisos administrativos.
# Los roles reales (estudiante/bibliotecaria/admin) se validan en cada
# endpoint contra la tabla "perfiles", no dependemos solo de RLS aquí.
supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
