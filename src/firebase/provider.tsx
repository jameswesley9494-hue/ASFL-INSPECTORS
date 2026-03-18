'use client';

import React, { createContext, useContext } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Auth } from 'firebase/auth';
import { Firestore } from 'firebase/firestore';

interface FirebaseContextType {
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
}

const FirebaseContext = createContext<FirebaseContextType | null>(null);

export function FirebaseProvider({ 
  children, app, auth, db 
}: { 
  children: React.ReactNode; 
  app: FirebaseApp | null; 
  auth: Auth | null; 
  db: Firestore | null; 
}) {
  return (
    <FirebaseContext.Provider value={{ app, auth, db }}>
      {children}
    </FirebaseContext.Provider>
  );
}

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) throw new Error('useFirebase debe ser usado dentro de un FirebaseProvider');
  return context;
};

export const useFirestore = () => {
  const context = useContext(FirebaseContext);
  return context?.db ?? null;
};

export const useAuth = () => {
  const context = useContext(FirebaseContext);
  return context?.auth ?? null;
};
