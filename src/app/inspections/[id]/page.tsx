'use client';

import * as React from 'react';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { standards } from '@/lib/inspection-data';
import { calculateScores } from '@/lib/scoring';
import { InspectionFormData, ASFL, ScoreDetails, Criterion, DetailedMember, StoredInspection, Standard, LogoData, ReportConfig, InspectionImage } from '@/lib/types';
import { ArrowLeft, FileDown, Loader2, Upload, Trash2, ChevronsUpDown, Plus, Mail, Phone, Globe, Users, Award, Briefcase, ImageIcon, BookOpen, Facebook, Youtube, Instagram, ShieldAlert, Sparkles, Search, Save, Lock, Unlock, RefreshCw, UserCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { useForm, Controller, useWatch, useFieldArray } from 'react-hook-form';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter, useSearchParams } from 'next/navigation';
import { Document, Packer, Paragraph, HeadingLevel, TextRun, Table as DocxTable, TableRow as DocxTableRow, TableCell as DocxTableCell, WidthType, AlignmentType, BorderStyle, ImageRun, ShadingType, VerticalAlign, PageBreak } from 'docx';
import { saveAs } from 'file-saver';
import { saveInspection } from '@/lib/inspections-service';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { ASFL_DIRECTORY } from '@/lib/asfl-data';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth, DEFAULT_REPORT_CONFIG } from '@/components/auth-provider';
import { BrandLogo } from '@/components/icons';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const defaultValues: InspectionFormData = {
    asflName: '',
    rnc: '',
    siglas: '',
    rnh: '',
    organoSectorial: '',
    email: '',
    phone: '',
    mision: '',
    vision: '',
    valores: '',
    quienesSomos: '',
    socialLinks: { web: '', instagram: '', facebook: '', youtube: '' },
    visitDate: new Date().toISOString().split('T')[0],
    type: 'Rutina',
    categorization: 'Mediana',
    responses: {},
    comments: {},
    images: [],
    recommendations: '',
    membersInfo: [{ name: '', cedula: '', phone: '', role: '', isPep: false, isPublicServant: false, isPresent: false }],
    collaboratorsInfo: [],
    programsExecution: [{ activity: '', population: '', description: '', verificationSources: '' }],
    otherFactors: {
      boardMemberPublicServant: { response: '', details: '' },
      memberCoincidenceOtherAsfl: { response: '', details: '' },
      boardMemberRemuneration: { response: '', details: '' }
    },
    inspectorEmail: '',
    inspectorName: '',
    inspectorTitle: ''
};

const TableInput = ({ field, disabled, placeholder, className }: any) => (
    <TooltipProvider delayDuration={0}>
        <Tooltip>
            <TooltipTrigger asChild>
                <Input 
                    {...field} 
                    className={cn("h-8 text-xs", className)} 
                    disabled={disabled} 
                    placeholder={placeholder}
                />
            </TooltipTrigger>
            {field.value && typeof field.value === 'string' && field.value.trim() !== '' && (
                <TooltipContent className="bg-primary text-white font-bold text-[10px] max-w-[300px] break-words shadow-2xl p-3 border-none">
                    <div className="space-y-1">
                        <p className="opacity-70 uppercase text-[8px] tracking-widest">Contenido completo:</p>
                        <p>{field.value}</p>
                    </div>
                </TooltipContent>
            )}
        </Tooltip>
    </TooltipProvider>
);

function StandardCriterion({ control, criterion, disabled, standard }: { control: any; criterion: Criterion; disabled?: boolean; standard: Standard }) {
    const fieldName = `responses.${criterion.id}`;
    const commentFieldName = `comments.${criterion.id}`;
    
    const scoringCount = standard.criteria.filter(c => !c.nonScoring).length;
    const individualWeight = scoringCount > 0 ? (standard.weight * 100) / scoringCount : 0;

    return (
        <AccordionItem value={criterion.id} className="border-b last:border-0 overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center gap-4 p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-start gap-4 flex-1">
                    <span className="font-mono text-[10px] font-bold bg-primary/10 px-2 py-1 rounded text-primary shrink-0 mt-0.5 min-w-[3rem] text-center">
                        {criterion.id.replace(/_/g, '.')}
                    </span>
                    <div className="flex-1">
                        <AccordionTrigger className="text-left font-medium hover:no-underline p-0 flex-1 py-0 items-start gap-2">
                            <div className="flex flex-col">
                                <span className="leading-snug text-sm">{criterion.text}</span>
                                <div className="flex items-center gap-2 mt-1.5">
                                    {criterion.nonScoring ? (
                                        <span className="text-[9px] font-bold text-muted-foreground uppercase bg-muted px-1.5 py-0.5 rounded">Informativo - No puntuable</span>
                                    ) : (
                                        <span className="text-[9px] font-black text-accent uppercase flex items-center gap-1.5 bg-accent/5 px-1.5 py-0.5 rounded border border-accent/10">
                                            <Sparkles className="h-2.5 w-2.5" /> Valor: {individualWeight.toFixed(2)}% de la nota final
                                        </span>
                                    )}
                                </div>
                            </div>
                        </AccordionTrigger>
                    </div>
                </div>
                <div onClick={e => e.stopPropagation()} className="shrink-0 bg-muted/50 p-1.5 rounded-lg border">
                    <Controller
                        name={fieldName as any}
                        control={control}
                        render={({ field }) => (
                            <RadioGroup
                                id={fieldName}
                                onValueChange={field.onChange}
                                value={field.value || ''}
                                className="flex items-center gap-3 sm:gap-6"
                                disabled={disabled}
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="Cumple" id={`${field.name}-Cumple`} className="h-4 w-4" />
                                    <Label htmlFor={`${field.name}-Cumple`} className="font-bold text-[10px] uppercase cursor-pointer">Cumple</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="No cumple" id={`${field.name}-No cumple`} className="h-4 w-4" />
                                    <Label htmlFor={`${field.name}-No cumple`} className="font-bold text-[10px] uppercase cursor-pointer">No cumple</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="No aplica" id={`${field.name}-No aplica`} className="h-4 w-4" />
                                    <Label htmlFor={`${field.name}-No aplica`} className="font-bold text-[10px] uppercase cursor-pointer text-muted-foreground">N/A</Label>
                                </div>
                            </RadioGroup>
                        )}
                    />
                </div>
            </div>
            <AccordionContent className="px-4 pb-4 pt-0">
                 <div className="text-sm text-muted-foreground space-y-4 border-l-2 border-primary/20 ml-10 pl-6 py-2">
                    {criterion.description && (
                        <div>
                            <h5 className="font-bold text-foreground/80 mb-1 text-[10px] uppercase tracking-wider">Descripción</h5>
                            <p className="leading-relaxed text-xs">{criterion.description}</p>
                        </div>
                    )}
                    {criterion.verification && (
                         <div>
                            <h5 className="font-bold text-foreground/80 mb-1 text-[10px] uppercase tracking-wider">Medios de Verificación</h5>
                            <p className="leading-relaxed whitespace-pre-line text-xs">{criterion.verification}</p>
                        </div>
                    )}
                    
                    <div className="mt-4 space-y-2">
                        <Label htmlFor={commentFieldName} className="text-[10px] font-bold uppercase text-foreground/70">Observaciones específicas</Label>
                        <Controller
                            name={commentFieldName as any}
                            control={control}
                            defaultValue=""
                            render={({ field }) => (
                                <Textarea 
                                    {...field} 
                                    placeholder="Ingrese comentarios sobre este requisito..."
                                    className="text-xs bg-background/50 focus:bg-background transition-colors min-h-[60px]"
                                    rows={2}
                                    disabled={disabled}
                                />
                            )}
                        />
                    </div>
                </div>
            </AccordionContent>
        </AccordionItem>
    )
}

function ScoringSummary({ scores }: { scores: ScoreDetails | null }) {
    if (!scores) return null;

    return (
        <Card className="border-primary/20 shadow-lg overflow-hidden sticky top-20">
            <div className="absolute top-0 right-0 p-4 opacity-[0.05] pointer-events-none">
                <BrandLogo className="h-32 w-32 rotate-12" />
            </div>
            <CardHeader className="bg-primary/5 pb-4 border-b">
                <CardTitle className="text-lg flex items-center gap-2 text-primary uppercase tracking-tight">
                    <Award className="h-5 w-5" />
                    Resumen de Evaluación
                </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <div className="p-6 text-center border-b bg-card">
                    <div className="text-6xl font-black font-headline text-primary mb-1">
                        {scores.total.toFixed(2)}
                    </div>
                    <div className="flex flex-col items-center justify-center gap-2 mb-2">
                        <Badge variant="outline" className={cn(
                            "px-4 py-1 text-base font-black uppercase tracking-widest",
                            scores.grade === 'A' ? "bg-green-100 text-green-700 border-green-200" :
                            scores.grade === 'B' ? "bg-blue-100 text-blue-700 border-blue-200" :
                            scores.grade === 'C' ? "bg-yellow-100 text-yellow-700 border-yellow-200" :
                            "bg-red-100 text-red-700 border-red-200"
                        )}>
                            Grado {scores.grade}
                        </Badge>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase">{scores.level}</span>
                    </div>
                </div>

                <div className="p-4 space-y-5">
                    {standards.map(std => {
                        const detail = scores.scores[std.id];
                        return (
                            <div key={std.id} className="px-2 group">
                                <div className="flex justify-between items-end mb-1.5">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[11px] font-bold text-primary/80 uppercase tracking-tight leading-none">{std.name}</span>
                                            <Badge variant="secondary" className="text-[9px] h-4 px-1.5 font-black bg-primary/10 text-primary border-none">
                                                {(std.weight * 100).toFixed(0)}%
                                            </Badge>
                                        </div>
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-left text-[10px] text-muted-foreground font-bold">
                                                {detail?.earnedPoints || 0} / {detail?.evaluatedCount || 0} Cumplidos
                                            </span>
                                            {std.id === 'cumplimiento' && (
                                                <span className="text-[8px] text-accent font-black uppercase italic">Cada pregunta de cumplimiento tiene un valor de 1 punto</span>
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-xs font-black text-primary">
                                        {detail?.weightedScore.toFixed(2)}
                                    </span>
                                </div>
                                <div className="w-full bg-muted h-2 rounded-full overflow-hidden border">
                                    <div 
                                        className={cn(
                                            "h-full transition-all duration-700 ease-in-out",
                                            (detail?.score || 0) >= 80 ? "bg-green-500" : 
                                            (detail?.score || 0) >= 60 ? "bg-yellow-500" : "bg-red-500"
                                        )}
                                        style={{ width: `${(detail?.score || 0)}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}

export default function InspectionPage({ params }: { params: Promise<{ id: string }> }) {
    const unwrappedParams = React.use(params);
    const id = unwrappedParams.id;
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const db = useFirestore();
    const { user } = useAuth();

    const [asflPickerOpen, setAsflPickerOpen] = useState(false);
    const [asflSearch, setAsflSearch] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isCompletada, setIsCompletada] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [hasLoadedData, setHasLoadedData] = useState(false);

    const isAdmin = user?.role === 'admin';
    const reportConfig = user?.reportConfig || DEFAULT_REPORT_CONFIG;

    const inspectionRef = useMemo(() => {
        if (!db || !id || id === 'new') return null;
        return doc(db, 'inspections', id);
    }, [db, id]);

    const { data: firestoreInspection, loading: firestoreLoading } = useDoc<StoredInspection>(inspectionRef);

    const asflsCollection = useMemo(() => {
        if (!db) return null;
        return collection(db, 'asfls');
    }, [db]);
    const { data: firestoreAsfls, loading: asflsLoading } = useCollection<ASFL>(asflsCollection);

    const allInspectionsCollection = useMemo(() => {
        if (!db) return null;
        return collection(db, 'inspections');
    }, [db]);
    const { data: allInspections } = useCollection<StoredInspection>(allInspectionsCollection);

    const allAsfls = useMemo(() => {
        const asflMap = new Map<string, ASFL>();
        ASFL_DIRECTORY.forEach(staticAsfl => {
            asflMap.set(staticAsfl.rnc, { ...staticAsfl });
        });
        if (firestoreAsfls) {
            firestoreAsfls.forEach(fsAsfl => {
                const rnc = fsAsfl.rnc || (fsAsfl as any).id;
                if (!rnc) return;
                const existing = asflMap.get(rnc) || {} as ASFL;
                asflMap.set(rnc, { ...existing, ...fsAsfl, rnc });
            });
        }
        return Array.from(asflMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    }, [firestoreAsfls]);

    const filteredAsflsForSelect = useMemo(() => {
        const lowerSearch = asflSearch.toLowerCase();
        return allAsfls.filter(asfl => 
            asfl.name.toLowerCase().includes(lowerSearch) || 
            asfl.rnc.includes(lowerSearch)
        );
    }, [allAsfls, asflSearch]);

    const { control, reset, getValues, setValue } = useForm<InspectionFormData>({ 
        defaultValues: {
            ...defaultValues,
            inspectorEmail: user?.email?.toLowerCase() || '',
            inspectorName: user?.name || '',
            inspectorTitle: user?.title || ''
        },
        mode: 'onChange' 
    });

    const { fields: memberFields, replace: replaceMembers, append: appendMember, remove: removeMember } = useFieldArray({ control, name: "membersInfo" });
    const { fields: programFields, append: appendProgram, remove: removeProgram } = useFieldArray({ control, name: "programsExecution" });

    const watchedResponses = useWatch({ control, name: 'responses' });
    const watchedImages = useWatch({ control, name: 'images' }) || [];

    const scores = useMemo(() => calculateScores(watchedResponses || {}, standards), [watchedResponses]);

    const handleAsflChange = useCallback((asfl: ASFL) => {
        if (!asfl) return;
        
        if (id === 'new' && allInspections) {
            const completed = allInspections.find(i => i.asflName === asfl.name && i.status === 'Completada');
            if (completed) {
                toast({ 
                    variant: 'destructive', 
                    title: "Organización Bloqueada", 
                    description: `Ya existe una inspección COMPLETADA para ${asfl.name}. No se permite duplicar registros finalizados.` 
                });
                return;
            }
        }

        setValue('asflName', asfl.name);
        setValue('rnc', asfl.rnc);
        setValue('siglas', asfl.siglas || '');
        setValue('rnh', asfl.rnh || '');
        setValue('organoSectorial', asfl.organoSectorial || '');
        setValue('email', asfl.email || '');
        setValue('phone', asfl.phone || '');
        setValue('mision', asfl.mision || '');
        setValue('vision', asfl.vision || '');
        setValue('valores', asfl.valores || '');
        setValue('quienesSomos', asfl.quienesSomos || '');
        
        if (asfl.socialLinks) {
            setValue('socialLinks.web', asfl.socialLinks.web || '');
            setValue('socialLinks.instagram', asfl.socialLinks.instagram || '');
            setValue('socialLinks.facebook', asfl.socialLinks.facebook || '');
            setValue('socialLinks.youtube', asfl.socialLinks.youtube || '');
        }

        if (asfl.members && asfl.members.length > 0) {
          const mappedMembers: DetailedMember[] = asfl.members.map(m => ({
            name: m.name,
            role: m.role,
            cedula: m.cedula || '',
            phone: m.telefono || '',
            isPep: false,
            isPublicServant: false,
            isPresent: false
          }));
          replaceMembers(mappedMembers);
        }
        toast({ title: "Datos Sincronizados", description: `Información de ${asfl.name} cargada desde el perfil.` });
    }, [allInspections, id, replaceMembers, setValue, toast]);

    useEffect(() => {
        if (firestoreInspection && !hasLoadedData) {
            const currentUserEmail = user?.email?.toLowerCase().trim();
            const currentUserName = (user?.name || '').toLowerCase().trim();
            const assignedEmails = (firestoreInspection.inspectorEmail || '').toLowerCase().split(',').map(e => e.trim());
            const assignedNames = (firestoreInspection.inspectorName || '').toLowerCase().split('/').map(n => n.trim());
            const isAssigned = assignedEmails.includes(currentUserEmail) || assignedNames.includes(currentUserName);

            if (!isAdmin && !isAssigned) {
                setErrorMsg("No tiene permisos para editar esta inspección.");
                return;
            }

            reset(firestoreInspection);
            
            if (!firestoreInspection.inspectorTitle && user?.title) {
                setValue('inspectorTitle', user.title);
            }
            
            setIsCompletada(firestoreInspection.status === 'Completada');
            setHasLoadedData(true);
        } else if (id === 'new' && !hasLoadedData && !asflsLoading) {
            const initialAsflName = searchParams.get('asfl');
            if (initialAsflName) {
                const found = allAsfls.find(a => a.name === initialAsflName);
                if (found) {
                    handleAsflChange(found);
                }
            }
            if (user) {
                setValue('inspectorEmail', user.email.toLowerCase());
                setValue('inspectorName', user.name);
                setValue('inspectorTitle', user.title || '');
            }
            setHasLoadedData(true);
        }
    }, [firestoreInspection, hasLoadedData, user, isAdmin, id, allAsfls, reset, searchParams, setValue, asflsLoading, handleAsflChange]);

    const handleGenerateAutoRecommendations = () => {
        const responses = getValues('responses');
        const hallazgos: string[] = [];
        standards.forEach(std => {
            std.criteria.forEach(c => {
                if (responses[c.id] === 'No cumple') {
                    hallazgos.push(`- Se recomienda realizar/regularizar: ${c.text}`);
                }
            });
        });
        if (hallazgos.length > 0) {
            setValue('recommendations', hallazgos.join('\n'));
            toast({ title: "Recomendaciones Generadas" });
        } else {
            toast({ title: "Sin hallazgos de incumplimiento" });
        }
    };

    const handleSave = (status: 'final' | 'draft') => {
        setIsSaving(true);
        const data = getValues();
        
        if (id === 'new' && user) {
            data.inspectorEmail = user.email.toLowerCase().trim();
            if (!data.inspectorName) data.inspectorName = user.name;
            if (!data.inspectorTitle) data.inspectorTitle = user.title || '';
        }
        
        const { savedId } = saveInspection(db, id, data, status, scores, user?.name);
        toast({ 
            title: status === 'final' ? 'Inspección Finalizada' : 'Borrador Guardado'
        });
        setIsSaving(false);
        if (status === 'final') {
            router.push('/inspections');
        } else if (id === 'new') {
            router.replace(`/inspections/${savedId}`);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;
        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = reader.result as string;
                const imgObj = new (window as any).Image();
                imgObj.onload = () => {
                    const current = getValues('images') || [];
                    setValue('images', [...current, { 
                        url: dataUrl, 
                        description: '',
                        width: imgObj.width,
                        height: imgObj.height
                    }]);
                };
                imgObj.src = dataUrl;
            };
            reader.readAsDataURL(file);
        });
    };

    const handleGenerateReport = async () => {
        const data = getValues();
        const currentScores = scores;
        await generateReport(data, currentScores, reportConfig, user?.signature);
        toast({ title: 'Informe generado exitosamente' });
    };

    const handleSyncFromProfile = () => {
        const currentRnc = getValues('rnc');
        if (!currentRnc) return;
        const found = allAsfls.find(a => a.rnc === currentRnc);
        if (found) {
            handleAsflChange(found);
        } else {
            toast({ variant: 'destructive', title: "Error de Sincronización", description: "No se encontró el perfil actualizado para esta organización." });
        }
    };

    if (errorMsg) {
        return (
            <AppShell>
                <div className="h-[80vh] flex items-center justify-center p-4">
                    <Card className="max-w-md w-full border-destructive/20 shadow-2xl">
                        <CardHeader className="text-center">
                            <div className="mx-auto h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                                <ShieldAlert className="h-6 w-6 text-destructive" />
                            </div>
                            <CardTitle className="text-xl font-black uppercase text-primary tracking-tighter">Acceso Denegado</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center space-y-4">
                            <p className="text-sm font-bold text-muted-foreground">{errorMsg}</p>
                            <Link href="/inspections" passHref><Button className="w-full font-black uppercase tracking-widest">Regresar al Historial</Button></Link>
                        </CardContent>
                    </Card>
                </div>
            </AppShell>
        );
    }

    if ((firestoreLoading || asflsLoading) && !hasLoadedData) {
        return (
            <AppShell>
                <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary opacity-40" />
                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Recuperando Información...</p>
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell>
            <TooltipProvider>
                <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <Link href="/inspections" passHref><Button variant="ghost" size="icon" className="rounded-full"><ArrowLeft className="h-4 w-4" /></Button></Link>
                            <div>
                                <h1 className="text-2xl font-black tracking-tight font-headline text-primary uppercase">{id === 'new' ? 'Apertura de Inspección' : 'Edición de Inspección'}</h1>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase">Organización: {getValues('asflName') || 'Sin seleccionar'}</p>
                            </div>
                        </div>
                        {isCompletada && (
                            <Button 
                                variant="outline" 
                                className="h-10 font-black uppercase text-[10px] border-primary/20 bg-primary/5 hover:bg-primary/10 gap-2"
                                onClick={() => setIsCompletada(false)}
                            >
                                <Unlock className="h-3.5 w-3.5" /> Re-abrir para Edición
                            </Button>
                        )}
                    </div>

                    {isCompletada && (
                        <div className="bg-primary p-3 rounded-xl border border-primary/20 flex items-center gap-3 shadow-lg shadow-primary/20">
                            <Lock className="h-5 w-5 text-white" />
                            <p className="text-xs font-black text-white uppercase tracking-widest">ESTA INSPECCIÓN HA SIDO FINALIZADA. EL FORMULARIO SE ENCUENTRA EN MODO LECTURA.</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-8 space-y-6">
                            <Card className="border-primary/10 shadow-sm overflow-hidden">
                                <CardContent className="p-0 sm:p-6">
                                    <Tabs defaultValue="asfl-data" className="w-full">
                                        <TabsList className="w-full justify-start overflow-x-auto h-auto p-1 bg-muted/40 mb-6 rounded-xl gap-1 border">
                                            <TabsTrigger value="asfl-data" className="flex-shrink-0 text-[10px] font-bold py-2 px-4 uppercase tracking-wider">I - Ficha de Identidad</TabsTrigger>
                                            {standards.map((standard) => (
                                                <TabsTrigger key={standard.id} value={standard.id} className="flex-shrink-0 text-[10px] font-bold py-2 px-4 uppercase tracking-wider">
                                                    {standard.name}
                                                </TabsTrigger>
                                            ))}
                                            <TabsTrigger value="actions" className="flex-shrink-0 text-[10px] font-bold py-2 px-4 bg-primary text-white hover:bg-primary/90 data-[state=active]:bg-primary/80 uppercase tracking-widest">II - Cierre</TabsTrigger>
                                        </TabsList>

                                        <TabsContent value="asfl-data" className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-1 bg-primary rounded-full" />
                                                    <h3 className="text-xl font-black text-primary uppercase tracking-tight">Información General de la ASFL</h3>
                                                </div>
                                                {!isCompletada && getValues('rnc') && (
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm" 
                                                        onClick={handleSyncFromProfile}
                                                        className="h-8 text-[10px] font-black uppercase border-primary/20 hover:bg-primary/5 gap-1.5"
                                                    >
                                                        <RefreshCw className="h-3.5 w-3.5 text-accent" />
                                                        Sincronizar desde Perfil
                                                    </Button>
                                                )}
                                            </div>

                                            <div className="grid gap-6 md:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-black uppercase text-primary/70">Nombre de la ASFL</Label>
                                                    <Controller name="asflName" control={control} render={({ field }) => (
                                                        <Popover open={asflPickerOpen} onOpenChange={setAsflPickerOpen}>
                                                            <PopoverTrigger asChild>
                                                                <Button 
                                                                    variant="outline" 
                                                                    className="w-full justify-between h-auto min-h-[44px] py-2 border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors font-bold text-sm text-left whitespace-normal" 
                                                                    disabled={isCompletada}
                                                                >
                                                                    {field.value || "Buscar organización..."}
                                                                    <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50 shrink-0" />
                                                                </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-[450px] p-0 shadow-2xl border-primary/20 z-[100]" align="start">
                                                                <div className="flex items-center border-b px-3 bg-muted/30">
                                                                    <Search className="mr-2 h-4 w-4 opacity-50 text-primary" />
                                                                    <input 
                                                                        className="flex h-11 w-full bg-transparent py-3 text-sm outline-none font-medium" 
                                                                        placeholder="Escriba nombre o RNC..." 
                                                                        value={asflSearch} 
                                                                        onChange={(e) => setAsflSearch(e.target.value)} 
                                                                    />
                                                                </div>
                                                                <ScrollArea className="h-[300px]">
                                                                    {filteredAsflsForSelect.map((asfl) => (
                                                                        <div 
                                                                            key={asfl.rnc} 
                                                                            className="p-3 text-sm cursor-pointer hover:bg-primary/10 border-b last:border-0 transition-colors flex flex-col" 
                                                                            onClick={() => { handleAsflChange(asfl); setAsflPickerOpen(false); }}
                                                                        >
                                                                            <span className="font-bold text-primary">{asfl.name}</span>
                                                                            <span className="text-[10px] text-muted-foreground font-mono">RNC: {asfl.rnc} | {asfl.location}</span>
                                                                        </div>
                                                                    ))}
                                                                </ScrollArea>
                                                            </PopoverContent>
                                                        </Popover>
                                                    )} />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary/70">RNC</Label><Controller name="rnc" control={control} render={({ field }) => <Input {...field} readOnly className="bg-muted font-mono font-bold h-11 border-primary/10" />} /></div>
                                                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary/70">Siglas</Label><Controller name="siglas" control={control} render={({ field }) => <Input {...field} readOnly className="bg-muted font-bold h-11 border-primary/10" />} /></div>
                                                </div>
                                            </div>

                                            <Card className="border-primary/10 overflow-hidden">
                                                <CardHeader className="pb-3 bg-primary/5"><CardTitle className="text-xs font-black uppercase flex items-center gap-2 text-primary"><BookOpen className="h-4 w-4" /> Identidad Institucional (Importado del Perfil)</CardTitle></CardHeader>
                                                <CardContent className="pt-4 space-y-4">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">¿Quiénes somos?</Label><Controller name="quienesSomos" control={control} render={({ field }) => <Textarea {...field} className="text-xs min-h-[80px]" disabled={isCompletada} />} /></div>
                                                        <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">Misión</Label><Controller name="mision" control={control} render={({ field }) => <Textarea {...field} className="text-xs min-h-[80px]" disabled={isCompletada} />} /></div>
                                                        <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">Visión</Label><Controller name="vision" control={control} render={({ field }) => <Textarea {...field} className="text-xs min-h-[80px]" disabled={isCompletada} />} /></div>
                                                        <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">OBJETIVOS</Label><Controller name="valores" control={control} render={({ field }) => <Textarea {...field} className="text-xs min-h-[80px]" disabled={isCompletada} />} /></div>
                                                    </div>
                                                </CardContent>
                                            </Card>

                                            <div className="grid gap-6 md:grid-cols-2">
                                                <Card className="border-primary/10 bg-primary/5 shadow-none ring-1 ring-primary/5">
                                                    <CardHeader className="pb-3 border-b border-primary/10 bg-primary/5"><CardTitle className="text-xs font-black uppercase flex items-center gap-2 text-primary"><Mail className="h-4 w-4"/> Ficha de Contacto</CardTitle></CardHeader>
                                                    <CardContent className="pt-4 space-y-4">
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">Correo Institucional</Label><Controller name="email" control={control} render={({ field }) => <Input {...field} className="h-9 text-xs font-bold border-primary/10" disabled={isCompletada} />} /></div>
                                                            <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">Teléfono Principal</Label><Controller name="phone" control={control} render={({ field }) => <Input {...field} className="h-9 text-xs font-bold border-primary/10" disabled={isCompletada} />} /></div>
                                                        </div>
                                                        <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">RNH</Label><Controller name="rnh" control={control} render={({ field }) => <Input {...field} className="h-9 text-xs font-bold border-primary/10" disabled={isCompletada} />} /></div>
                                                    </CardContent>
                                                </Card>
                                                <Card className="border-accent/10 bg-accent/5 shadow-none ring-1 ring-accent/5">
                                                    <CardHeader className="pb-3 border-b border-accent/10 bg-accent/5"><CardTitle className="text-xs font-black uppercase flex items-center gap-2 text-accent"><Globe className="h-4 w-4"/> Presencia Digital</CardTitle></CardHeader>
                                                    <CardContent className="pt-4 space-y-4">
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                          <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">Sitio Web</Label><div className="relative"><Globe className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-accent opacity-70" /><Controller name="socialLinks.web" control={control} render={({ field }) => <Input {...field} placeholder="https://..." className="h-9 pl-8 text-xs font-bold border-accent/10" disabled={isCompletada} />} /></div></div>
                                                          <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">Instagram</Label><div className="relative"><Instagram className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-accent opacity-70" /><Controller name="socialLinks.instagram" control={control} render={({ field }) => <Input {...field} placeholder="@usuario" className="h-9 pl-8 text-xs font-bold border-accent/10" disabled={isCompletada} />} /></div></div>
                                                          <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">Facebook</Label><div className="relative"><Facebook className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-accent opacity-70" /><Controller name="socialLinks.facebook" control={control} render={({ field }) => <Input {...field} placeholder="facebook.com/usuario" className="h-9 pl-8 text-xs font-bold border-accent/10" disabled={isCompletada} />} /></div></div>
                                                          <div className="space-y-1.5"><Label className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">YouTube</Label><div className="relative"><Youtube className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-accent opacity-70" /><Controller name="socialLinks.youtube" control={control} render={({ field }) => <Input {...field} placeholder="youtube.com/canal" className="h-9 pl-8 text-xs font-bold border-accent/10" disabled={isCompletada} />} /></div></div>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </div>

                                            <Card className="border-primary/10 overflow-hidden">
                                                <CardHeader className="bg-primary/5 py-3"><CardTitle className="text-xs font-black uppercase flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> III - Información sobre Miembros ASFL</CardTitle></CardHeader>
                                                <CardContent className="p-4 space-y-6">
                                                  <div className="space-y-4">
                                                    <div className="flex items-center justify-between"><h4 className="text-[10px] font-black uppercase text-primary">Miembros de la Directiva</h4>{!isCompletada && <Button type="button" variant="outline" size="sm" onClick={() => appendMember({ name: '', cedula: '', phone: '', role: '', isPep: false, isPublicServant: false, isPresent: false })} className="h-7 text-[9px] font-black uppercase"><Plus className="mr-1 h-3 w-3" /> Agregar Miembro</Button>}</div>
                                                    <div className="border rounded-lg overflow-hidden"><Table><TableHeader className="bg-muted/50"><TableRow><TableHead className="text-[9px] uppercase font-black">Nombre Completo</TableHead><TableHead className="text-[9px] uppercase font-black">Cédula</TableHead><TableHead className="text-[9px] uppercase font-black">Teléfono</TableHead><TableHead className="text-[9px] uppercase font-black">Cargo</TableHead><TableHead className="text-center text-[9px] uppercase font-black">PEP</TableHead><TableHead className="text-center text-[9px] uppercase font-black">S.P.</TableHead><TableHead className="text-center text-[9px] uppercase font-black">Presente</TableHead><TableHead className="w-10"></TableHead></TableRow></TableHeader><TableBody>
                                                      {memberFields.map((field, index) => <TableRow key={field.id} className="group"><TableCell className="p-2 min-w-[200px]"><Controller name={`membersInfo.${index}.name`} control={control} render={({ field: rhfField }) => <TableInput field={rhfField} disabled={isCompletada} />} /></TableCell><TableCell className="p-2"><Controller name={`membersInfo.${index}.cedula`} control={control} render={({ field: rhfField }) => <TableInput field={rhfField} className="font-mono" disabled={isCompletada} />} /></TableCell><TableCell className="p-2"><Controller name={`membersInfo.${index}.phone`} control={control} render={({ field: rhfField }) => <TableInput field={rhfField} disabled={isCompletada} />} /></TableCell><TableCell className="p-2"><Controller name={`membersInfo.${index}.role`} control={control} render={({ field: rhfField }) => <TableInput field={rhfField} disabled={isCompletada} />} /></TableCell><TableCell className="text-center"><Controller name={`membersInfo.${index}.isPep`} control={control} render={({ field }) => <Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={isCompletada} />} /></TableCell><TableCell className="text-center"><Controller name={`membersInfo.${index}.isPublicServant`} control={control} render={({ field }) => <Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={isCompletada} />} /></TableCell><TableCell className="text-center"><Controller name={`membersInfo.${index}.isPresent`} control={control} render={({ field }) => <Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={isCompletada} />} /></TableCell><TableCell className="p-2">{!isCompletada && <Button variant="ghost" size="icon" onClick={() => removeMember(index)} className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100"><Trash2 className="h-4 w-4" /></Button>}</TableCell></TableRow>)}</TableBody></Table></div>
                                                  </div>
                                                </CardContent>
                                            </Card>

                                            <Card className="border-primary/10 overflow-hidden">
                                                <CardHeader className="bg-primary/5 py-3"><CardTitle className="text-xs font-black uppercase flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" /> IV - Ejecución de Programas y Proyectos</CardTitle></CardHeader>
                                                <CardContent className="p-4 space-y-4">
                                                  <div className="flex items-center justify-between"><h4 className="text-[10px] font-black uppercase text-primary">Proyectos Evaluados</h4>{!isCompletada && <Button type="button" variant="outline" size="sm" onClick={() => appendProgram({ activity: '', population: '', description: '', verificationSources: '' })} className="h-7 text-[9px] font-black uppercase"><Plus className="mr-1 h-3 w-3" /> Agregar Programa</Button>}</div>
                                                  <div className="border rounded-lg overflow-hidden"><Table><TableHeader className="bg-muted/50"><TableRow><TableHead className="text-[9px] uppercase font-black">Programa / Actividad</TableHead><TableHead className="text-[9px] uppercase font-black">Población</TableHead><TableHead className="text-[9px] uppercase font-black">Descripción</TableHead><TableHead className="text-[9px] uppercase font-black">Verificación</TableHead><TableHead className="w-10"></TableHead></TableRow></TableHeader><TableBody>
                                                    {programFields.map((field, index) => <TableRow key={field.id} className="group"><TableCell className="p-2"><Controller name={`programsExecution.${index}.activity`} control={control} render={({ field: rhfField }) => <TableInput field={rhfField} disabled={isCompletada} />} /></TableCell><TableCell className="p-2"><Controller name={`programsExecution.${index}.population`} control={control} render={({ field: rhfField }) => <TableInput field={rhfField} disabled={isCompletada} />} /></TableCell><TableCell className="p-2"><Controller name={`programsExecution.${index}.description`} control={control} render={({ field: rhfField }) => <TooltipProvider delayDuration={0}><Tooltip><TooltipTrigger asChild><Textarea {...rhfField} className="text-xs min-h-[40px]" disabled={isCompletada} /></TooltipTrigger>{rhfField.value && typeof rhfField.value === 'string' && rhfField.value.trim() !== '' && <TooltipContent className="bg-primary text-white font-bold text-[10px] max-w-[300px] break-words shadow-2xl p-3 border-none"><div className="space-y-1"><p className="opacity-70 uppercase text-[8px] tracking-widest">Descripción completa:</p><p>{rhfField.value}</p></div></TooltipContent>}</Tooltip></TooltipProvider>} /></TableCell><TableCell className="p-2"><Controller name={`programsExecution.${index}.verificationSources`} control={control} render={({ field: rhfField }) => <TableInput field={rhfField} disabled={isCompletada} />} /></TableCell><TableCell className="p-2">{!isCompletada && <Button variant="ghost" size="icon" onClick={() => removeProgram(index)} className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100"><Trash2 className="h-4 w-4" /></Button>}</TableCell></TableRow>)}</TableBody></Table></div>
                                                </CardContent>
                                            </Card>

                                            <Card className="border-primary/10 overflow-hidden">
                                                <CardHeader className="bg-primary/5 py-3">
                                                    <CardTitle className="text-xs font-black uppercase flex items-center gap-2">
                                                        <ShieldAlert className="h-4 w-4 text-primary" /> V - Otros Factores de Evaluación
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent className="p-0">
                                                    <Table>
                                                        <TableHeader className="bg-[#1e3a5f] hover:bg-[#1e3a5f]">
                                                            <TableRow className="hover:bg-transparent border-none">
                                                                <TableHead className="text-white text-[10px] font-black uppercase border-r border-white/10 w-[25%]">Otros factores</TableHead>
                                                                <TableHead className="text-white text-[10px] font-black uppercase border-r border-white/10 w-[25%]">Notas al inspector</TableHead>
                                                                <TableHead className="text-white text-[10px] font-black uppercase border-r border-white/10 w-[15%]">Respuesta</TableHead>
                                                                <TableHead className="text-white text-[10px] font-black uppercase w-[35%]">Detalles</TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            <TableRow className="border-b">
                                                                <TableCell className="text-[11px] font-bold text-primary align-top py-4">Detalle de miembro de junta directiva es servidor público</TableCell>
                                                                <TableCell className="text-[10px] text-muted-foreground italic leading-relaxed py-4">Indicar si es de la misma sectorial por la cual la ASFL recibe los fondos. Especificar sectorial, cargo y salario.</TableCell>
                                                                <TableCell className="py-4">
                                                                    <Controller name="otherFactors.boardMemberPublicServant.response" control={control} render={({ field }) => (
                                                                        <Select onValueChange={field.onChange} value={field.value || ''} disabled={isCompletada}>
                                                                            <SelectTrigger className="h-9 text-xs">
                                                                                <SelectValue placeholder="Seleccione..." />
                                                                            </SelectTrigger>
                                                                            <SelectContent>
                                                                                <SelectItem value="SI" className="text-xs font-bold">SI</SelectItem>
                                                                                <SelectItem value="NO SE OBSERVA" className="text-xs font-bold">NO SE OBSERVA</SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                    )} />
                                                                </TableCell>
                                                                <TableCell className="py-4">
                                                                    <Controller name="otherFactors.boardMemberPublicServant.details" control={control} render={({ field }) => (
                                                                        <Textarea {...field} className="min-h-[60px] text-xs" placeholder="Detalles..." disabled={isCompletada} />
                                                                    )} />
                                                                </TableCell>
                                                            </TableRow>
                                                            <TableRow className="border-b">
                                                                <TableCell className="text-[11px] font-bold text-primary align-top py-4">Coincidencia de miembros en otras ASFL, reciba o no fondos públicos</TableCell>
                                                                <TableCell className="text-[10px] text-muted-foreground italic leading-relaxed py-4">Indicar nombre y RNC de la ASFL, el cargo que ostenta, en caso de que forme parte de la Junta Directiva. Especificar si recibe fondos, el monto y la sectorial. Especificar si ambas tienen objetivos afines.</TableCell>
                                                                <TableCell className="py-4">
                                                                    <Controller name="otherFactors.memberCoincidenceOtherAsfl.response" control={control} render={({ field }) => (
                                                                        <Select onValueChange={field.onChange} value={field.value || ''} disabled={isCompletada}>
                                                                            <SelectTrigger className="h-9 text-xs">
                                                                                <SelectValue placeholder="Seleccione..." />
                                                                            </SelectTrigger>
                                                                            <SelectContent>
                                                                                <SelectItem value="SI" className="text-xs font-bold">SI</SelectItem>
                                                                                <SelectItem value="NO SE OBSERVA" className="text-xs font-bold">NO SE OBSERVA</SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                    )} />
                                                                </TableCell>
                                                                <TableCell className="py-4">
                                                                    <Controller name="otherFactors.memberCoincidenceOtherAsfl.details" control={control} render={({ field }) => (
                                                                        <Textarea {...field} className="min-h-[60px] text-xs" placeholder="Detalles..." disabled={isCompletada} />
                                                                    )} />
                                                                </TableCell>
                                                            </TableRow>
                                                            <TableRow>
                                                                <TableCell className="text-[11px] font-bold text-primary align-top py-4">Miembro de junta directiva recibe remuneración</TableCell>
                                                                <TableCell className="text-[10px] text-muted-foreground italic leading-relaxed py-4">Indicar nombre y cargo</TableCell>
                                                                <TableCell className="py-4">
                                                                    <Controller name="otherFactors.boardMemberRemuneration.response" control={control} render={({ field }) => (
                                                                        <Select onValueChange={field.onChange} value={field.value || ''} disabled={isCompletada}>
                                                                            <SelectTrigger className="h-9 text-xs">
                                                                                <SelectValue placeholder="Seleccione..." />
                                                                            </SelectTrigger>
                                                                            <SelectContent>
                                                                                <SelectItem value="SI" className="text-xs font-bold">SI</SelectItem>
                                                                                <SelectItem value="NO SE OBSERVA" className="text-xs font-bold">NO SE OBSERVA</SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                    )} />
                                                                </TableCell>
                                                                <TableCell className="py-4">
                                                                    <Controller name="otherFactors.boardMemberRemuneration.details" control={control} render={({ field }) => (
                                                                        <Textarea {...field} className="min-h-[60px] text-xs" placeholder="Detalles..." disabled={isCompletada} />
                                                                    )} />
                                                                </TableCell>
                                                            </TableRow>
                                                        </TableBody>
                                                    </Table>
                                                </CardContent>
                                            </Card>
                                        </TabsContent>

                                        {standards.map((standard) => (
                                            <TabsContent key={standard.id} value={standard.id} className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                                                <div className="flex flex-col gap-2 mb-6">
                                                    <div className="flex items-center gap-3">
                                                        <h3 className="text-lg font-black text-primary uppercase tracking-tight">{standard.name}</h3>
                                                        <Badge className="bg-primary/10 text-primary border-none font-black text-[10px]">
                                                            Ponderación: {(standard.weight * 100).toFixed(0)}%
                                                        </Badge>
                                                    </div>
                                                    <div className="h-1 w-20 bg-primary/20 rounded-full" />
                                                </div>
                                                {Object.entries(standard.criteria.reduce((acc, c) => { const dim = c.dimension || 'General'; if (!acc[dim]) acc[dim] = []; acc[dim].push(c); return acc; }, {} as Record<string, typeof standard.criteria>)).map(([dimension, criteria]) => (
                                                    <div key={dimension} className="mb-8 last:mb-0"><h4 className="text-[10px] font-black uppercase text-primary mb-3 bg-primary/5 px-3 py-1.5 rounded-md border border-primary/10 inline-block tracking-widest">{dimension}</h4><Accordion type="multiple" className="border rounded-xl bg-card overflow-hidden shadow-sm">{criteria.map((criterion) => <StandardCriterion key={criterion.id} control={control} criterion={criterion} disabled={isCompletada} standard={standard} />)}</Accordion></div>
                                                ))}
                                            </TabsContent>
                                        ))}

                                        <TabsContent value="actions" className="space-y-8 py-8 animate-in zoom-in-95">
                                            <div className="max-w-2xl mx-auto space-y-12">
                                                <div className="text-center space-y-4">
                                                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary mb-2"><Award className="h-8 w-8" /></div>
                                                    <h3 className="text-3xl font-black text-primary uppercase font-headline">Revisión y Cierre de Acta</h3>
                                                    <p className="text-muted-foreground text-sm font-bold uppercase tracking-wide">Asegúrese de que toda la evidencia técnica esté documentada antes de finalizar.</p>
                                                </div>
                                                <div className="space-y-8">
                                                    <Card className="border-primary/20 bg-primary/5"><CardHeader><CardTitle className="text-xs font-black uppercase flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Evidencias Fotográficas</CardTitle></CardHeader>
                                                        <CardContent className="space-y-6"><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{watchedImages.map((img, idx) => (
                                                            <div key={idx} className="relative group rounded-xl overflow-hidden border shadow-sm aspect-video bg-muted">
                                                                <Image src={img.url} alt="Evidencia" fill className="object-contain" unoptimized={img.url.startsWith('data:')} />
                                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end p-3 gap-2">
                                                                    {!isCompletada && (
                                                                        <Button variant="destructive" size="icon" className="h-8 w-8 rounded-full mb-auto mt-2" onClick={() => { 
                                                                            const current = getValues('images'); 
                                                                            setValue('images', current.filter((_, i) => i !== idx)); 
                                                                        }}>
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    )}
                                                                    <Input 
                                                                        className="h-8 text-[10px] bg-white text-black font-bold shadow-xl" 
                                                                        placeholder="Pie de foto..." 
                                                                        value={img.description} 
                                                                        onChange={(e) => { 
                                                                            const current = [...getValues('images')]; 
                                                                            current[idx].description = e.target.value; 
                                                                            setValue('images', current); 
                                                                        }} 
                                                                        disabled={isCompletada} 
                                                                    />
                                                                </div>
                                                            </div>
                                                        ))}{!isCompletada && <Label className="flex flex-col items-center justify-center border-2 border-dashed border-primary/20 rounded-xl aspect-video cursor-pointer hover:bg-primary/5 transition-colors"><Upload className="h-6 w-6 text-primary mb-2 opacity-50" /><span className="text-[10px] font-black uppercase text-muted-foreground">Subir Fotos</span><input type="file" multiple className="hidden" accept="image/*" onChange={handleImageUpload} /></Label>}</div></CardContent>
                                                    </Card>

                                                    <Card className="border-primary/10 bg-muted/30">
                                                        <CardHeader className="py-3 border-b bg-muted/50">
                                                            <CardTitle className="text-xs font-black uppercase flex items-center gap-2 text-primary">
                                                                <UserCheck className="h-4 w-4" /> Responsable de la Firma
                                                            </CardTitle>
                                                        </CardHeader>
                                                        <CardContent className="p-4 pt-6">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                <div className="space-y-2">
                                                                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Nombre completo del Inspector(a)</Label>
                                                                    <Controller
                                                                        name="inspectorName"
                                                                        control={control}
                                                                        render={({ field }) => (
                                                                            <Input {...field} className="h-11 font-bold bg-white border-primary/10" disabled={isCompletada} />
                                                                        )}
                                                                    />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Cargo o Función institucional</Label>
                                                                    <Controller
                                                                        name="inspectorTitle"
                                                                        control={control}
                                                                        render={({ field }) => (
                                                                            <Input {...field} className="h-11 font-bold bg-white border-primary/10" placeholder="Ej: Inspector(a) Técnico(a)" disabled={isCompletada} />
                                                                        )}
                                                                    />
                                                                    <p className="text-[9px] text-muted-foreground font-bold italic">Este cargo aparecerá debajo de la firma en el reporte Word.</p>
                                                                </div>
                                                            </div>
                                                        </CardContent>
                                                    </Card>

                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <Label className="text-[10px] font-black uppercase text-primary/70">Recomendaciones Técnicas</Label>
                                                            {!isCompletada && (
                                                                <Button 
                                                                    type="button" 
                                                                    variant="outline" 
                                                                    size="sm" 
                                                                    onClick={handleGenerateAutoRecommendations}
                                                                    className="h-7 text-[9px] font-black uppercase border-primary/20 hover:bg-primary/5 flex items-center gap-1.5"
                                                                >
                                                                    <Sparkles className="h-3 w-3 text-accent" />
                                                                    Generar según Hallazgos
                                                                </Button>
                                                            )}
                                                        </div>
                                                        <Controller 
                                                            name="recommendations" 
                                                            control={control} 
                                                            render={({ field }) => (
                                                                <Textarea 
                                                                    {...field} 
                                                                    placeholder="Las recomendaciones que aparezcan aquí se basan en los criterios marcados como 'No cumple'..." 
                                                                    className="min-h-[180px] text-sm shadow-inner leading-relaxed" 
                                                                    disabled={isCompletada} 
                                                                />
                                                            )} 
                                                        />
                                                    </div>
                                                    {!isCompletada ? (
                                                        <div className="flex flex-col md:flex-row gap-4">
                                                            <Button type="button" onClick={() => handleSave('draft')} variant="outline" className="flex-1 h-14 font-black uppercase tracking-[0.2em] border-primary/20 hover:bg-primary/5 transition-all" disabled={isSaving}>
                                                                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="mr-2 h-4 w-4"/> Guardar Borrador</>}
                                                            </Button>
                                                            <Button type="button" onClick={() => handleSave('final')} className="flex-[2] font-black uppercase tracking-[0.2em] h-14 text-base shadow-lg shadow-primary/20" disabled={isSaving}>
                                                                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Finalizar y Sincronizar'}
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <div className="p-4 bg-muted/50 rounded-xl border border-dashed border-primary/20 text-center">
                                                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Inspección cerrada. Solo disponible para lectura y descarga.</p>
                                                        </div>
                                                    )}
                                                    <Button variant="outline" type="button" onClick={handleGenerateReport} className="w-full h-14 font-bold uppercase tracking-widest border-primary/20 bg-muted/30"><FileDown className="mr-2 h-5 w-5" /> Exportar Acta Word</Button>
                                                </div>
                                            </div>
                                        </TabsContent>
                                    </Tabs>
                                </CardContent>
                            </Card>
                        </div>
                        <div className="lg:col-span-4"><ScoringSummary scores={scores} /></div>
                    </div>
                </div>
            </TooltipProvider>
        </AppShell>
    );
}

async function generateReport(data: InspectionFormData, currentScores: ScoreDetails, reportConfig: ReportConfig, userSignature?: LogoData | null) {
    const docChildren: any[] = [];
    const primaryColor = reportConfig.primaryColor || "2E3192";
    const accentColor = reportConfig.accentColor || "FF0000";
    const fontFamily = reportConfig.fontFamily || "Calibri";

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

    // Header Table with Logos
    docChildren.push(new DocxTable({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
            top: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE },
            right: { style: BorderStyle.NONE },
            insideHorizontal: { style: BorderStyle.NONE },
            insideVertical: { style: BorderStyle.NONE },
        },
        rows: [
            new DocxTableRow({
                children: [
                    new DocxTableCell({
                        children: [
                            new Paragraph({
                                children: leftLogo ? [leftLogo] : [
                                    new TextRun({ text: reportConfig.governmentName, bold: true, size: 16, color: primaryColor, font: fontFamily }),
                                    new TextRun({ break: 1, text: reportConfig.departmentName, bold: true, size: 16, color: accentColor, font: fontFamily })
                                ]
                            })
                        ],
                        width: { size: 50, type: WidthType.PERCENTAGE },
                    }),
                    new DocxTableCell({
                        children: [
                            new Paragraph({
                                alignment: AlignmentType.RIGHT,
                                children: rightLogo ? [rightLogo] : [
                                    new TextRun({ text: "CASFL", bold: true, size: 24, color: primaryColor, font: fontFamily }),
                                    new TextRun({ break: 1, text: "Centro Nacional de Fomento y Promoción de las ASFL", size: 14, color: primaryColor, font: fontFamily })
                                ]
                            })
                        ],
                        width: { size: 50, type: WidthType.PERCENTAGE },
                    }),
                ],
            }),
        ],
        spacing: { after: 600 },
    }));

    docChildren.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
            new TextRun({ text: "INFORME TÉCNICO DE INSPECCIÓN", bold: true, size: 36, color: primaryColor, font: fontFamily }),
        ],
        spacing: { after: 400 },
    }));

    docChildren.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
            new TextRun({ text: data.asflName.toUpperCase(), bold: true, size: 32, font: fontFamily }),
            new TextRun({ break: 1, text: `RNC: ${data.rnc || 'N/A'}`, bold: true, size: 28, font: fontFamily }),
        ],
        spacing: { after: 600 },
    }));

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
                                    new TextRun({ break: 1, text: `${currentScores.total.toFixed(2)} / 100`, bold: true, size: 48, color: primaryColor, font: fontFamily }),
                                    new TextRun({ break: 1, text: `GRADO ${currentScores.grade}`, bold: true, size: 32, color: "008080", font: fontFamily }),
                                ],
                            }),
                        ],
                        shading: { fill: "F0F2F5", type: ShadingType.CLEAR },
                        borders: {
                            top: { style: BorderStyle.SINGLE, size: 4 },
                            bottom: { style: BorderStyle.SINGLE, size: 4 },
                            left: { style: BorderStyle.SINGLE, size: 4 },
                            right: { style: BorderStyle.SINGLE, size: 4 },
                        },
                        verticalAlign: VerticalAlign.CENTER,
                        margins: { top: 200, bottom: 200 }
                    })
                ]
            })
        ],
        spacing: { after: 600 }
    }));

    docChildren.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 400, after: 200 },
        children: [new TextRun({ text: "I. DATOS DE LA VISITA", bold: true, size: 30, color: primaryColor, font: fontFamily })],
    }));
    docChildren.push(new Paragraph({
        spacing: { line: 360 },
        children: [
            new TextRun({ text: `Fecha de Inspección: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.visitDate, size: 24, font: fontFamily }),
            new TextRun({ break: 1, text: `Tipo de Visita: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.type, size: 24, font: fontFamily }),
            new TextRun({ break: 1, text: `Categorización: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.categorization, size: 24, font: fontFamily }),
            new TextRun({ break: 1, text: `Inspector Responsable: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.inspectorName || 'N/A', size: 24, font: fontFamily }),
            new TextRun({ break: 1, text: `Órgano Sectorial: `, bold: true, size: 24, font: fontFamily }), new TextRun({ text: data.organoSectorial || 'N/A', size: 24, font: fontFamily }),
        ],
    }));

    docChildren.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        pageBreakBefore: true,
        spacing: { before: 400, after: 200 },
        children: [new TextRun({ text: "II. IDENTIDAD INSTITUCIONAL", bold: true, size: 30, color: primaryColor, font: fontFamily })],
    }));
    const identityFields = [
        { label: "¿Quiénes somos?", val: data.quienesSomos },
        { label: "Misión", val: data.mision },
        { label: "Visión", val: data.vision },
    ];
    identityFields.forEach(f => {
        docChildren.push(new Paragraph({
            spacing: { after: 120 },
            children: [
                new TextRun({ text: `${f.label}: `, bold: true, size: 24, font: fontFamily }),
                new TextRun({ text: f.val || 'No especificado', size: 24, font: fontFamily })
            ]
        }));
    });

    docChildren.push(new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [new TextRun({ text: "Objetivos:", bold: true, size: 24, font: fontFamily })]
    }));

    if (data.valores) {
        const values = data.valores.split(/[\n;]|(?:\s*[a-z0-9][\)\.]\s+)/gi)
            .map(v => v.trim())
            .filter(v => v.length > 0);
        
        if (values.length > 1) {
            values.forEach(v => {
                const formattedV = formatBulletText(v);
                if (formattedV) {
                    docChildren.push(new Paragraph({
                        children: [new TextRun({ text: formattedV, size: 24, font: fontFamily })],
                        bullet: { level: 0 },
                        spacing: { after: 80 }
                    }));
                }
            });
        } else {
            docChildren.push(new Paragraph({
                children: [new TextRun({ text: data.valores, size: 24, font: fontFamily })],
                spacing: { after: 120 }
            }));
        }
    } else {
        docChildren.push(new Paragraph({
            children: [new TextRun({ text: "No especificado", size: 24, italics: true, font: fontFamily })],
            spacing: { after: 120 }
        }));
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
        docChildren.push(new Paragraph({
            children: [new TextRun({ text: "No se registraron miembros de la directiva.", size: 22, italics: true, font: fontFamily })]
        }));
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
    } else {
        docChildren.push(new Paragraph({
            children: [new TextRun({ text: "No se registraron programas o proyectos evaluados.", size: 22, italics: true, font: fontFamily })]
        }));
    }

    docChildren.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 400, after: 200 },
        children: [new TextRun({ text: "V. OTROS FACTORES DE EVALUACIÓN", bold: true, size: 30, color: primaryColor, font: fontFamily })],
    }));

    const otherFactorsTable = new DocxTable({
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
                    new DocxTableCell({ children: [new Paragraph({ text: "Coincidencia de miembros en otras ASFL, reciba o no fondos públicos", size: 20, font: fontFamily })] }),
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
    });
    docChildren.push(otherFactorsTable);

    docChildren.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        pageBreakBefore: true,
        spacing: { before: 400, after: 200 },
        children: [new TextRun({ text: "VI. RESULTADOS DE LA EVALUACIÓN POR RENGLÓN", bold: true, size: 30, color: primaryColor, font: fontFamily })],
    }));
    standards.forEach(std => {
        docChildren.push(new Paragraph({ 
            spacing: { before: 300, after: 150 },
            children: [new TextRun({ text: std.name.toUpperCase(), bold: true, size: 26, color: primaryColor, font: fontFamily })]
        }));
        
        const groupedCriteria = std.criteria.reduce((acc, c) => {
            const dim = c.dimension || 'General';
            if (!acc[dim]) acc[dim] = [];
            acc[dim].push(c);
            return acc;
        }, {} as Record<string, typeof std.criteria>);

        Object.entries(groupedCriteria).forEach(([dim, criteria]) => {
            docChildren.push(new Paragraph({ 
                spacing: { before: 200, after: 100 },
                children: [new TextRun({ text: dim.toUpperCase(), bold: true, size: 24, font: fontFamily })]
            }));
            docChildren.push(new DocxTable({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new DocxTableRow({
                        children: [
                            new DocxTableCell({ children: [new Paragraph({ text: "Criterio de Evaluación", bold: true, size: 20, font: fontFamily })], width: { size: 65, type: WidthType.PERCENTAGE }, shading: { fill: "E0E0E0" } }),
                            new DocxTableCell({ children: [new Paragraph({ text: "Resultado", bold: true, size: 20, alignment: AlignmentType.CENTER, font: fontFamily })], width: { size: 15, type: WidthType.PERCENTAGE }, shading: { fill: "E0E0E0" } }),
                            new DocxTableCell({ children: [new Paragraph({ text: "Observaciones", bold: true, size: 20, font: fontFamily })], width: { size: 20, type: WidthType.PERCENTAGE }, shading: { fill: "E0E0E0" } }),
                        ]
                    }),
                    ...criteria.map(c => new DocxTableRow({
                        children: [
                            new DocxTableCell({ 
                                children: [
                                    new Paragraph({ 
                                        children: [
                                            new TextRun({ 
                                                text: `${c.id.replace(/_/g, '.')}: ${c.text}`, 
                                                bold: true, 
                                                size: 20,
                                                font: fontFamily 
                                            })
                                        ] 
                                    })
                                ] 
                            }),
                            new DocxTableCell({ children: [new Paragraph({ text: data.responses[c.id] || 'N/A', size: 20, alignment: AlignmentType.CENTER, font: fontFamily })] }),
                            new DocxTableCell({ children: [new Paragraph({ text: data.comments[c.id] || '', size: 20, font: fontFamily })] }),
                        ]
                    }))
                ]
            }));
        });
    });

    if (data.recommendations) {
        docChildren.push(new Paragraph({ 
            heading: HeadingLevel.HEADING_2,
            pageBreakBefore: true,
            spacing: { before: 400, after: 200 },
            children: [new TextRun({ text: "VII. RECOMENDACIONES TÉCNICAS", bold: true, size: 30, color: primaryColor, font: fontFamily })],
        }));
        
        data.recommendations.split('\n').forEach(line => {
            const formattedLine = formatBulletText(line);
            if (formattedLine) {
                docChildren.push(new Paragraph({
                    children: [new TextRun({ text: formattedLine, size: 24, font: fontFamily })],
                    bullet: { level: 0 },
                    spacing: { after: 120 }
                }));
            }
        });
    }

    if (data.images && data.images.length > 0) {
        docChildren.push(new Paragraph({
            heading: HeadingLevel.HEADING_2,
            pageBreakBefore: true,
            spacing: { before: 400, after: 200 },
            children: [new TextRun({ text: "VIII. EVIDENCIAS FOTOGRÁFICAS", bold: true, size: 30, color: primaryColor, font: fontFamily })],
        }));
        
        const imageRows: DocxTableRow[] = [];
        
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

        for (let i = 0; i < data.images.length; i += 2) {
            const img1 = data.images[i];
            const img2 = data.images[i+1];
            const cells = [
                new DocxTableCell({
                    children: [
                        new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [getImageRun(img1)],
                        }),
                        new Paragraph({ 
                            alignment: AlignmentType.CENTER, 
                            spacing: { before: 120 }, 
                            children: [
                                new TextRun({ 
                                    text: img1.description || 'Evidencia fotográfica',
                                    size: 18, 
                                    italics: true, 
                                    font: fontFamily 
                                })
                            ] 
                        }),
                    ],
                    width: { size: 50, type: WidthType.PERCENTAGE },
                })
            ];
            if (img2) {
                cells.push(new DocxTableCell({
                    children: [
                        new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [getImageRun(img2)],
                        }),
                        new Paragraph({ 
                            alignment: AlignmentType.CENTER, 
                            spacing: { before: 120 }, 
                            children: [
                                new TextRun({ 
                                    text: img2.description || 'Evidencia fotográfica',
                                    size: 18, 
                                    italics: true, 
                                    font: fontFamily 
                                })
                            ] 
                        }),
                    ],
                    width: { size: 50, type: WidthType.PERCENTAGE },
                }));
            } else {
                cells.push(new DocxTableCell({ children: [], width: { size: 50, type: WidthType.PERCENTAGE } }));
            }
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
        rows: [
            new DocxTableRow({
                children: [
                    new DocxTableCell({
                        children: footerChildren,
                    }),
                ]
            })
        ]
    }));

    const docObj = new Document({ sections: [{ children: docChildren }] });
    const blob = await Packer.toBlob(docObj);
    saveAs(blob, `Informe_Tecnico_${data.asflName.replace(/\s+/g, '_')}.docx`);
}
