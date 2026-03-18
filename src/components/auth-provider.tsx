
'use client';

import { usePathname, useRouter } from 'next/navigation';
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Logo } from './icons';
import { AuthUser, ReportConfig } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (data: Partial<AuthUser>) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEFAULT_REPORT_CONFIG: ReportConfig = {
  governmentName: "GOBIERNO DE LA REPÚBLICA DOMINICANA",
  departmentName: "MINISTERIO DE CULTURA",
  signatureEntity: "Ministerio de Cultura (MINC)",
  signatureLabel: "Firma del Inspector(a)",
  primaryColor: "2E3192", // Azul CASFL
  accentColor: "FF0000",  // Rojo
  fontFamily: "Calibri",
  logoLeft: null,
  logoRight: null
};

export const VALID_INSPECTORS = [
  { email: 'juliana.sanchez@cultura.gob.do', name: 'Juliana Sánchez', role: 'admin' },
  { email: 'esthefany.perez@cultura.gob.do', name: 'Esthefany Pérez', role: 'inspector' },
  { email: 'luis.deoleo@cultura.gob.do', name: 'Luis Deoleo', role: 'inspector' },
  { email: 'lourdes.susana@cultura.gob.do', name: 'Lourdes Susana', role: 'inspector' },
  { email: 'erika.cuevas@cultura.gob.do', name: 'Erika Cuevas', role: 'inspector' },
  { email: 'eurys.paredes@cultura.gob.do', name: 'Eurys Paredes', role: 'inspector' },
  { email: 'franchesca.asencio@cultura.gob.do', name: 'Franchesca Asencio', role: 'inspector' },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const db = useFirestore();
  
  const router = useRouter();
  const pathname = usePathname();

  const fetchCloudSettings = useCallback(async (email: string) => {
    if (!db) return null;
    try {
      const userDoc = await getDoc(doc(db, 'users', email.toLowerCase().trim()));
      if (userDoc.exists()) {
        return userDoc.data();
      }
    } catch (e: any) {
      // Fallback silencioso si el cliente está offline
      console.warn("Aviso de sincronización offline:", e.message);
    }
    return null;
  }, [db]);

  useEffect(() => {
    setIsMounted(true);
    
    const initAuth = async () => {
      try {
        const stored = localStorage.getItem('asfl-inspector-session');
        if (stored) {
          let currentUser = JSON.parse(stored);
          
          if (db && currentUser.email) {
            const cloudData = await fetchCloudSettings(currentUser.email);
            if (cloudData) {
              currentUser = { 
                ...currentUser, 
                ...cloudData,
                reportConfig: { ...DEFAULT_REPORT_CONFIG, ...(currentUser.reportConfig || {}), ...(cloudData.reportConfig || {}) }
              };
              localStorage.setItem('asfl-inspector-session', JSON.stringify(currentUser));
            }
          }

          if (!currentUser.reportConfig) {
            currentUser.reportConfig = DEFAULT_REPORT_CONFIG;
          }
          setUser(currentUser);
        }
      } catch (error) {
        console.error("Error al cargar sesión:", error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    const handleStorageChange = () => {
      const stored = localStorage.getItem('asfl-inspector-session');
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        setUser(null);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [db, fetchCloudSettings]);

  useEffect(() => {
    if (isMounted && !loading) {
      const isAuthPage = pathname === '/login';
      if (!user && !isAuthPage) {
        router.push('/login');
      } else if (user && isAuthPage) {
        router.push('/');
      }
    }
  }, [user, loading, isMounted, pathname, router]);

  const login = async (email: string, password?: string) => {
    const foundUser = VALID_INSPECTORS.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (foundUser && password === '1234') {
      let authUser: AuthUser = { 
        name: foundUser.name, 
        email: foundUser.email,
        role: foundUser.role as 'admin' | 'inspector',
        title: '',
        signature: null,
        reportConfig: DEFAULT_REPORT_CONFIG
      };

      if (db) {
        const cloudData = await fetchCloudSettings(authUser.email);
        if (cloudData) {
          authUser = { 
            ...authUser, 
            ...cloudData,
            reportConfig: { ...DEFAULT_REPORT_CONFIG, ...cloudData.reportConfig }
          };
        }
      }

      localStorage.setItem('asfl-inspector-session', JSON.stringify(authUser));
      setUser(authUser);
      router.push('/');
      return true;
    }
    
    return false;
  };

  const logout = () => {
    localStorage.removeItem('asfl-inspector-session');
    setUser(null);
    router.push('/login');
  };

  const updateUser = async (data: Partial<AuthUser>) => {
    if (!user) return;
    
    const updatedUser = { 
      ...user, 
      ...data,
      reportConfig: data.reportConfig ? { ...user.reportConfig, ...data.reportConfig } : user.reportConfig
    };
    
    // Actualización optimista local
    setUser(updatedUser);
    localStorage.setItem('asfl-inspector-session', JSON.stringify(updatedUser));

    // Sincronización permanente en la nube
    if (db && user.email) {
      const userRef = doc(db, 'users', user.email.toLowerCase().trim());
      const dataToCloud = {
        name: updatedUser.name,
        title: updatedUser.title || '',
        signature: updatedUser.signature || null,
        reportConfig: updatedUser.reportConfig
      };
      
      try {
        await setDoc(userRef, dataToCloud, { merge: true });
      } catch (e) {
        console.error("Fallo al persistir cambios en la nube:", e);
        throw e;
      }
    }
  };

  const value = { user, login, logout, updateUser, loading };

  if (!isMounted || (loading && !user)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-8">
          <div className="flex flex-col items-center gap-6">
            <Logo className="h-40 w-40 text-primary animate-pulse" />
            <div className="flex flex-col items-center gap-1 animate-pulse">
                <span className="text-[16px] font-artifex font-normal tracking-wide text-primary/80 uppercase leading-none text-center">
                  Gobierno de la
                </span>
                <span className="mt-1 text-[16px] font-trajan font-bold tracking-tighter text-primary uppercase leading-tight text-center">
                  República Dominicana
                </span>
                <div className="h-[2px] w-16 bg-red-600 mt-2 mb-2 rounded-full" />
                <span className="text-[16px] font-trajan font-bold text-red-600 uppercase tracking-tighter text-center">
                  Ministerio de Cultura
                </span>
                <span className="mt-4 text-[24px] font-body font-bold text-primary uppercase tracking-wider text-center">
                  Sistema de Inspección ASFL
                </span>
            </div>
          </div>
          <p className="text-muted-foreground text-sm animate-pulse uppercase font-black tracking-widest">Sincronizando Identidad...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
        {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
