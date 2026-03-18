
'use client';

import { InspectionFormData, StoredInspection, ScoreDetails } from './types';
import { Firestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, orderBy } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const COLLECTION_NAME = 'inspections';

function sanitizeFirestoreData(data: any): any {
  if (data === undefined) return null;
  if (data === null) return null;
  if (Array.isArray(data)) return data.map(sanitizeFirestoreData);
  if (typeof data === 'object') {
    const sanitized: any = {};
    for (const key in data) {
      sanitized[key] = sanitizeFirestoreData(data[key]);
    }
    return sanitized;
  }
  return data;
}

export async function getInspections(db: Firestore | null): Promise<StoredInspection[]> {
    if (!db) return [];
    try {
        const colRef = collection(db, COLLECTION_NAME);
        const q = query(colRef, orderBy('visitDate', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as StoredInspection));
    } catch (e: any) {
        if (e.code === 'permission-denied') {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: COLLECTION_NAME,
                operation: 'list'
            }));
        }
        return [];
    }
}

export async function getInspection(db: Firestore | null, id: string): Promise<StoredInspection | null> {
    if (!db || !id || id === 'new') return null;
    try {
        const docRef = doc(db, COLLECTION_NAME, id);
        const snapshot = await getDoc(docRef);
        return snapshot.exists() ? ({ ...snapshot.data(), id: snapshot.id } as StoredInspection) : null;
    } catch (e: any) {
        if (e.code === 'permission-denied') {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: COLLECTION_NAME + '/' + id,
                operation: 'get'
            }));
        }
        return null;
    }
}

export function saveInspection(
  db: Firestore | null, 
  id: string | 'new', 
  data: InspectionFormData, 
  status: 'final' | 'draft', 
  scores: ScoreDetails | null,
  modifierName?: string
): { savedId: string } {
    let inspectionId = id;
    if (id === 'new') {
        inspectionId = db ? doc(collection(db, COLLECTION_NAME)).id : `temp_${Date.now()}`;
    }
    
    const rawData: StoredInspection = {
        ...data,
        id: inspectionId,
        score: scores?.total ?? null,
        grade: scores?.grade ?? null,
        status: status === 'final' ? 'Completada' : 'Borrador',
        modifiedBy: modifierName || null,
        inspectorTitle: data.inspectorTitle || ''
    };

    const sanitizedData = sanitizeFirestoreData(rawData);

    if (db) {
        const docRef = doc(db, COLLECTION_NAME, inspectionId);
        setDoc(docRef, sanitizedData, { merge: true })
            .catch(async (serverError: any) => {
                if (serverError.code === 'permission-denied') {
                    errorEmitter.emit('permission-error', new FirestorePermissionError({
                        path: docRef.path,
                        operation: 'write',
                        requestResourceData: sanitizedData
                    }));
                }
            });
    }

    return { savedId: inspectionId };
}

export async function deleteInspection(db: Firestore | null, id: string): Promise<{ success: boolean }> {
    if (!db) return { success: false };
    try {
        const docRef = doc(db, COLLECTION_NAME, id);
        await deleteDoc(docRef);
        return { success: true };
    } catch (serverError: any) {
        if (serverError.code === 'permission-denied') {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: COLLECTION_NAME + '/' + id,
                operation: 'delete'
            }));
        }
        throw serverError;
    }
}
