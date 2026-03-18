'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FilePlus2, ChevronRight, FileDown, Trash2, Loader2, Search, ClipboardList, TrendingUp, BarChart3, CheckCircle2, UserCheck, ShieldAlert, Plus, Building2, Check, X, MapPin, Filter, Layers, LayoutGrid, CheckSquare, Square, RefreshCw, AlertCircle, Sparkles, Users, CalendarDays, ClipboardCheck } from 'lucide-react';
import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { useMemo, useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { deleteInspection, saveInspection } from '@/lib/inspections-service';
import { StoredInspection, ASFL, InspectionFormData, LogoData, InspectionImage } from '@/lib/types';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { Document, Packer, Paragraph, HeadingLevel, TextRun, Table as DocxTable, TableRow as DocxTableRow, TableCell as DocxTableCell, WidthType, AlignmentType, BorderStyle, ImageRun, ShadingType, VerticalAlign, PageBreak } from 'docx';
import { saveAs } from 'file-saver';
import { Input } from '@/components/ui/input';
import { useAuth, VALID_INSPECTORS, DEFAULT_REPORT_CONFIG } from '@/components/auth-provider';
import { BrandLogo } from '@/components/icons';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { standards } from '@/lib/inspection-data';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ASFL_DIRECTORY } from '@/lib/asfl-data';
import { Separator } from '@/components/ui/separator';
import { isFirebaseConfigValid } from '@/firebase/config';
import { Switch } from '@/components/ui/switch';

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'Completada':
      return <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200 uppercase text-[9px] font-black">Completada</Badge>;
    case 'Borrador':
      return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 uppercase text-[9px] font-black">Borrador</Badge>;
    default:
      return <Badge className="uppercase text-[9px] font-black">{status}</Badge>;
  }
};

const getGradeBadge = (grade: string | null) => {
  if (!grade) return <span className="text-muted-foreground font-bold">-</span>;
  const commonClasses = "w-8 h-8 flex items-center justify-center rounded-full font-black text-sm text-white border-2 border-white shadow-sm";
  switch (grade) {
    case 'A': return <div className={`${commonClasses} bg-green-500`}>A</div>;
    case 'B': return <div className={`${commonClasses} bg-blue-500`}>B</div>;
    case 'C': return <div className={`${commonClasses} bg-yellow-500 text-yellow-950`}>C</div>;
    case 'D': return <div className={`${commonClasses} bg-orange-500`}>D</div>;
    case 'E': return <div className={`${commonClasses} bg-red-400`}>E</div>;
    case 'F': return <div className={`${commonClasses} bg-red-600`}>F</div>;
    default: return <Badge variant="outline" className="font-black">{grade}</Badge>;
  }
};

export default function InspectionsPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const { user } = useAuth();
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isBulkAssignOpen, setIsBulkAssignOpen] = useState(false);
  const [selectedInspectorEmail, setSelectedInspectorEmail] = useState('');
  const [selectedSecondInspectorEmail, setSelectedSecondInspectorEmail] = useState('');
  const [hasSecondInspector, setHasSecondInspector] = useState(false);
  const [selectedAsflRncs, setSelectedAsflRncs] = useState<Set<string>>(new Set());
  const [selectedZones, setSelectedZones] = useState<Set<string>>(new Set());
  const [asflSearchBatch, setAsflSearchBatch] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  const isAdmin = user?.role === 'admin';
  const reportConfig = user?.reportConfig || DEFAULT_REPORT_CONFIG;

  const inspectionsQuery = useMemo(() => db ? query(collection(db, 'inspections'), orderBy('visitDate', 'desc')) : null, [db]);
  const { data: inspections, loading } = useCollection<StoredInspection>(inspectionsQuery);

  const asflsCollection = useMemo(() => db ? collection(db, 'asfls') : null, [db]);
  const { data: firestoreAsfls } = useCollection<ASFL>(asflsCollection);

  const allAsfls = useMemo(() => {
    const asflMap = new Map<string, ASFL>();
    ASFL_DIRECTORY.forEach(staticAsfl => {
      asflMap.set(staticAsfl.rnc, staticAsfl);
    });
    if (firestoreAsfls) {
      firestoreAsfls.forEach(fsAsfl => {
        const id = fsAsfl.rnc;
        if (!id) return;
        const existing = asflMap.get(id) || {};
        asflMap.set(id, { ...existing, ...fsAsfl, rnc: id });
      });
    }
    return Array.from(asflMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [firestoreAsfls]);

  const availableZones = useMemo(() => {
    const zones = new Map<string, number>();
    allAsfls.forEach(asfl => {
      const loc = asfl.location || 'Sin Ubicación';
      zones.set(loc, (zones.get(loc) || 0) + 1);
    });
    return Array.from(zones.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [allAsfls]);

  const filteredAsflsForBatch = useMemo(() => {
    return allAsfls.filter(asfl => {
      const matchesSearch = asfl.name.toLowerCase().includes(asflSearchBatch.toLowerCase()) ||
                           asfl.rnc.includes(asflSearchBatch);
      const matchesZone = selectedZones.size === 0 || selectedZones.has(asfl.location);
      return matchesSearch && matchesZone;
    });
  }, [allAsfls, asflSearchBatch, selectedZones]);

  const filteredInspections = useMemo(() => {
    if (!inspections || !user) return [];
    const userEmail = user.email.toLowerCase().trim();
    const userName = user.name.toLowerCase().trim();
    
    let baseList = isAdmin 
        ? inspections 
        : inspections.filter(i => {
            const assignedEmails = (i.inspectorEmail || '').toLowerCase().split(',').map(e => e.trim());
            const assignedNames = (i.inspectorName || '').toLowerCase().split('/').map(n => n.trim());
            return assignedEmails.includes(userEmail) || assignedNames.includes(userName.toLowerCase());
          });
          
    return baseList.filter(i => 
      i.asflName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.rnc?.includes(searchTerm)
    );
  }, [inspections, searchTerm, isAdmin, user]);

  const stats = useMemo(() => {
    if (!filteredInspections || filteredInspections.length === 0) return { total: 0, completed: 0, avg: 0, top: 0 };
    const completed = filteredInspections.filter(i => i.status === 'Completada');
    const scores = completed.map(i => i.score).filter(s => s !== null) as number[];
    const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    const top = completed.filter(i => i.grade === 'A' || i.grade === 'B').length;
    return { total: filteredInspections.length, completed: completed.length, avg: parseFloat(avg.toFixed(1)), top: top };
  }, [filteredInspections]);

  const handleDelete = (idToDelete: string) => {
    if (!db) return;
    deleteInspection(db, idToDelete).then(() => {
      toast({ title: 'Inspección Eliminada' });
    });
  };

  const handleToggleAsflSelection = (rnc: string) => {
    setSelectedAsflRncs(prev => {
      const next = new Set(prev);
      if (next.has(rnc)) next.delete(rnc);
      else next.add(rnc);
      return next;
    });
  };

  const handleToggleZoneSelection = (zone: string) => {
    setSelectedZones(prev => {
      const next = new Set(prev);
      if (next.has(zone)) next.delete(zone);
      else next.add(zone);
      return next;
    });
  };

  const handleBulkAssign = async () => {
    if (!db || !selectedInspectorEmail || selectedAsflRncs.size === 0) {
      toast({ variant: 'destructive', title: 'Error de asignación', description: 'Debe seleccionar al menos un inspector y una organización.' });
      return;
    }
    
    if (hasSecondInspector && !selectedSecondInspectorEmail) {
      toast({ variant: 'destructive', title: 'Error de asignación', description: 'Debe seleccionar al segundo inspector.' });
      return;
    }

    setIsAssigning(true);
    const inspector1 = VALID_INSPECTORS.find(i => i.email === selectedInspectorEmail);
    const inspector2 = hasSecondInspector ? VALID_INSPECTORS.find(i => i.email === selectedSecondInspectorEmail) : null;

    try {
      for (const rnc of selectedAsflRncs) {
        const asfl = allAsfls.find(a => a.rnc === rnc);
        if (!asfl) continue;
        
        const combinedEmail = inspector2 
          ? `${inspector1?.email?.toLowerCase()}, ${inspector2?.email?.toLowerCase()}` 
          : inspector1?.email?.toLowerCase().trim();
          
        const combinedName = inspector2 
          ? `${inspector1?.name} / ${inspector2?.name}` 
          : inspector1?.name;

        const baseData: InspectionFormData = {
          asflName: asfl.name,
          rnc: asfl.rnc,
          siglas: asfl.siglas || '',
          rnh: asfl.rnh || '',
          organoSectorial: asfl.organoSectorial || '',
          email: asfl.email || '',
          phone: asfl.phone || '',
          mision: asfl.mision || '',
          vision: asfl.vision || '',
          valores: asfl.valores || '',
          quienesSomos: asfl.quienesSomos || '',
          socialLinks: { web: asfl.socialLinks?.web || '', instagram: asfl.socialLinks?.instagram || '', facebook: asfl.socialLinks?.facebook || '', youtube: asfl.socialLinks?.youtube || '' },
          visitDate: new Date().toISOString().split('T')[0],
          type: 'Rutina',
          categorization: 'Mediana',
          responses: {},
          comments: {},
          images: [],
          recommendations: '',
          membersInfo: (asfl.members || []).map(m => ({ name: m.name, role: m.role, cedula: m.cedula || '', phone: m.telefono || '', isPep: false, isPublicServant: false, isPresent: false })),
          collaboratorsInfo: [],
          programsExecution: [],
          otherFactors: { boardMemberPublicServant: { response: '', details: '' }, memberCoincidenceOtherAsfl: { response: '', details: '' }, boardMemberRemuneration: { response: '', details: '' } },
          inspectorEmail: combinedEmail,
          inspectorName: combinedName,
          inspectorTitle: ''
        };
        saveInspection(db, 'new', baseData, 'draft', null);
      }
      toast({ title: 'Lote Asignado', description: `Se han asignado ${selectedAsflRncs.size} inspecciones correctamente.` });
      setIsBulkAssignOpen(false);
      setSelectedAsflRncs(new Set());
      setSelectedZones(new Set());
      setHasSecondInspector(false);
      setSelectedSecondInspectorEmail('');
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Error en asignación masiva', description: 'Ocurrió un error al procesar el lote.' });
    } finally {
      setIsAssigning(false);
    }
  };

  const handleDownloadReport = async (inspection: StoredInspection) => {
    setIsExporting(inspection.id);
    try {
        const data = inspection;
        const currentScores = {
            total: inspection.score || 0,
            grade: inspection.grade || 'N/A',
            scores: {},
            level: null
        };
        await generateReport(data, currentScores as any, reportConfig, user?.signature);
        toast({ title: 'Informe generado exitosamente' });
    } catch (e) { console.error(e); toast({ variant: 'destructive', title: 'Error al generar documento' }); }
    setIsExporting(null);
  };

  return (
    <AppShell>
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={cn("h-16 w-16 rounded-2xl flex items-center justify-center border shadow-sm relative overflow-hidden group transition-colors", isAdmin ? "bg-primary/10 border-primary/20" : "bg-primary/5 border-primary/10")}>
                <BrandLogo className="h-12 w-12 transition-transform group-hover:scale-110" />
            </div>
            <div>
                <h1 className="text-3xl font-black tracking-tighter font-headline text-primary uppercase">{isAdmin ? 'Panel de Control Administrativo' : 'Mis Visitas Técnicas'}</h1>
                <div className="flex items-center gap-2">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{isAdmin ? 'Supervisión Global de Inspecciones CASFL' : 'Registro Privado de Evaluaciones'}</p>
                    <div className={cn("flex items-center gap-1 px-2 py-0.5 rounded-full border shadow-sm", isFirebaseConfigValid ? "bg-green-50 text-green-600 border-green-100" : "bg-blue-50 text-blue-600 border-blue-100")}>
                        {isFirebaseConfigValid ? <CheckCircle2 className="h-3 w-3" /> : <RefreshCw className="h-3 w-3 animate-spin" />}
                        <span className="text-[8px] font-black uppercase">{isFirebaseConfigValid ? 'Sincronizado con Nube' : 'Modo Persistencia Local Activo'}</span>
                    </div>
                </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Dialog open={isBulkAssignOpen} onOpenChange={setIsBulkAssignOpen}>
                <DialogTrigger asChild>
                  <Button className="h-11 font-black uppercase tracking-widest px-6 shadow-lg shadow-primary/20"><FilePlus2 className="mr-2 h-5 w-5" />Asignar Inspección</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[1200px] w-[95vw] h-[90vh] flex flex-col p-0 overflow-hidden border-primary/10 rounded-3xl">
                  <DialogHeader className="p-5 border-b bg-primary/5 shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20"><Layers className="h-5 w-5" /></div>
                        <div>
                            <DialogTitle className="font-black text-primary uppercase text-xl tracking-tight leading-none mb-1">Gestión de Lotes de Inspección</DialogTitle>
                            <DialogDescription className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Distribución de carga de trabajo por regiones.</DialogDescription>
                        </div>
                    </div>
                  </DialogHeader>
                  
                  <div className="flex-1 overflow-hidden flex flex-col bg-white">
                    <ScrollArea className="flex-1">
                      <div className="p-6 space-y-6">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-black shadow-xl ring-4 ring-primary/5">1</div>
                                <Label className="text-xs font-black uppercase text-primary tracking-widest">Paso 1: Seleccione el Inspector Responsable</Label>
                            </div>
                            <div className="flex items-center gap-2 bg-primary/5 px-3 py-1.5 rounded-lg border border-primary/10">
                                <Label htmlFor="dual-inspector" className="text-[10px] font-black uppercase text-primary/70 cursor-pointer">¿Asignar Pareja?</Label>
                                <Switch 
                                    id="dual-inspector" 
                                    checked={hasSecondInspector} 
                                    onCheckedChange={(val) => {
                                        setHasSecondInspector(val);
                                        if (!val) setSelectedSecondInspectorEmail('');
                                    }}
                                />
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                {hasSecondInspector && <Label className="text-[9px] font-black uppercase text-muted-foreground ml-1">Inspector Principal</Label>}
                                <Select value={selectedInspectorEmail} onValueChange={setSelectedInspectorEmail}>
                                    <SelectTrigger className="h-12 font-black border-2 border-primary/10 bg-primary/5 focus:ring-primary/20 shadow-sm transition-all hover:bg-primary/10 w-full text-primary text-xs uppercase">
                                    <SelectValue placeholder="Elegir inspector..." />
                                    </SelectTrigger>
                                    <SelectContent className="z-[100]">
                                    {VALID_INSPECTORS.filter(i => i.role === 'inspector').map(i => (
                                        <SelectItem key={i.email} value={i.email} className="font-black uppercase text-[10px] py-2.5">{i.name}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {hasSecondInspector && (
                                <div className="space-y-1.5 animate-in slide-in-from-left-2">
                                    <Label className="text-[9px] font-black uppercase text-muted-foreground ml-1">Inspector Acompañante</Label>
                                    <Select value={selectedSecondInspectorEmail} onValueChange={setSelectedSecondInspectorEmail}>
                                        <SelectTrigger className="h-12 font-black border-2 border-primary/10 bg-primary/5 focus:ring-primary/20 shadow-sm transition-all hover:bg-primary/10 w-full text-primary text-xs uppercase">
                                        <SelectValue placeholder="Elegir segundo inspector..." />
                                        </SelectTrigger>
                                        <SelectContent className="z-[100]">
                                        {VALID_INSPECTORS.filter(i => i.role === 'inspector' && i.email !== selectedInspectorEmail).map(i => (
                                            <SelectItem key={i.email} value={i.email} className="font-black uppercase text-[10px] py-2.5">{i.name}</SelectItem>
                                        ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                          </div>
                        </div>

                        <Separator className="bg-primary/5 h-0.5" />

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-black shadow-xl ring-4 ring-primary/5">2</div>
                              <Label className="text-xs font-black uppercase text-primary tracking-widest">Paso 2: Filtrar por Zonas ({selectedZones.size})</Label>
                            </div>
                            {selectedZones.size > 0 && (
                              <Button variant="ghost" size="sm" onClick={() => setSelectedZones(new Set())} className="h-7 text-[9px] font-black uppercase text-accent hover:bg-accent/10">Limpiar</Button>
                            )}
                          </div>
                          <ScrollArea className="h-[120px] w-full border-2 border-dashed border-primary/10 rounded-2xl p-4 bg-muted/20">
                            <div className="flex flex-wrap gap-2">
                                {availableZones.map(([zone, count]) => (
                                <div 
                                    key={zone}
                                    className={cn(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-xl cursor-pointer transition-all border-2 select-none shadow-sm",
                                    selectedZones.has(zone) 
                                        ? "bg-primary text-white border-primary scale-[1.02] shadow-lg" 
                                        : "bg-white border-primary/5 hover:border-primary/20 text-primary/70"
                                    )}
                                    onClick={() => handleToggleZoneSelection(zone)}
                                >
                                    <span className="text-[10px] font-black uppercase tracking-tight">{zone}</span>
                                    <Badge className={cn("text-[9px] font-black min-w-[20px] h-4 justify-center rounded-lg", selectedZones.has(zone) ? "bg-white/20 text-white" : "bg-primary/10 text-primary")}>{count}</Badge>
                                </div>
                                ))}
                            </div>
                          </ScrollArea>
                        </div>

                        <Separator className="bg-primary/5 h-0.5" />

                        <div className="space-y-4">
                          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-black shadow-xl ring-4 ring-primary/5">3</div>
                                <div className="flex flex-col">
                                    <Label className="text-xs font-black uppercase text-primary tracking-widest leading-none mb-1">Paso 3: Marque las Entidades para el Lote</Label>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase flex items-center gap-1"><CheckSquare className="h-3 w-3 text-primary" /> {selectedAsflRncs.size} seleccionadas</p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-2 bg-primary/5 p-1 rounded-xl border border-primary/20">
                                <Button variant="secondary" size="sm" className="h-8 px-4 text-[9px] font-black uppercase bg-primary text-white hover:bg-primary/90 shadow-sm gap-1.5" onClick={() => { const next = new Set(selectedAsflRncs); filteredAsflsForBatch.forEach(a => next.add(a.rnc)); setSelectedAsflRncs(next); }}><CheckSquare className="h-3.5 w-3.5" /> Todo</Button>
                                <Button variant="outline" size="sm" className="h-8 px-4 text-[9px] font-black uppercase text-primary border-primary/20 bg-white hover:bg-muted shadow-sm gap-1.5 ml-1.5" onClick={() => { const next = new Set(selectedAsflRncs); filteredAsflsForBatch.forEach(a => next.delete(a.rnc)); setSelectedAsflRncs(next); }}><Square className="h-3.5 w-3.5" /> Ninguno</Button>
                            </div>
                          </div>
                          
                          <ScrollArea className="h-[300px] w-full bg-primary/5 rounded-2xl border-2 border-primary/5">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
                                {filteredAsflsForBatch.map(asfl => (
                                    <div 
                                    key={asfl.rnc} 
                                    className={cn(
                                        "flex flex-col p-4 rounded-3xl border-2 transition-all cursor-pointer group relative overflow-hidden h-full min-h-[120px] justify-between shadow-sm",
                                        selectedAsflRncs.has(asfl.rnc) 
                                        ? "bg-white border-primary shadow-xl ring-2 ring-primary/5 scale-[1.01] z-10" 
                                        : "bg-white border-primary/5 hover:border-primary/20 hover:shadow-md"
                                    )}
                                    onClick={() => handleToggleAsflSelection(asfl.rnc)}
                                    >
                                    {selectedAsflRncs.has(asfl.rnc) && (
                                        <div className="absolute top-3 right-3 animate-in zoom-in">
                                            <div className="bg-primary text-white rounded-full p-1 shadow-md border-2 border-white"><Check className="h-3 w-3 stroke-[4]" /></div>
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0 space-y-2">
                                        <p className={cn("text-[10px] font-black uppercase leading-snug tracking-tight transition-colors line-clamp-2", selectedAsflRncs.has(asfl.rnc) ? "text-primary" : "text-foreground/80 group-hover:text-primary")}>{asfl.name}</p>
                                        <div className="flex flex-wrap items-center gap-1.5 mt-auto">
                                            <div className={cn("flex items-center gap-1 px-2 py-0.5 rounded-lg text-[8px] font-black uppercase border transition-colors", selectedAsflRncs.has(asfl.rnc) ? "bg-primary text-white border-primary" : "bg-primary/5 text-primary/70 border-primary/10 group-hover:bg-primary group-hover:text-white")}><MapPin className="h-2 w-2" />{asfl.location}</div>
                                            <div className="flex items-center gap-1 bg-muted text-muted-foreground/80 px-2 py-0.5 rounded-lg text-[8px] font-mono font-bold tracking-tighter">RNC: {asfl.rnc}</div>
                                        </div>
                                    </div>
                                    </div>
                                ))}
                            </div>
                          </ScrollArea>
                        </div>
                      </div>
                    </ScrollArea>
                  </div>

                  <DialogFooter className="border-t p-4 bg-white flex justify-between items-center shadow-[0_-10px_40px_rgba(0,0,0,0.05)] relative z-20 shrink-0">
                    <Button variant="ghost" onClick={() => setIsBulkAssignOpen(false)} className="font-black uppercase text-[10px] h-11 px-6 hover:bg-muted/50 tracking-[0.1em] rounded-xl"><X className="mr-2 h-4 w-4 opacity-50" /> Cancelar</Button>
                    <Button onClick={handleBulkAssign} disabled={isAssigning || !selectedInspectorEmail || selectedAsflRncs.size === 0} className="font-black uppercase tracking-[0.1em] h-11 px-8 shadow-xl shadow-primary/20 sm:flex-none text-[10px] rounded-xl relative overflow-hidden group">
                      {isAssigning ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Procesando...</>) : (<><Check className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" /> Confirmar ({selectedAsflRncs.size})</>)}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
            {!isAdmin && (
              <Link href="/inspections/new" passHref><Button className="h-11 font-black uppercase tracking-widest px-6 shadow-lg shadow-primary/20"><FilePlus2 className="mr-2 h-5 w-5" />Nueva Visita</Button></Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-primary/10 shadow-sm bg-card hover:bg-muted/50 transition-all cursor-default overflow-hidden relative group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/10"><ClipboardList className="h-6 w-6" /></div>
              <div><p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.1em]">Total Registros</p><p className="text-3xl font-black font-headline text-primary leading-tight">{stats.total}</p></div>
            </CardContent>
          </Card>
          <Card className="border-primary/10 shadow-sm bg-card hover:bg-muted/50 transition-all cursor-default overflow-hidden relative group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-green-100 flex items-center justify-center text-green-600 border border-green-200"><CheckCircle2 className="h-6 w-6" /></div>
              <div><p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.1em]">Completadas</p><p className="text-3xl font-black font-headline text-green-700 leading-tight">{stats.completed}</p></div>
            </CardContent>
          </Card>
          <Card className="border-primary/10 shadow-sm bg-card hover:bg-muted/50 transition-all cursor-default overflow-hidden relative group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 border border-blue-200"><TrendingUp className="h-6 w-6" /></div>
              <div><p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.1em]">Promedio Puntos</p><p className="text-3xl font-black font-headline text-blue-700 leading-tight">{stats.avg}</p></div>
            </CardContent>
          </Card>
          <Card className="border-primary/10 shadow-sm bg-card hover:bg-muted/50 transition-all cursor-default overflow-hidden relative group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-yellow-100 flex items-center justify-center text-yellow-600 border border-yellow-200"><BarChart3 className="h-6 w-6" /></div>
              <div><p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.1em]">Grados A / B</p><p className="text-3xl font-black font-headline text-yellow-700 leading-tight">{stats.top}</p></div>
            </CardContent>
          </Card>
        </div>

        {!isAdmin && (
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex items-center gap-3">
                <ShieldAlert className="h-5 w-5 text-primary" />
                <p className="text-xs font-bold text-primary uppercase">Está visualizando únicamente las inspecciones que tiene asignadas o ha realizado.</p>
            </div>
        )}

        <Card className="border-primary/10 shadow-sm overflow-hidden">
          <CardHeader className="pb-4 border-b bg-muted/20">
            <CardTitle className="text-sm font-black flex items-center gap-2 uppercase text-primary/80 tracking-widest"><ClipboardList className="h-4 w-4" />{isAdmin ? 'LISTADO MAESTRO DE EVALUACIONES' : 'MIS REGISTROS SINCRONIZADOS'}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <TooltipProvider>
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="font-black uppercase text-[10px] text-primary/70">Organización Evaluada</TableHead>
                      <TableHead className="hidden md:table-cell font-black uppercase text-[10px] text-primary/70">Fecha Visita</TableHead>
                      {isAdmin && <TableHead className="font-black uppercase text-[10px] text-primary/70">Inspector Responsable</TableHead>}
                      <TableHead className="text-center font-black uppercase text-[10px] text-primary/70">Calificación</TableHead>
                      <TableHead className="font-black uppercase text-[10px] text-primary/70 text-center">Estado</TableHead>
                      <TableHead className="text-right font-black uppercase text-[10px] text-primary/70">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInspections.length > 0 ? (
                      filteredInspections.map((inspection) => (
                        <TableRow key={inspection.id} className="hover:bg-primary/5 transition-all group border-b">
                          <TableCell>
                            <div className="flex flex-col">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <span className="font-black text-sm text-primary uppercase tracking-tight cursor-pointer hover:text-accent transition-all hover:underline decoration-accent/30 underline-offset-4 decoration-2">
                                    {inspection.asflName}
                                  </span>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[650px] border-primary/10 shadow-2xl p-0 overflow-hidden rounded-[2rem] max-h-[90vh] flex flex-col">
                                  <div className="bg-primary p-6 text-white relative overflow-hidden shrink-0">
                                    <div className="absolute top-0 right-0 p-4 opacity-15 pointer-events-none">
                                      <BrandLogo className="h-28 w-28 rotate-12" />
                                    </div>
                                    <DialogHeader className="relative z-10 text-left">
                                      <div className="flex justify-between items-start gap-4">
                                        <div className="space-y-1.5">
                                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70">Resumen Técnico</p>
                                          <DialogTitle className="text-xl md:text-2xl font-black uppercase leading-tight text-white tracking-tight">
                                            {inspection.asflName}
                                          </DialogTitle>
                                        </div>
                                        <div className="flex flex-col items-center bg-white/15 backdrop-blur-md p-2 rounded-2xl border border-white/25 shadow-xl">
                                          {getGradeBadge(inspection.grade)}
                                          <span className="text-[9px] font-black mt-1.5 uppercase tracking-tighter">Grado</span>
                                        </div>
                                      </div>
                                      <div className="flex flex-wrap items-center gap-3 mt-4">
                                        <Badge variant="outline" className="bg-white/15 border-white/25 text-white text-[9px] font-black uppercase px-3 py-1">RNC: {inspection.rnc || 'N/A'}</Badge>
                                        <Badge variant="outline" className="bg-white/15 border-white/25 text-white text-[9px] font-black uppercase px-3 py-1">{inspection.type}</Badge>
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-white/90"><CalendarDays className="h-3.5 w-3.5" /> {inspection.visitDate}</div>
                                      </div>
                                    </DialogHeader>
                                  </div>

                                  <ScrollArea className="flex-1">
                                    <div className="p-6 space-y-8">
                                      <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2"><UserCheck className="h-3.5 w-3.5 text-primary/60" /> Inspector Responsable</p>
                                          <p className="text-sm font-bold text-primary">{inspection.inspectorName}</p>
                                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter leading-none mt-1 opacity-70 italic">{inspection.inspectorTitle || 'Sin Cargo Definido'}</p>
                                          {inspection.modifiedBy && inspection.modifiedBy !== inspection.inspectorName && !inspection.inspectorName?.includes(inspection.modifiedBy) && (
                                            <div className="flex items-center gap-2 mt-2 bg-accent/10 p-2 rounded-xl border border-accent/20 animate-in fade-in zoom-in-95">
                                              <AlertCircle className="h-3 w-3 text-accent shrink-0" />
                                              <p className="text-[9px] font-black text-accent uppercase tracking-tighter">
                                                Última modificación por: {inspection.modifiedBy}
                                              </p>
                                            </div>
                                          )}
                                        </div>
                                        <div className="space-y-2">
                                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2"><ClipboardCheck className="h-3.5 w-3.5 text-primary/60" /> Calificación Final</p>
                                          <p className="text-sm font-bold text-primary bg-primary/5 px-2 py-1 rounded-lg inline-block">{inspection.score?.toFixed(2) || '0.00'} / 100 pts</p>
                                        </div>
                                      </div>

                                      <Separator className="bg-primary/10" />

                                      <div className="space-y-3">
                                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                                          <Sparkles className="h-4 w-4 text-accent" /> Recomendaciones Principales
                                        </p>
                                        <div className="bg-accent/5 p-4 rounded-2xl border-2 border-accent/10 relative overflow-hidden shadow-inner">
                                          <div className="absolute top-0 right-0 p-3 opacity-5"><Sparkles className="h-10 w-10 text-accent" /></div>
                                          {inspection.recommendations ? (
                                            <p className="text-xs text-muted-foreground leading-relaxed italic whitespace-pre-line relative z-10 font-medium">
                                              "{inspection.recommendations}"
                                            </p>
                                          ) : (
                                            <p className="text-[11px] text-muted-foreground italic text-center py-2 opacity-60">No se han registrado recomendaciones específicas en esta acta.</p>
                                          )}
                                        </div>
                                      </div>

                                      <div className="space-y-3">
                                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                                          <Users className="h-4 w-4 text-primary/60" /> Quórum de la Reunión
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                          {([...(inspection.membersInfo || []), ...(inspection.collaboratorsInfo || [])].filter(p => p.isPresent)).length > 0 ? (
                                            ([...(inspection.membersInfo || []), ...(inspection.collaboratorsInfo || [])])
                                              .filter(p => p.isPresent)
                                              .slice(0, 8)
                                              .map((p, idx) => (
                                                <div key={idx} className="flex items-center gap-3 p-2.5 border rounded-xl bg-muted/20 hover:bg-muted/40 transition-colors border-primary/5 shadow-sm">
                                                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-[11px] font-black text-primary uppercase shadow-sm border border-primary/10">
                                                    {p.name.charAt(0)}
                                                  </div>
                                                  <div className="min-w-0">
                                                    <p className="text-[10px] font-black truncate text-primary uppercase tracking-tight">{p.name}</p>
                                                    <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-80">{p.role}</p>
                                                  </div>
                                                </div>
                                              ))
                                          ) : (
                                            <div className="col-span-2 py-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-muted-foreground opacity-40 bg-muted/10">
                                              <Users className="h-6 w-6 mb-2" />
                                              <p className="text-[10px] font-bold uppercase tracking-widest">Sin registros de presencia</p>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </ScrollArea>

                                  <div className="p-5 border-t bg-muted/20 flex flex-col md:flex-row gap-3 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] relative z-20">
                                    <Button variant="outline" className="flex-1 h-12 font-black uppercase text-[10px] tracking-widest border-primary/20 hover:bg-primary/5 shadow-sm" onClick={() => handleDownloadReport(inspection)} disabled={isExporting === inspection.id}>
                                      {isExporting === inspection.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <><FileDown className="mr-2 h-4 w-4" /> Bajar Informe</>}
                                    </Button>
                                    <Link href={`/inspections/${inspection.id}`} passHref className="flex-1">
                                      <Button className="w-full h-12 font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform">
                                        <ChevronRight className="mr-2 h-4 w-4" /> Editar Detalles
                                      </Button>
                                    </Link>
                                  </div>
                                </DialogContent>
                              </Dialog>
                              <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[9px] font-bold font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded uppercase">RNC: {inspection.rnc || 'N/A'}</span>
                                  {inspection.type && <span className="text-[9px] font-bold text-accent uppercase">[{inspection.type}]</span>}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell"><span className="text-xs font-bold text-muted-foreground">{inspection.visitDate}</span></TableCell>
                          {isAdmin && (
                              <TableCell>
                                  <div className="flex items-center gap-2">
                                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0"><UserCheck className="h-3 w-3 text-primary" /></div>
                                      <div className="flex flex-col">
                                          <span className="text-xs font-bold text-primary/80">{inspection.inspectorName || 'S/A'}</span>
                                          <span className="text-[8px] font-black text-muted-foreground uppercase opacity-60 truncate max-w-[150px]">{inspection.inspectorTitle}</span>
                                          {inspection.modifiedBy && 
                                           inspection.modifiedBy !== inspection.inspectorName && 
                                           !inspection.inspectorName?.includes(inspection.modifiedBy) && (
                                              <span className="text-[8px] font-black text-accent uppercase tracking-tighter">Mod. por: {inspection.modifiedBy}</span>
                                          )}
                                      </div>
                                  </div>
                              </TableCell>
                          )}
                          <TableCell className="text-center"><div className="flex flex-col items-center gap-1">{getGradeBadge(inspection.grade)}<span className="text-[9px] font-black text-primary/60">{inspection.score?.toFixed(1) || '0.0'} pts</span></div></TableCell>
                          <TableCell className="text-center">{getStatusBadge(inspection.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1.5">
                                <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" className="h-9 w-9 text-primary border-primary/10 bg-primary/5 hover:bg-primary/10 transition-colors" onClick={() => handleDownloadReport(inspection)} disabled={isExporting === inspection.id}>{isExporting === inspection.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <FileDown className="h-4 w-4" />}</Button></TooltipTrigger><TooltipContent className="bg-primary text-white font-bold text-[10px]">BAJAR INFORME WORD</TooltipContent></Tooltip></TooltipProvider>
                                <TooltipProvider><Tooltip><TooltipTrigger asChild><Link href={`/inspections/${inspection.id}`} passHref><Button variant="outline" size="icon" className="h-9 w-9 text-primary border-primary/10 hover:bg-primary/10"><ChevronRight className="h-5 w-5" /></Button></Link></TooltipTrigger><TooltipContent className="bg-primary text-white font-bold text-[10px]">VER / EDITAR</TooltipContent></Tooltip></TooltipProvider>
                                <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger><AlertDialogContent className="border-destructive/20"><AlertDialogHeader><AlertDialogTitle className="font-black text-primary uppercase text-lg">¿Eliminar registro?</AlertDialogTitle><AlertDialogDescription className="font-bold text-muted-foreground text-sm">Esta acción borrará permanentemente la inspección de <strong>{inspection.asflName}</strong>.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel className="font-bold uppercase text-[10px]">Cancelar</AlertDialogCancel><AlertDialogAction className="bg-destructive font-bold uppercase text-[10px] hover:bg-destructive/90" onClick={() => handleDelete(inspection.id)}>Eliminar Permanentemente</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : loading ? (
                      <TableRow><TableCell colSpan={isAdmin ? 6 : 5} className="h-40 text-center"><div className="flex flex-col items-center justify-center gap-2"><Loader2 className="h-10 w-10 animate-spin text-primary opacity-20"/><p className="text-xs font-black uppercase text-muted-foreground tracking-widest">Consultando Base de Datos...</p></div></TableCell></TableRow>
                    ) : (
                      <TableRow><TableCell colSpan={isAdmin ? 6 : 5} className="h-60 text-center"><div className="flex flex-col items-center justify-center text-muted-foreground gap-4"><ClipboardList className="h-16 w-16 opacity-10" /><div className="space-y-1"><p className="font-black uppercase text-sm tracking-wider">No se encontraron registros</p><p className="text-xs font-bold text-muted-foreground/60">No hay inspecciones {isAdmin ? 'en el sistema' : 'asignadas a su usuario'}.</p><div className="pt-4 flex flex-col items-center gap-2"><p className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100">Sugerencia:</p><p className="max-w-xs text-[10px] font-bold text-muted-foreground italic">Si acaba de finalizar una inspección y no la ve, verifique que su usuario coincida con el asignado. El sistema de persistencia local guardará sus cambios incluso si no hay conexión.</p></div></div></div></TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </TooltipProvider>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

// Función auxiliar unificada para generar reportes desde cualquier pantalla
async function generateReport(data: InspectionFormData, currentScores: ScoreDetails, reportConfig: ReportConfig, userSignature?: LogoData | null) {
    const docChildren: any[] = [];
    const fontFamily = reportConfig.fontFamily || "Calibri";
    const primaryColor = reportConfig.primaryColor || "2E3192";
    const accentColor = reportConfig.accentColor || "FF0000";

    const formatBulletText = (text: string) => {
        const cleaned = text.trim().replace(/^-\s*/, '');
        if (!cleaned) return '';
        return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    };

    const getLogoRun = (logo: LogoData | null | undefined, options?: { maxWidth?: number, maxHeight?: number }) => {
        if (!logo || !logo.url || logo.url.trim() === '') return null;
        try {
            const maxWidth = options?.maxWidth || 220;
            const maxHeight = options?.maxHeight || 80;
            const ratio = Math.min(maxWidth / logo.width, maxHeight / logo.height);
            
            return new ImageRun({
                data: Uint8Array.from(atob(logo.url.split(',')[1]), c => c.charCodeAt(0)),
                transformation: { 
                    width: Math.floor(logo.width * ratio), 
                    height: Math.floor(logo.height * ratio) 
                },
            });
        } catch (e) {
            console.error("Error loading image run:", e);
            return null;
        }
    };

    const leftLogo = getLogoRun(reportConfig.logoLeft);
    const rightLogo = getLogoRun(reportConfig.logoRight);

    // Header Table
    docChildren.push(new DocxTable({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
        rows: [
            new DocxTableRow({
                children: [
                    new DocxTableCell({
                        children: [new Paragraph({ 
                            children: leftLogo ? [leftLogo] : [
                                new TextRun({ text: reportConfig.governmentName, bold: true, size: 16, color: primaryColor, font: fontFamily }), 
                                new TextRun({ break: 1, text: reportConfig.departmentName, bold: true, size: 16, color: accentColor, font: fontFamily })
                            ] 
                        })],
                        width: { size: 50, type: WidthType.PERCENTAGE },
                    }),
                    new DocxTableCell({
                        children: [new Paragraph({ 
                            alignment: AlignmentType.RIGHT, 
                            children: rightLogo ? [rightLogo] : [
                                new TextRun({ text: "CASFL", bold: true, size: 24, color: primaryColor, font: fontFamily }), 
                                new TextRun({ break: 1, text: "Centro Nacional de Fomento y Promoción de las ASFL", size: 14, color: primaryColor, font: fontFamily })
                            ] 
                        })],
                        width: { size: 50, type: WidthType.PERCENTAGE },
                    }),
                ],
            }),
        ],
        spacing: { after: 600 },
    }));

    docChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "INFORME TÉCNICO DE INSPECCIÓN", bold: true, size: 36, color: primaryColor, font: fontFamily })], spacing: { after: 400 } }));
    docChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: data.asflName.toUpperCase(), bold: true, size: 32, font: fontFamily }), new TextRun({ break: 1, text: `RNC: ${data.rnc || 'N/A'}`, bold: true, size: 28, font: fontFamily })], spacing: { after: 600 } }));
    
    docChildren.push(new DocxTable({
        width: { size: 80, type: WidthType.PERCENTAGE },
        alignment: AlignmentType.CENTER,
        rows: [
            new DocxTableRow({
                children: [
                    new DocxTableCell({
                        children: [
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                    new TextRun({ text: "CALIFICACIÓN FINAL", bold: true, size: 20, font: fontFamily }),
                                    new TextRun({ break: 1, text: `${(currentScores.total || 0).toFixed(2)} / 100`, bold: true, size: 48, color: primaryColor, font: fontFamily }),
                                    new TextRun({ break: 1, text: `GRADO ${currentScores.grade || 'N/A'}`, bold: true, size: 32, color: "008080", font: fontFamily })
                                ]
                            })
                        ],
                        shading: { fill: "F0F2F5", type: ShadingType.CLEAR },
                        borders: { top: { style: BorderStyle.SINGLE, size: 4 }, bottom: { style: BorderStyle.SINGLE, size: 4 }, left: { style: BorderStyle.SINGLE, size: 4 }, right: { style: BorderStyle.SINGLE, size: 4 } },
                        verticalAlign: VerticalAlign.CENTER,
                        margins: { top: 200, bottom: 200 }
                    })
                ]
            })
        ],
        spacing: { after: 600 }
    }));

    docChildren.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 200 }, children: [new TextRun({ text: "I. DATOS DE LA VISITA", bold: true, size: 30, color: primaryColor, font: fontFamily })] }));
    docChildren.push(new Paragraph({ spacing: { line: 360 }, children: [new TextRun({ text: `Fecha de Inspección: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.visitDate, size: 24, font: fontFamily }), new TextRun({ break: 1, text: `Tipo de Visita: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.type, size: 24, font: fontFamily }), new TextRun({ break: 1, text: `Categorización: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.categorization, size: 24, font: fontFamily }), new TextRun({ break: 1, text: `Inspector Responsable: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.inspectorName || 'N/A', size: 24, font: fontFamily }), new TextRun({ break: 1, text: `Órgano Sectorial: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.organoSectorial || 'N/A', size: 24, font: fontFamily })] }));
    
    docChildren.push(new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: true, spacing: { before: 400, after: 200 }, children: [new TextRun({ text: "II. IDENTIDAD INSTITUCIONAL", bold: true, size: 30, color: primaryColor, font: fontFamily })] }));
    const identityFields = [{ label: "¿Quiénes somos?", val: data.quienesSomos }, { label: "Misión", val: data.mision }, { label: "Visión", val: data.vision }];
    identityFields.forEach(f => { docChildren.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: `${f.label}: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: f.val || 'No especificado', size: 24, font: fontFamily })] })); });
    docChildren.push(new Paragraph({ spacing: { before: 100, after: 100 }, children: [new TextRun({ text: "Objetivos:", bold: true, size: 24, font: fontFamily })] }));
    if (data.valores) {
        const values = data.valores.split(/[\n;]|(?:\s*[a-z0-9][\)\.]\s+)/gi).map(v => v.trim()).filter(v => v.length > 0);
        if (values.length > 1) { values.forEach(v => { const formattedV = formatBulletText(v); if (formattedV) { docChildren.push(new Paragraph({ children: [new TextRun({ text: formattedV, size: 24, font: fontFamily })], bullet: { level: 0 }, spacing: { after: 80 } })); } }); }
        else { docChildren.push(new Paragraph({ children: [new TextRun({ text: data.valores, size: 24, font: fontFamily })], spacing: { after: 120 } })); }
    }

    docChildren.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        pageBreakBefore: true,
        spacing: { before: 400, after: 200 },
        children: [new TextRun({ text: "III. MIEMBROS DE LA JUNTA DIRECTIVA", bold: true, size: 30, color: primaryColor, font: fontFamily })],
    }));

    if (data.membersInfo && data.membersInfo.length > 0) {
        docChildren.push(new DocxTable({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
                new DocxTableRow({
                    children: [
                        new DocxTableCell({ children: [new Paragraph({ text: "Nombre Completo", bold: true, size: 20, color: "FFFFFF", font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "Cédula", bold: true, size: 20, color: "FFFFFF", font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "Cargo", bold: true, size: 20, color: "FFFFFF", font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "PEP", bold: true, size: 20, color: "FFFFFF", alignment: AlignmentType.CENTER, font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "S.P.", bold: true, size: 20, color: "FFFFFF", alignment: AlignmentType.CENTER, font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "Presente", bold: true, size: 20, color: "FFFFFF", alignment: AlignmentType.CENTER, font: fontFamily })], shading: { fill: primaryColor } }),
                    ]
                }),
                ...data.membersInfo.map(m => new DocxTableRow({
                    children: [
                        new DocxTableCell({ children: [new Paragraph({ text: m.name, size: 20, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: m.cedula, size: 20, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: m.role, size: 20, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: m.isPep ? "SI" : "NO", size: 20, alignment: AlignmentType.CENTER, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: m.isPublicServant ? "SI" : "NO", size: 20, alignment: AlignmentType.CENTER, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: m.isPresent ? "SI" : "NO", size: 20, alignment: AlignmentType.CENTER, font: fontFamily })] }),
                    ]
                }))
            ]
        }));
    } else {
        docChildren.push(new Paragraph({ children: [new TextRun({ text: "No se registraron miembros de la directiva.", size: 22, italics: true, font: fontFamily })] }));
    }

    docChildren.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 400, after: 200 },
        children: [new TextRun({ text: "IV. EJECUCIÓN DE PROGRAMAS Y PROYECTOS", bold: true, size: 30, color: primaryColor, font: fontFamily })],
    }));

    if (data.programsExecution && data.programsExecution.length > 0) {
        docChildren.push(new DocxTable({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
                new DocxTableRow({
                    children: [
                        new DocxTableCell({ children: [new Paragraph({ text: "Programa / Actividad", bold: true, size: 20, color: "FFFFFF", font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "Población", bold: true, size: 20, color: "FFFFFF", font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "Descripción", bold: true, size: 20, color: "FFFFFF", font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "Verificación", bold: true, size: 20, color: "FFFFFF", font: fontFamily })], shading: { fill: primaryColor } }),
                    ]
                }),
                ...data.programsExecution.map(p => new DocxTableRow({
                    children: [
                        new DocxTableCell({ children: [new Paragraph({ text: p.activity, size: 20, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: p.population, size: 20, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: p.description, size: 20, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: p.verificationSources, size: 20, font: fontFamily })] }),
                    ]
                }))
            ]
        }));
    }

    docChildren.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 400, after: 200 },
        children: [new TextRun({ text: "V. OTROS FACTORES DE EVALUACIÓN", bold: true, size: 30, color: primaryColor, font: fontFamily })],
    }));

    if (data.otherFactors) {
        docChildren.push(new DocxTable({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
                new DocxTableRow({
                    children: [
                        new DocxTableCell({ children: [new Paragraph({ text: "Factor de Evaluación", bold: true, size: 20, color: "FFFFFF", font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "Respuesta", bold: true, size: 20, color: "FFFFFF", alignment: AlignmentType.CENTER, font: fontFamily })], shading: { fill: primaryColor } }),
                        new DocxTableCell({ children: [new Paragraph({ text: "Detalles / Observaciones", bold: true, size: 20, color: "FFFFFF", font: fontFamily })], shading: { fill: primaryColor } }),
                    ]
                }),
                new DocxTableRow({
                    children: [
                        new DocxTableCell({ children: [new Paragraph({ text: "Miembro de junta directiva es servidor público", size: 20, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: data.otherFactors.boardMemberPublicServant.response || "N/A", size: 20, alignment: AlignmentType.CENTER, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: data.otherFactors.boardMemberPublicServant.details || "", size: 20, font: fontFamily })] }),
                    ]
                }),
                new DocxTableRow({
                    children: [
                        new DocxTableCell({ children: [new Paragraph({ text: "Coincidencia de miembros en otras ASFL", size: 20, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: data.otherFactors.memberCoincidenceOtherAsfl.response || "N/A", size: 20, alignment: AlignmentType.CENTER, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: data.otherFactors.memberCoincidenceOtherAsfl.details || "", size: 20, font: fontFamily })] }),
                    ]
                }),
                new DocxTableRow({
                    children: [
                        new DocxTableCell({ children: [new Paragraph({ text: "Miembro de junta directiva recibe remuneración", size: 20, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: data.otherFactors.boardMemberRemuneration.response || "N/A", size: 20, alignment: AlignmentType.CENTER, font: fontFamily })] }),
                        new DocxTableCell({ children: [new Paragraph({ text: data.otherFactors.boardMemberRemuneration.details || "", size: 20, font: fontFamily })] }),
                    ]
                }),
            ]
        }));
    }

    docChildren.push(new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: true, spacing: { before: 400, after: 200 }, children: [new TextRun({ text: "VI. RESULTADOS DE LA EVALUACIÓN POR RENGLÓN", bold: true, size: 30, color: primaryColor, font: fontFamily })] }));
    standards.forEach(std => {
        docChildren.push(new Paragraph({ spacing: { before: 300, after: 150 }, children: [new TextRun({ text: std.name.toUpperCase(), bold: true, size: 26, color: primaryColor, font: fontFamily })] }));
        const groupedCriteria = std.criteria.reduce((acc, c) => { const dim = c.dimension || 'General'; if (!acc[dim]) acc[dim] = []; acc[dim].push(c); return acc; }, {} as Record<string, typeof std.criteria>);
        Object.entries(groupedCriteria).forEach(([dim, criteria]) => {
            docChildren.push(new Paragraph({ spacing: { before: 200, after: 100 }, children: [new TextRun({ text: dim.toUpperCase(), bold: true, size: 24, font: fontFamily })] }));
            docChildren.push(new DocxTable({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new DocxTableRow({ children: [new DocxTableCell({ children: [new Paragraph({ text: "Criterio de Evaluación", bold: true, size: 20, font: fontFamily })], width: { size: 65, type: WidthType.PERCENTAGE }, shading: { fill: "E0E0E0" } }), new DocxTableCell({ children: [new Paragraph({ text: "Resultado", bold: true, size: 20, alignment: AlignmentType.CENTER, font: fontFamily })], width: { size: 15, type: WidthType.PERCENTAGE }, shading: { fill: "E0E0E0" } }), new DocxTableCell({ children: [new Paragraph({ text: "Observaciones", bold: true, size: 20, font: fontFamily })], width: { size: 20, type: WidthType.PERCENTAGE }, shading: { fill: "E0E0E0" } })] }), ...criteria.map(c => new DocxTableRow({ children: [new DocxTableCell({ children: [new Paragraph({ children: [new TextRun({ text: `${c.id.replace(/_/g, '.')}: ${c.text}`, bold: true, size: 20, font: fontFamily })] })] }), new DocxTableCell({ children: [new Paragraph({ text: data.responses[c.id] || 'N/A', size: 20, alignment: AlignmentType.CENTER, font: fontFamily })] }), new DocxTableCell({ children: [new Paragraph({ text: data.comments?.[c.id] || '', size: 20, font: fontFamily })] })] }))] }));
        });
    });
    
    if (data.recommendations) {
        docChildren.push(new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: true, spacing: { before: 400, after: 200 }, children: [new TextRun({ text: "VII. RECOMENDACIONES TÉCNICAS", bold: true, size: 30, color: primaryColor, font: fontFamily })] }));
        data.recommendations.split('\n').forEach(line => { const formattedLine = formatBulletText(line); if (formattedLine) { docChildren.push(new Paragraph({ children: [new TextRun({ text: formattedLine, size: 24, font: fontFamily })], bullet: { level: 0 }, spacing: { after: 80 } })); } });
    }
    
    if (data.images && data.images.length > 0) {
        docChildren.push(new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: true, spacing: { before: 400, after: 200 }, children: [new TextRun({ text: "VIII. EVIDENCIAS FOTOGRÁFICAS", bold: true, size: 30, color: primaryColor, font: fontFamily })] }));
        
        const getImageRun = (img: InspectionImage) => {
            const maxWidth = 250;
            const maxHeight = 180;
            let width = maxWidth;
            let height = maxHeight;

            if (img.width && img.height) {
                const ratio = Math.min(maxWidth / img.width, maxHeight / img.height);
                width = Math.floor(img.width * ratio);
                height = Math.floor(img.height * ratio);
            }

            return new ImageRun({
                data: Uint8Array.from(atob(img.url.split(',')[1]), c => c.charCodeAt(0)),
                transformation: { width, height },
            });
        };

        const imageRows: DocxTableRow[] = [];
        for (let i = 0; i < data.images.length; i += 2) {
            const img1 = data.images[i]; const img2 = data.images[i+1];
            const cells = [new DocxTableCell({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [getImageRun(img1)] }), new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 }, children: [new TextRun({ text: img1.description || 'Evidencia fotográfica', size: 18, italics: true, font: fontFamily })] })], width: { size: 50, type: WidthType.PERCENTAGE } })];
            if (img2) { cells.push(new DocxTableCell({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [getImageRun(img2)] }), new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 }, children: [new TextRun({ text: img2.description || 'Evidencia fotográfica', size: 18, italics: true, font: fontFamily })] })], width: { size: 50, type: WidthType.PERCENTAGE } })); }
            else { cells.push(new DocxTableCell({ children: [], width: { size: 50, type: WidthType.PERCENTAGE } })); }
            imageRows.push(new DocxTableRow({ children: cells }));
        }
        docChildren.push(new DocxTable({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: imageRows }));
    }
    
    docChildren.push(new Paragraph({ text: '', spacing: { before: 1200 } }));
    
    const signatureImgRun = getLogoRun(userSignature, { maxWidth: 180, maxHeight: 60 });

    const footerChildren = [
        ...(signatureImgRun ? [new Paragraph({ alignment: AlignmentType.CENTER, children: [signatureImgRun], spacing: { after: 100 } })] : []),
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "___________________________________", bold: true, size: 24, font: fontFamily })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: data.inspectorName || "Inspector Autorizado", bold: true, size: 24, color: primaryColor, font: fontFamily })] }),
    ];

    if (data.inspectorTitle) {
        footerChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: data.inspectorTitle, size: 24, italics: true, color: "666666", font: fontFamily })] }));
    }

    footerChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: reportConfig.signatureEntity, size: 20, italics: true, font: fontFamily })] }));
    footerChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: reportConfig.signatureLabel, size: 20, italics: true, font: fontFamily })] }));

    docChildren.push(new DocxTable({ 
        width: { size: 100, type: WidthType.PERCENTAGE }, 
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } }, 
        rows: [new DocxTableRow({ children: [new DocxTableCell({ children: footerChildren })] })] 
    }));

    const docObj = new Document({ sections: [{ children: docChildren }] });
    const blob = await Packer.toBlob(docObj);
    saveAs(blob, `Informe_Tecnico_${data.asflName.replace(/\s+/g, '_')}.docx`);
}
