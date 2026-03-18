
'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    errorEmitter.on('permission-error', (error: FirestorePermissionError) => {
      // Log detallado para depuración en Studio
      console.error('Firestore Permission Error Details:', {
        message: error.message,
        path: error.context.path,
        operation: error.context.operation,
        data: error.context.requestResourceData
      });
      
      // Solo mostramos el toast si es una operación de escritura que falló
      // Las operaciones de lectura (get/list) suelen fallar en modo proto sin afectar la experiencia local
      if (['create', 'update', 'delete', 'write'].includes(error.context.operation)) {
        toast({
          variant: 'destructive',
          title: 'Error de Sincronización',
          description: `No se pudo guardar en la nube (${error.context.operation}). Tus cambios permanecen seguros en este navegador.`,
        });
      }
    });
  }, [toast]);

  return null;
}
