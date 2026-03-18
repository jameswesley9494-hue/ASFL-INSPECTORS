/**
 * Configuración de Firebase optimizada para Firebase Studio.
 * Filtra automáticamente valores temporales para evitar errores de inicialización.
 */
const getSafeEnv = (key: string) => {
  if (typeof window === 'undefined') return process.env[key] || "";
  const val = (process.env[key] || "").trim();
  
  // Filtramos valores que no son configuraciones reales de Firebase
  if (
    !val || 
    val === "undefined" || 
    val === "null" || 
    val === "" || 
    val.includes("{{") || 
    val.includes("YOUR_")
  ) return "";
  return val;
};

// Proveemos un ID de proyecto por defecto para permitir que Firestore funcione en modo local
// incluso antes de vincular un proyecto real en el Studio.
const fallbackProjectId = "asfl-inspeccion-proto";

export const firebaseConfig = {
  apiKey: getSafeEnv('NEXT_PUBLIC_FIREBASE_API_KEY') || "prototype-api-key",
  authDomain: getSafeEnv('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN') || "asfl-prototype.firebaseapp.com",
  projectId: getSafeEnv('NEXT_PUBLIC_FIREBASE_PROJECT_ID') || fallbackProjectId,
  storageBucket: getSafeEnv('NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getSafeEnv('NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getSafeEnv('NEXT_PUBLIC_FIREBASE_APP_ID') || "1:000000000000:web:prototype"
};

// Se requiere un Project ID válido para intentar la conexión real
export const isFirebaseConfigValid = 
  !!getSafeEnv('NEXT_PUBLIC_FIREBASE_PROJECT_ID') && 
  !getSafeEnv('NEXT_PUBLIC_FIREBASE_PROJECT_ID').includes("{");
