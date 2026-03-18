'use client';

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { initializeFirestore, Firestore, persistentLocalCache, persistentMultipleTabManager, getFirestore } from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigValid } from './config';

/**
 * Inicialización resiliente de Firebase optimizada para Firebase Studio.
 * Soporta múltiples pestañas y persistencia offline.
 */
export function initializeFirebase() {
  let app: FirebaseApp;
  let auth: Auth | null = null;
  let db: Firestore | null = null;

  try {
    // Inicialización idempotente de la App
    if (getApps().length > 0) {
      app = getApp();
    } else {
      app = initializeApp(firebaseConfig);
    }

    if (app) {
      try {
        auth = getAuth(app);
      } catch (e) {
        console.warn("⚠️ [AUTH] Fallo al inicializar Autenticación:", e);
      }
      
      try {
        // Intentamos inicializar con persistencia multi-pestaña
        db = initializeFirestore(app, {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager()
          })
        });
      } catch (e: any) {
        // Si ya estaba inicializado (error 'failed-precondition' o similar), recuperamos la instancia existente
        db = getFirestore(app);
        console.log("ℹ️ [FIRESTORE] Reutilizando instancia de base de datos existente.");
      }
      
      if (db && isFirebaseConfigValid) {
        console.log("✅ [FIRESTORE] Sincronización activa y Persistencia Offline configurada.");
      }
    }
    
    return { app, auth, db };
  } catch (error) {
    console.error("❌ [CRÍTICO] Fallo en el arranque del SDK de Firebase:", error);
    return { app: null as any, auth: null, db: null };
  }
}

export * from './provider';
export * from './auth/use-user';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './error-emitter';
export * from './errors';
