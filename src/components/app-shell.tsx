
'use client';

import Link from 'next/link';
import {
  FileText,
  LogOut,
  Settings,
  Shield,
  User,
  Save,
  FileDown,
  ChevronRight,
  UserCircle,
  Palette,
  Type,
  ImageIcon,
  Upload,
  Trash2,
  PenTool,
  Loader2
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth, DEFAULT_REPORT_CONFIG } from '@/components/auth-provider';
import { Logo, BrandLogo } from './icons';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from '@/components/ui/sidebar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ReportConfig, LogoData } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';

const navItems = [
    { href: '/inspections', label: 'Inspecciones', icon: FileText },
    { href: '/asfls', label: 'ASFLs', icon: Shield },
];

function AppSidebar() {
  const pathname = usePathname();
  const { setOpen, state } = useSidebar();
  const isCollapsed = state === 'collapsed';
  
  return (
    <Sidebar 
      collapsible="icon"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      className="transition-all duration-300 ease-in-out border-r border-border shadow-2xl bg-white"
    >
      <SidebarHeader className={cn(
        "flex flex-col items-center justify-center transition-all duration-300 border-b",
        isCollapsed ? "py-4 h-16 px-0" : "py-6 h-auto px-2"
      )}>
        <Link href="/" className="flex flex-col items-center gap-4 w-full overflow-hidden group">
          <div className={cn(
            "flex items-center justify-center transition-all duration-300 shrink-0",
            isCollapsed ? "h-8 w-8" : "h-20 w-20"
          )}>
            <Logo className="h-full w-full text-primary transition-transform group-hover:scale-105" />
          </div>
          <div className={cn(
            "flex flex-col items-center transition-all duration-300 overflow-hidden",
            isCollapsed ? "opacity-0 h-0 w-0" : "opacity-100 h-auto w-auto px-2"
          )}>
            <span className="text-[11px] font-artifex font-normal tracking-wide text-primary/80 uppercase leading-none text-center whitespace-nowrap">
              Gobierno de la
            </span>
            <span className="mt-0.5 text-[14px] font-trajan font-bold tracking-tighter text-primary uppercase leading-tight text-center whitespace-nowrap">
              República Dominicana
            </span>
            <div className="h-[1px] w-1/2 bg-red-600 mt-1 mb-1 rounded-full" />
            <span className="text-[14px] font-trajan font-bold text-red-600 uppercase tracking-tight text-center whitespace-nowrap">
              Ministerio de Cultura
            </span>
            <span className="mt-3 text-[16px] font-body font-black text-primary uppercase tracking-tight leading-tight text-center">
              Sistema de Inspección ASFL
            </span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu className="px-2 py-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton 
                  asChild 
                  isActive={isActive}
                  tooltip={item.label}
                  className={cn(
                    "transition-all h-12 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/5",
                    isActive && "bg-primary/10 text-primary font-bold shadow-sm border border-primary/10",
                    isCollapsed ? "px-0" : "px-3"
                  )}
                >
                  <Link href={item.href} className="flex items-center w-full">
                    <item.icon className={cn(
                      "h-5 w-5 shrink-0 transition-all",
                      isActive ? "text-primary" : "text-muted-foreground/60",
                      isCollapsed ? "mx-auto" : "mr-3"
                    )} />
                    {!isCollapsed && <span className="font-bold truncate uppercase text-[11px] tracking-widest">{item.label}</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className={cn(
        "border-t p-4 transition-all duration-300 flex flex-col items-center gap-4",
        isCollapsed ? "opacity-0 h-0 p-0" : "opacity-100"
      )}>
        {!isCollapsed && (
          <>
            <BrandLogo className="h-12 w-12 text-primary opacity-20 hover:opacity-100 transition-all" />
            <div className="text-[9px] text-muted-foreground/40 text-center font-bold uppercase tracking-widest">
              v1.0.5 - Entorno Seguro
            </div>
          </>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}

function Header() {
  const { user, logout, updateUser } = useAuth();
  const { toast } = useToast();
  const pathname = usePathname();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [profileName, setProfileName] = useState('');
  const [profileTitle, setProfileTitle] = useState('');
  const [profileSignature, setProfileSignature] = useState<LogoData | null>(null);
  const [reportConfig, setReportConfig] = useState<ReportConfig>(DEFAULT_REPORT_CONFIG);

  useEffect(() => {
    if (user && isProfileOpen) {
      setProfileName(user.name || '');
      setProfileTitle(user.title || '');
      setProfileSignature(user.signature || null);
      setReportConfig(user.reportConfig || DEFAULT_REPORT_CONFIG);
    }
  }, [user, isProfileOpen]);

  const currentNav = navItems.find(i => 
    pathname === i.href || (i.href !== '/' && pathname.startsWith(i.href))
  );

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      await updateUser({ 
        name: profileName, 
        title: profileTitle, 
        signature: profileSignature,
        reportConfig: reportConfig 
      });
      
      toast({ 
        title: "Cambios guardados", 
        description: "Tu perfil y formato de reporte han sido sincronizados permanentemente." 
      });
      
      setIsProfileOpen(false);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: "Error de sincronización",
        description: "No se pudo guardar en la nube. Tus cambios se mantienen localmente por ahora."
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUpload = (side: 'left' | 'right' | 'signature', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (!dataUrl || dataUrl.trim() === '') return;

      const img = new (window as any).Image();
      img.onload = () => {
        const logoData: LogoData = {
          url: dataUrl,
          width: img.width,
          height: img.height
        };

        if (side === 'signature') {
          setProfileSignature(logoData);
        } else {
          setReportConfig(prev => ({
            ...prev,
            [side === 'left' ? 'logoLeft' : 'logoRight']: logoData
          }));
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-card/80 backdrop-blur-md px-4 lg:h-[60px] lg:px-6 sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <BrandLogo className="h-8 w-8 text-primary" />
        <div className="h-4 w-px bg-border hidden md:block" />
        <h2 className="hidden md:block text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">
          Panel de Control {currentNav ? `/ ${currentNav.label}` : ''}
        </h2>
      </div>
      <div className="w-full flex-1" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 border border-border/40 hover:bg-accent/50 transition-all shadow-sm">
            <User className="h-5 w-5 text-primary" />
            <span className="sr-only">Toggle user menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 shadow-2xl">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-bold leading-none text-primary">{user?.name}</p>
              <p className="text-[10px] text-muted-foreground font-medium uppercase truncate">{user?.title || 'Sin Cargo'}</p>
              <p className="text-xs leading-none text-muted-foreground opacity-60">{user?.email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="cursor-pointer group" onClick={() => setIsProfileOpen(true)}>
            <Settings className="mr-2 h-4 w-4 transition-transform group-hover:rotate-45" />
            <span>Configuración Perfil</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10">
            <LogOut className="mr-2 h-4 w-4" />
            <span>Cerrar Sesión</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden rounded-3xl border-primary/10 shadow-2xl">
          <DialogHeader className="p-6 bg-primary/5 border-b shrink-0">
            <DialogTitle className="font-black text-primary uppercase text-xl">Identidad y Formato Institucional</DialogTitle>
            <DialogDescription className="text-xs font-bold uppercase text-muted-foreground">Tus cambios se sincronizarán permanentemente con tu cuenta en la nube.</DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="w-full justify-start h-auto p-4 bg-transparent border-b rounded-none gap-6">
              <TabsTrigger value="profile" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-2 text-[10px] font-black uppercase tracking-widest gap-2">
                <UserCircle className="h-4 w-4" /> Mi Perfil
              </TabsTrigger>
              <TabsTrigger value="report" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-2 text-[10px] font-black uppercase tracking-widest gap-2">
                <FileDown className="h-4 w-4" /> Formato Predeterminado
              </TabsTrigger>
            </TabsList>

            <div className="max-h-[65vh] overflow-y-auto">
              <div className="p-6">
                <TabsContent value="profile" className="space-y-8 mt-0">
                  <div className="grid gap-6">
                    <div className="grid gap-2">
                      <Label htmlFor="name" className="text-[10px] font-black uppercase">Nombre Completo</Label>
                      <Input id="name" value={profileName} onChange={(e) => setProfileName(e.target.value)} className="h-11 font-bold" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="title" className="text-[10px] font-black uppercase">Cargo / Función Personal</Label>
                      <Input id="title" value={profileTitle} onChange={(e) => setProfileTitle(e.target.value)} className="h-11 font-bold" placeholder="Ej: Inspector(a) Técnico(a)" />
                      <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter italic">Aparecerá bajo tu nombre en la firma del informe.</p>
                    </div>

                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black uppercase text-primary border-b pb-2 flex items-center gap-2"><PenTool className="h-3 w-3" /> Firma Digital</h4>
                        <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed rounded-2xl bg-muted/10 relative group min-h-[140px] justify-center">
                            {profileSignature?.url && profileSignature.url.trim() !== '' ? (
                                <div className="relative w-full max-w-[300px] p-2 bg-white rounded-xl shadow-sm border">
                                    <div className="relative h-20 w-full">
                                        <Image 
                                          src={profileSignature.url} 
                                          alt="Firma Digital" 
                                          fill 
                                          className="object-contain" 
                                          unoptimized={profileSignature.url.startsWith('data:')}
                                        />
                                    </div>
                                    <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full shadow-lg" onClick={() => setProfileSignature(null)}><Trash2 className="h-3 w-3" /></Button>
                                </div>
                            ) : (
                                <label className="cursor-pointer flex flex-col items-center gap-2">
                                    <Upload className="h-6 w-6 text-primary/40" />
                                    <span className="text-[10px] font-black uppercase text-primary/60">Cargar Firma (Imagen)</span>
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleLogoUpload('signature', e)} />
                                </label>
                            )}
                            <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter text-center max-w-[250px]">Se recomienda usar una imagen con fondo transparente.</p>
                        </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="report" className="space-y-8 mt-0">
                  <div className="grid gap-8">
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black uppercase text-primary border-b pb-2 flex items-center gap-2"><ImageIcon className="h-3 w-3" /> Logotipos del Informe</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase text-muted-foreground">Logo Izquierdo (Gobierno/Ministerio)</Label>
                                <div className="flex flex-col items-center gap-4 p-4 border-2 border-dashed rounded-2xl bg-muted/10 relative group min-h-[180px] justify-center">
                                    {reportConfig.logoLeft?.url && reportConfig.logoLeft.url.trim() !== '' ? (
                                        <div className="relative w-full p-2">
                                            <div className="relative h-32 w-full">
                                                <Image 
                                                  src={reportConfig.logoLeft.url} 
                                                  alt="Logo Izquierdo" 
                                                  fill 
                                                  className="object-contain" 
                                                  unoptimized={reportConfig.logoLeft.url.startsWith('data:')}
                                                />
                                            </div>
                                            <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full shadow-lg" onClick={() => setReportConfig(prev => ({ ...prev, logoLeft: null }))}><Trash2 className="h-3 w-3" /></Button>
                                        </div>
                                    ) : (
                                        <label className="cursor-pointer flex flex-col items-center gap-2">
                                            <Upload className="h-6 w-6 text-primary/40" />
                                            <span className="text-[10px] font-black uppercase text-primary/60">Cargar Imagen</span>
                                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleLogoUpload('left', e)} />
                                        </label>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase text-muted-foreground">Logo Derecho (CASFL/Entidad)</Label>
                                <div className="flex flex-col items-center gap-4 p-4 border-2 border-dashed rounded-2xl bg-muted/10 relative group min-h-[180px] justify-center">
                                    {reportConfig.logoRight?.url && reportConfig.logoRight.url.trim() !== '' ? (
                                        <div className="relative w-full p-2">
                                            <div className="relative h-32 w-full">
                                                <Image 
                                                  src={reportConfig.logoRight.url} 
                                                  alt="Logo Derecho" 
                                                  fill 
                                                  className="object-contain" 
                                                  unoptimized={reportConfig.logoRight.url.startsWith('data:')}
                                                />
                                            </div>
                                            <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full shadow-lg" onClick={() => setReportConfig(prev => ({ ...prev, logoRight: null }))}><Trash2 className="h-3 w-3" /></Button>
                                        </div>
                                    ) : (
                                        <label className="cursor-pointer flex flex-col items-center gap-2">
                                            <Upload className="h-6 w-6 text-primary/40" />
                                            <span className="text-[10px] font-black uppercase text-primary/60">Cargar Imagen</span>
                                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleLogoUpload('right', e)} />
                                        </label>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black uppercase text-primary border-b pb-2 flex items-center gap-2"><Settings className="h-3 w-3" /> Textos Oficiales</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase">Gobierno</Label>
                                <Input value={reportConfig.governmentName} onChange={(e) => setReportConfig({...reportConfig, governmentName: e.target.value})} className="h-10 text-xs font-bold" />
                            </div>
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase">Ministerio</Label>
                                <Input value={reportConfig.departmentName} onChange={(e) => setReportConfig({...reportConfig, departmentName: e.target.value})} className="h-10 text-xs font-bold" />
                            </div>
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase">Entidad Firma</Label>
                                <Input value={reportConfig.signatureEntity} onChange={(e) => setReportConfig({...reportConfig, signatureEntity: e.target.value})} className="h-10 text-xs font-bold" />
                            </div>
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase">Etiqueta Firma</Label>
                                <Input value={reportConfig.signatureLabel} onChange={(e) => setReportConfig({...reportConfig, signatureLabel: e.target.value})} className="h-10 text-xs font-bold" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black uppercase text-primary border-b pb-2 flex items-center gap-2"><Palette className="h-3 w-3" /> Estilo Visual del Word</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase">Color Primario (HEX)</Label>
                                <div className="flex items-center gap-2">
                                    <div className="h-10 w-10 rounded-md border" style={{ backgroundColor: `#${reportConfig.primaryColor}` }} />
                                    <Input value={reportConfig.primaryColor} onChange={(e) => setReportConfig({...reportConfig, primaryColor: e.target.value.replace('#', '')})} className="h-10 text-xs font-mono font-bold" maxLength={6} />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase">Color Acento (HEX)</Label>
                                <div className="flex items-center gap-2">
                                    <div className="h-10 w-10 rounded-md border" style={{ backgroundColor: `#${reportConfig.accentColor}` }} />
                                    <Input value={reportConfig.accentColor} onChange={(e) => setReportConfig({...reportConfig, accentColor: e.target.value.replace('#', '')})} className="h-10 text-xs font-mono font-bold" maxLength={6} />
                                </div>
                            </div>
                            <div className="grid gap-2 md:col-span-2">
                                <Label className="text-[10px] font-black uppercase flex items-center gap-2"><Type className="h-3 w-3"/> Tipo de Fuente Predeterminada</Label>
                                <Select value={reportConfig.fontFamily} onValueChange={(val) => setReportConfig({...reportConfig, fontFamily: val})}>
                                    <SelectTrigger className="h-11 font-bold text-xs">
                                        <SelectValue placeholder="Seleccionar fuente..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Calibri" className="text-xs font-medium">Calibri (Predeterminado Word)</SelectItem>
                                        <SelectItem value="Arial" className="text-xs font-medium">Arial (Clásico Institucional)</SelectItem>
                                        <SelectItem value="Inter" className="text-xs font-medium">Inter (Moderno y Legible)</SelectItem>
                                        <SelectItem value="Times New Roman" className="text-xs font-medium">Times New Roman (Formal Serifa)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                  </div>
                </TabsContent>
              </div>
            </div>
          </Tabs>

          <DialogFooter className="p-6 border-t bg-muted/20">
            <Button onClick={handleSaveChanges} disabled={isSaving} className="w-full font-black uppercase tracking-widest h-12 shadow-xl shadow-primary/20">
              {isSaving ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sincronizando...</>
              ) : (
                <><Save className="mr-2 h-4 w-4" /> Guardar Cambios Permanentes</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex min-h-screen w-full bg-background/50">
        <AppSidebar />
        <SidebarInset className="flex flex-col min-w-0 shadow-inner">
          <Header />
          <main className="flex-1 overflow-y-auto bg-muted/20">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
