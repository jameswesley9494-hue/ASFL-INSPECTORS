'use client';

import * as React from 'react';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { ASFL_DIRECTORY } from '@/lib/asfl-data';
import { ArrowLeft, Building2, Trash2, MapPin, Phone, Mail, Globe, Save, Loader2, FileIcon, Info, Plus, CheckCircle2, RefreshCw, HelpCircle } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { ASFL, ASFLMember, ASFLDocument } from '@/lib/types';
import { useFirestore, useDoc, errorEmitter, FirestorePermissionError } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

export default function AsflProfilePage({ params }: { params: Promise<{ rnc: string }> }) {
  const unwrappedParams = React.use(params);
  const rnc = unwrappedParams.rnc;
  const { toast } = useToast();
  const db = useFirestore();

  const asflRef = useMemo(() => db ? doc(db, 'asfls', rnc) : null, [db, rnc]);
  const { data: firestoreAsfl, loading: firestoreLoading } = useDoc<ASFL>(asflRef);
  
  const staticAsfl = useMemo(() => ASFL_DIRECTORY.find(a => a.rnc === rnc), [rnc]);

  const [asfl, setAsfl] = useState<ASFL | null>(() => {
    if (staticAsfl) {
      return {
        ...staticAsfl,
        rnc: rnc,
        status: staticAsfl.status || 'Activa',
        members: staticAsfl.members || [],
        documents: staticAsfl.documents || [],
        socialLinks: staticAsfl.socialLinks || { web: '', instagram: '', facebook: '', youtube: '' }
      };
    }
    return null;
  });

  const [isSaving, setIsSaving] = useState(false);
  const [hasStartedEditing, setHasStartedEditing] = useState(false);
  const [newMember, setNewMember] = useState<ASFLMember>({ name: '', role: '', cedula: '', email: '', telefono: '' });

  useEffect(() => {
    if (!firestoreLoading && firestoreAsfl && !hasStartedEditing) {
      setAsfl(prev => {
        const base = prev || {
          rnc: rnc,
          name: staticAsfl?.name || firestoreAsfl.name || 'Sin nombre',
          status: 'Activa',
          email: '',
          phone: '',
          location: '',
          address: ''
        };

        return {
          ...base,
          ...firestoreAsfl,
          members: firestoreAsfl.members || base.members || [],
          documents: firestoreAsfl.documents || base.documents || [],
          socialLinks: { ...(base.socialLinks || {}), ...(firestoreAsfl.socialLinks || {}) }
        };
      });
    }
  }, [firestoreAsfl, firestoreLoading, staticAsfl, rnc, hasStartedEditing]);

  const handleUpdateField = useCallback((field: keyof ASFL, value: any) => {
    setHasStartedEditing(true);
    setAsfl(prev => prev ? { ...prev, [field]: value } : null);
  }, []);

  const handleUpdateNestedField = useCallback((parent: 'socialLinks' | 'contactoPrincipal', field: string, value: string) => {
    setHasStartedEditing(true);
    setAsfl(prev => {
      if (!prev) return null;
      const currentParent = (prev[parent] as any) || {};
      return {
        ...prev,
        [parent]: { ...currentParent, [field]: value }
      };
    });
  }, []);

  const handleUpdateMemberField = useCallback((idx: number, field: keyof ASFLMember, value: string) => {
    setHasStartedEditing(true);
    setAsfl(prev => {
      if (!prev) return null;
      const updatedMembers = [...(prev.members || [])];
      updatedMembers[idx] = { ...updatedMembers[idx], [field]: value };
      return { ...prev, members: updatedMembers };
    });
  }, []);

  const sanitize = (obj: any): any => {
    if (obj === undefined) return null;
    if (obj === null || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(sanitize);
    const sanitized: any = {};
    for (const key in obj) {
      sanitized[key] = sanitize(obj[key]);
    }
    return sanitized;
  };

  const handleSave = async () => {
    if (!asfl) return;

    setIsSaving(true);
    const dataToSave = { ...asfl, rnc: rnc };
    const sanitizedData = sanitize(dataToSave);
    
    if (asflRef) {
      setDoc(asflRef, sanitizedData, { merge: true })
        .then(() => {
          setIsSaving(false);
          setHasStartedEditing(false);
          toast({ 
            title: "¡Cambios Sincronizados!", 
            description: "Información actualizada en el perfil institucional." 
          });
        })
        .catch((serverError) => {
          setIsSaving(false);
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: asflRef.path,
            operation: 'write',
            requestResourceData: sanitizedData,
          }));
        });
    } else {
      setIsSaving(false);
      toast({ variant: 'destructive', title: "Error de Conexión", description: "No se pudo conectar con la base de datos." });
    }
  };

  const formatPhone = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 10);
    let formatted = digits;
    if (digits.length > 3 && digits.length <= 6) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
    } else if (digits.length > 6) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    return formatted;
  };

  const formatCedula = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 11);
    let formatted = digits;
    if (digits.length > 3 && digits.length <= 10) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
    } else if (digits.length > 10) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3, 10)}-${digits.slice(10)}`;
    }
    return formatted;
  };

  const addMember = () => {
    if (!asfl || !newMember.name || !newMember.role) return;
    const members = [...(asfl.members || []), newMember];
    handleUpdateField('members', members);
    setNewMember({ name: '', role: '', cedula: '', email: '', telefono: '' });
  };

  const removeMember = (idx: number) => {
    if (!asfl) return;
    const members = [...(asfl.members || [])];
    members.splice(idx, 1);
    handleUpdateField('members', members);
  };

  if (!asfl && firestoreLoading) {
      return (
          <AppShell>
              <div className="flex h-[70vh] items-center justify-center">
                  <div className="text-center space-y-4">
                      <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto opacity-40" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Localizando Organización...</p>
                  </div>
              </div>
          </AppShell>
      );
  }

  return (
    <AppShell>
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b pb-6">
          <div className="flex items-start gap-4 flex-1">
            <Link href="/asfls" passHref>
              <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 border bg-background mt-1">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="space-y-1">
              <h1 className="text-2xl md:text-3xl font-black tracking-tight font-headline text-primary uppercase leading-tight break-words max-w-[600px]">
                {asfl?.name}
              </h1>
              <div className="flex items-center gap-3">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  RNC: {asfl?.rnc}
                </p>
                
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className={cn(
                        "flex items-center gap-1 px-2 py-0.5 rounded-full border shadow-sm cursor-help",
                        db ? "bg-green-50 text-green-600 border-green-100" : "bg-blue-50 text-blue-600 border-blue-100"
                      )}>
                        {db ? <CheckCircle2 className="h-3 w-3" /> : <RefreshCw className="h-3 w-3 animate-spin" />}
                        <span className="text-[8px] font-black uppercase">
                          {db ? (firestoreLoading ? 'Sincronizando...' : 'Conectado') : 'Modo Offline'}
                        </span>
                        {!db && <HelpCircle className="h-2.5 w-2.5 ml-0.5 opacity-50" />}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[300px] p-4 text-[10px] font-bold uppercase leading-relaxed bg-primary text-white border-none shadow-2xl">
                      <div className="space-y-2">
                        <p className="border-b border-white/20 pb-2 text-xs">Estado de Sincronización:</p>
                        <p>
                          {db 
                            ? "Los cambios se guardan localmente y se sincronizan con la nube automáticamente. Todas tus pestañas ven la misma información." 
                            : "Los cambios se mantienen únicamente en este navegador hasta que se conecte con el Studio."}
                        </p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-2 min-w-[240px]">
            <Button 
              onClick={handleSave} 
              disabled={isSaving || !hasStartedEditing} 
              className={cn(
                "h-12 font-black uppercase tracking-widest shadow-xl transition-all w-full",
                hasStartedEditing ? "shadow-primary/20 bg-primary" : "bg-muted-foreground/20 text-muted-foreground hover:bg-muted-foreground/30"
              )}
            >
              {isSaving ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Guardando...</>
              ) : (
                <><Save className="mr-2 h-5 w-5" /> {hasStartedEditing ? 'Guardar Cambios' : 'Información al Día'}</>
              )}
            </Button>
            <div className="flex items-center justify-center gap-2">
                <p className={cn(
                    "text-[9px] font-bold uppercase tracking-tighter transition-all",
                    hasStartedEditing ? "text-accent animate-pulse" : "text-muted-foreground"
                )}>
                    {hasStartedEditing ? 'Hay ediciones pendientes de guardar' : 'Última versión visualizada'}
                </p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="mb-6 bg-muted/50 p-1 rounded-xl h-auto border w-full md:w-auto overflow-x-auto">
            <TabsTrigger value="general" className="text-[10px] font-black uppercase py-2.5 px-6 tracking-widest">General</TabsTrigger>
            <TabsTrigger value="members" className="text-[10px] font-black uppercase py-2.5 px-6 tracking-widest">Directiva</TabsTrigger>
            <TabsTrigger value="documents" className="text-[10px] font-black uppercase py-2.5 px-6 tracking-widest">Documentos</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="border-primary/10 shadow-sm overflow-hidden">
                <CardHeader className="bg-primary/5 pb-4 border-b">
                  <CardTitle className="text-xs font-black uppercase flex items-center gap-2 text-primary tracking-widest">
                    <Building2 className="h-4 w-4" /> Datos de Registro
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label className="text-[10px] font-black text-muted-foreground uppercase">Siglas</Label>
                        <Input 
                            value={asfl?.siglas || ''} 
                            onChange={(e) => handleUpdateField('siglas', e.target.value)} 
                            className="h-11 font-bold text-sm bg-muted/5"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label className="text-[10px] font-black text-muted-foreground uppercase">RNH</Label>
                        <Input value={asfl?.rnh || ''} onChange={(e) => handleUpdateField('rnh', e.target.value)} className="h-11 font-bold" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase">Órgano Sectorial</Label>
                    <Input 
                      value={asfl?.organoSectorial || ''} 
                      onChange={(e) => handleUpdateField('organoSectorial', e.target.value)} 
                      className="h-11 font-bold text-sm bg-muted/5"
                      placeholder="Indique el órgano sectorial..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label className="text-[10px] font-black text-muted-foreground uppercase">Teléfono</Label>
                      <Input 
                        value={asfl?.phone || ''} 
                        onChange={(e) => handleUpdateField('phone', formatPhone(e.target.value))} 
                        className="h-11 font-bold" 
                        placeholder="000-000-0000" 
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label className="text-[10px] font-black text-muted-foreground uppercase">E-mail</Label>
                      <Input value={asfl?.email || ''} onChange={(e) => handleUpdateField('email', e.target.value)} className="h-11 font-bold" placeholder="asfl@correo.com" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-primary/10 shadow-sm overflow-hidden">
                <CardHeader className="bg-primary/5 pb-4 border-b">
                  <CardTitle className="text-xs font-black uppercase flex items-center gap-2 text-primary tracking-widest">
                    <MapPin className="h-4 w-4" /> Ubicación
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label className="text-[10px] font-black text-muted-foreground uppercase">Provincia</Label>
                      <Input 
                        value={asfl?.location || ''} 
                        onChange={(e) => handleUpdateField('location', e.target.value)} 
                        className="h-11 font-bold text-sm bg-muted/5"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label className="text-[10px] font-black text-muted-foreground uppercase">Municipio</Label>
                      <Input 
                        value={asfl?.municipio || ''} 
                        onChange={(e) => handleUpdateField('municipio', e.target.value)} 
                        className="h-11 font-bold text-sm bg-muted/5"
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase">Dirección Detallada</Label>
                    <Textarea 
                      value={asfl?.address || ''} 
                      onChange={(e) => handleUpdateField('address', e.target.value)} 
                      className="min-h-[80px] font-bold text-sm bg-muted/5 leading-relaxed"
                      placeholder="Dirección completa..."
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-accent/10 shadow-sm md:col-span-2">
                <CardHeader className="bg-accent/5 pb-4 border-b">
                  <CardTitle className="text-xs font-black uppercase flex items-center gap-2 text-accent tracking-widest">
                    <Globe className="h-4 w-4" /> Canales Digitales
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="grid gap-2"><Label className="text-[10px] font-black text-muted-foreground uppercase">Web</Label><Input className="h-10 font-bold text-xs" placeholder="https://..." value={asfl?.socialLinks?.web || ''} onChange={(e) => handleUpdateNestedField('socialLinks', 'web', e.target.value)} /></div>
                    <div className="grid gap-2"><Label className="text-[10px] font-black text-muted-foreground uppercase">Instagram</Label><Input className="h-10 font-bold text-xs" placeholder="@usuario" value={asfl?.socialLinks?.instagram || ''} onChange={(e) => handleUpdateNestedField('socialLinks', 'instagram', e.target.value)} /></div>
                    <div className="grid gap-2"><Label className="text-[10px] font-black text-muted-foreground uppercase">Facebook</Label><Input className="h-10 font-bold text-xs" placeholder="facebook.com/..." value={asfl?.socialLinks?.facebook || ''} onChange={(e) => handleUpdateNestedField('socialLinks', 'facebook', e.target.value)} /></div>
                    <div className="grid gap-2"><Label className="text-[10px] font-black text-muted-foreground uppercase">YouTube</Label><Input className="h-10 font-bold text-xs" placeholder="youtube.com/..." value={asfl?.socialLinks?.youtube || ''} onChange={(e) => handleUpdateNestedField('socialLinks', 'youtube', e.target.value)} /></div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-primary/10 shadow-sm">
                <CardHeader className="bg-primary/5 pb-4 border-b"><CardTitle className="text-xs font-black uppercase flex items-center gap-2 text-primary tracking-widest">Identidad Corporativa</CardTitle></CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="grid gap-2"><Label className="text-[10px] font-black uppercase">¿Quiénes somos?</Label><Textarea value={asfl?.quienesSomos || ''} onChange={(e) => handleUpdateField('quienesSomos', e.target.value)} className="min-h-[120px] bg-muted/5 leading-relaxed" /></div>
                    <div className="grid gap-2"><Label className="text-[10px] font-black uppercase">Misión</Label><Textarea value={asfl?.mision || ''} onChange={(e) => handleUpdateField('mision', e.target.value)} className="min-h-[120px] bg-muted/5 leading-relaxed" /></div>
                    <div className="grid gap-2"><Label className="text-[10px] font-black uppercase">Visión</Label><Textarea value={asfl?.vision || ''} onChange={(e) => handleUpdateField('vision', e.target.value)} className="min-h-[120px] bg-muted/5 leading-relaxed" /></div>
                    <div className="grid gap-2"><Label className="text-[10px] font-black uppercase">OBJETIVOS</Label><Textarea value={asfl?.valores || ''} onChange={(e) => handleUpdateField('valores', e.target.value)} className="min-h-[120px] bg-muted/5 leading-relaxed" /></div>
                  </div>
                </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="members" className="animate-in fade-in slide-in-from-bottom-2">
            <Card className="border-primary/10 shadow-sm">
              <CardHeader className="bg-primary/5 pb-4 border-b">
                <CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-primary">Equipo Directivo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-6 border-2 border-dashed rounded-xl bg-muted/20">
                  <div className="md:col-span-5 space-y-2">
                    <Label className="text-[10px] font-black uppercase">Nombre Completo</Label>
                    <Input value={newMember.name} onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} className="h-11 bg-white" />
                  </div>
                  <div className="md:col-span-3 space-y-2">
                    <Label className="text-[10px] font-black uppercase">Cédula</Label>
                    <Input value={newMember.cedula || ''} onChange={(e) => setNewMember({ ...newMember, cedula: formatCedula(e.target.value) })} className="h-11 bg-white font-mono" placeholder="000-0000000-0" />
                  </div>
                  <div className="md:col-span-3 space-y-2">
                    <Label className="text-[10px] font-black uppercase">Cargo</Label>
                    <Input value={newMember.role} onChange={(e) => setNewMember({ ...newMember, role: e.target.value })} className="h-11 bg-white" />
                  </div>
                  <div className="md:col-span-1 flex items-end">
                    <Button type="button" onClick={addMember} className="w-full h-11 font-black uppercase">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(asfl?.members || []).map((m, idx) => (
                    <Dialog key={idx}>
                      <DialogTrigger asChild>
                        <div className="flex items-center justify-between p-4 border rounded-xl bg-card hover:shadow-md transition-all group cursor-pointer border-primary/5 hover:border-primary/20">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black uppercase border border-primary/10 shrink-0">
                              {m.name.charAt(0)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-black uppercase text-primary leading-tight">{m.name}</p>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-2 mt-1">
                                {m.role}
                              </p>
                              {m.cedula && <p className="text-[9px] font-mono text-primary/60 font-bold mt-0.5">ID: {m.cedula}</p>}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-primary"><Info className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); removeMember(idx); }} className="h-8 w-8 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        </div>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                          <DialogTitle className="font-black text-primary uppercase text-xl">Detalles del Miembro</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6 py-4">
                          <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-2xl border border-primary/10">
                            <div className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-black">{m.name.charAt(0)}</div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-black text-primary uppercase leading-tight">{m.name}</h3>
                                <p className="text-xs font-bold text-muted-foreground uppercase">{m.role}</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-1.5">
                              <Label className="text-[10px] font-black uppercase text-muted-foreground">Cargo / Función</Label>
                              <Input 
                                value={m.role || ''} 
                                onChange={(e) => handleUpdateMemberField(idx, 'role', e.target.value)} 
                                className="h-11 font-bold" 
                                placeholder="Cargo institucional..." 
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-[10px] font-black uppercase text-muted-foreground">Cédula</Label>
                              <Input 
                                value={m.cedula || ''} 
                                onChange={(e) => handleUpdateMemberField(idx, 'cedula', formatCedula(e.target.value))} 
                                className="h-11 font-mono font-bold" 
                                placeholder="000-0000000-0" 
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-[10px] font-black uppercase text-muted-foreground">Correo Electrónico</Label>
                              <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-primary shrink-0" />
                                <Input 
                                  value={m.email || ''} 
                                  onChange={(e) => handleUpdateMemberField(idx, 'email', e.target.value)} 
                                  className="h-11 font-bold" 
                                  placeholder="correo@ejemplo.com" 
                                />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-[10px] font-black uppercase text-muted-foreground">Teléfono</Label>
                              <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-primary shrink-0" />
                                <Input 
                                  value={m.telefono || ''} 
                                  onChange={(e) => handleUpdateMemberField(idx, 'telefono', formatPhone(e.target.value))} 
                                  className="h-11 font-bold" 
                                  placeholder="000-000-0000" 
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="animate-in fade-in slide-in-from-bottom-2">
            <Card className="border-primary/10 shadow-sm">
              <CardHeader className="bg-primary/5 pb-4 border-b"><CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-primary">Expediente Documental</CardTitle></CardHeader>
              <CardContent className="space-y-6 pt-6">
                <Label htmlFor="file-up" className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-primary/20 rounded-2xl cursor-pointer hover:bg-primary/5 transition-all">
                  <div className="w-8 h-8 mb-2 text-primary opacity-50"><FileIcon className="w-full h-full" /></div>
                  <p className="text-sm font-black uppercase text-primary">Subir Documentación</p>
                  <input id="file-up" type="file" multiple className="hidden" onChange={(e) => {
                      const files = e.target.files;
                      if (!files || !asfl) return;
                      Array.from(files).forEach(file => {
                          const reader = new FileReader();
                          reader.onload = () => {
                              const newDoc: ASFLDocument = {
                                  name: file.name,
                                  type: file.type,
                                  url: reader.result as string,
                                  uploadDate: new Date().toISOString()
                              };
                              handleUpdateField('documents', [...(asfl.documents || []), newDoc]);
                          };
                          reader.readAsDataURL(file);
                      });
                  }} />
                </Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(asfl?.documents || []).map((d, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-4 border rounded-xl bg-card hover:bg-muted/30">
                      <div className="h-10 w-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary"><FileIcon className="h-5 w-5" /></div>
                      <div className="flex-1 truncate"><p className="text-xs font-black uppercase truncate text-primary">{d.name}</p><p className="text-[9px] font-bold text-muted-foreground">{new Date(d.uploadDate).toLocaleDateString()}</p></div>
                      <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => {
                        const docs = [...(asfl.documents || [])];
                        docs.splice(idx, 1);
                        handleUpdateField('documents', docs);
                      }}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
