'use client';

import { AppShell } from '@/components/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ASFL_DIRECTORY } from '@/lib/asfl-data';
import { Search, MapPin, FilePlus2, ChevronRight, Plus, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { useFirestore, useCollection, errorEmitter, FirestorePermissionError } from '@/firebase';
import { doc, setDoc, collection, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ASFL, StoredInspection } from '@/lib/types';

export default function AsflsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const db = useFirestore();

  const asflsCollection = useMemo(() => db ? collection(db, 'asfls') : null, [db]);
  const { data: firestoreAsfls, loading: fsAsflsLoading } = useCollection<ASFL>(asflsCollection);

  const inspectionsCollection = useMemo(() => db ? collection(db, 'inspections') : null, [db]);
  const { data: inspections } = useCollection<StoredInspection>(inspectionsCollection);

  const [newAsfl, setNewAsfl] = useState<ASFL>({
    rnc: '',
    name: '',
    email: '',
    phone: '',
    location: '',
    address: '',
    status: 'Activa'
  });

  const allAsfls = useMemo(() => {
    const asflMap = new Map<string, ASFL>();
    
    // 1. Cargar datos estáticos base
    ASFL_DIRECTORY.forEach(staticAsfl => {
      asflMap.set(staticAsfl.rnc, staticAsfl);
    });

    // 2. Sobrescribir con datos de Firestore (prioridad de cambios reales)
    if (firestoreAsfls) {
      firestoreAsfls.forEach(fsAsfl => {
        // Usamos el ID del documento o el RNC interno para el mapeo
        const id = (fsAsfl as any).id || fsAsfl.rnc;
        if (!id) return;
        
        const existing = asflMap.get(id) || {};
        asflMap.set(id, { ...existing, ...fsAsfl, rnc: id });
      });
    }
    
    return Array.from(asflMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [firestoreAsfls]);

  const filteredAsfls = useMemo(() => {
    const lowerSearch = searchTerm.toLowerCase();
    return allAsfls.filter(asfl => 
      asfl.name.toLowerCase().includes(lowerSearch) ||
      asfl.rnc.includes(searchTerm) ||
      asfl.location.toLowerCase().includes(lowerSearch)
    );
  }, [allAsfls, searchTerm]);

  const handleCreateAsfl = () => {
    if (!db || !newAsfl.rnc || !newAsfl.name) {
      toast({ variant: 'destructive', title: 'Faltan datos', description: 'RNC y Nombre obligatorios.' });
      return;
    }

    const asflRef = doc(db, 'asfls', newAsfl.rnc);
    const dataToSave = { ...newAsfl, members: [], documents: [] };

    setIsDialogOpen(false);
    setDoc(asflRef, dataToSave, { merge: true })
      .then(() => toast({ title: "Registrada", description: `${newAsfl.name} añadida.` }))
      .catch(async (serverError) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: asflRef.path, operation: 'create', requestResourceData: dataToSave }));
      });
    
    setNewAsfl({ rnc: '', name: '', email: '', phone: '', location: '', address: '', status: 'Activa' });
  };

  const handleDeleteAsfl = (rnc: string) => {
    if (!db) return;
    const asflRef = doc(db, 'asfls', rnc);
    deleteDoc(asflRef)
      .then(() => {
        toast({ title: "Eliminada", description: "La organización ha sido removida del registro." });
      })
      .catch(async (serverError) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: asflRef.path,
          operation: 'delete'
        }));
      });
  };

  // Función para obtener la inspección existente si la hay
  const getExistingInspection = (asflName: string) => {
    return inspections?.find(i => i.asflName === asflName);
  };

  return (
    <AppShell>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 className="text-3xl font-black tracking-tighter font-headline text-primary uppercase">Directorio ASFL</h1>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Supervisión Ministerio de Cultura</p>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary opacity-50" />
                    <Input 
                        placeholder="Buscar por nombre, RNC o provincia..." 
                        className="pl-10 h-11 border-primary/10 bg-primary/5 font-bold text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="shrink-0 h-11 font-black uppercase px-6 shadow-lg">
                            <Plus className="mr-2 h-5 w-5" /> Nueva ASFL
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle className="font-black uppercase text-primary">Registro Institucional</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4"><Label className="text-right text-[10px] font-black uppercase">RNC</Label><Input className="col-span-3 h-9" value={newAsfl.rnc} onChange={e => setNewAsfl({...newAsfl, rnc: e.target.value})}/></div>
                            <div className="grid grid-cols-4 items-center gap-4"><Label className="text-right text-[10px] font-black uppercase">Nombre</Label><Input className="col-span-3 h-9" value={newAsfl.name} onChange={e => setNewAsfl({...newAsfl, name: e.target.value})}/></div>
                            <div className="grid grid-cols-4 items-center gap-4"><Label className="text-right text-[10px] font-black uppercase">Provincia</Label><Input className="col-span-3 h-9" value={newAsfl.location} onChange={e => setNewAsfl({...newAsfl, location: e.target.value})}/></div>
                        </div>
                        <DialogFooter><Button variant="outline" onClick={() => setIsDialogOpen(false)} className="font-bold text-[10px] uppercase">Cancelar</Button><Button onClick={handleCreateAsfl} className="font-bold text-[10px] uppercase">Registrar</Button></DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </div>

        <Card className="border-primary/10 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-black uppercase text-[10px] text-primary/70">Organización</TableHead>
                  <TableHead className="font-black uppercase text-[10px] text-primary/70">Ubicación</TableHead>
                  <TableHead className="text-right font-black uppercase text-[10px] text-primary/70">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAsfls.map((asfl) => (
                  <TableRow key={asfl.rnc} className="hover:bg-primary/5 transition-all group">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-black text-sm text-primary uppercase tracking-tight">{asfl.name}</span>
                        <span className="text-[9px] font-bold font-mono text-muted-foreground">RNC: {asfl.rnc}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground uppercase">
                        <MapPin className="h-3.5 w-3.5 text-primary opacity-50 shrink-0" />
                        {asfl.location}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {(() => {
                          const existing = getExistingInspection(asfl.name);
                          if (existing) {
                            return (
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-9 text-[10px] font-black uppercase border-primary/10 bg-primary/5 text-primary/60 cursor-not-allowed" 
                                disabled
                              >
                                {existing.status === 'Completada' ? <CheckCircle2 className="mr-2 h-3.5 w-3.5 text-green-600" /> : <Clock className="mr-2 h-3.5 w-3.5 text-yellow-600" />}
                                {existing.status}
                              </Button>
                            );
                          }
                          return (
                            <Link href={`/inspections/new?asfl=${encodeURIComponent(asfl.name)}`} passHref>
                              <Button size="sm" variant="outline" className="h-9 text-[10px] font-black uppercase border-primary/20">
                                <FilePlus2 className="mr-2 h-3.5 w-3.5" /> Inspeccionar
                              </Button>
                            </Link>
                          );
                        })()}
                        
                        <Link href={`/asfls/${asfl.rnc}`} passHref>
                          <Button size="icon" variant="ghost" className="h-9 w-9 text-primary hover:bg-primary/10"><ChevronRight className="h-5 w-5" /></Button>
                        </Link>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-9 w-9 text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle className="font-black uppercase text-primary">¿Eliminar Organización?</AlertDialogTitle>
                              <AlertDialogDescription className="text-sm font-bold text-muted-foreground">
                                Esta acción eliminará permanentemente los datos de <strong>{asfl.name}</strong> del registro digital. Los informes de inspección previos no se verán afectados.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="font-bold text-[10px] uppercase">Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteAsfl(asfl.rnc)} className="bg-destructive font-black text-[10px] uppercase hover:bg-destructive/90">Eliminar del Directorio</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
