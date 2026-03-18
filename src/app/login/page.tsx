'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/components/auth-provider';
import { useState } from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Logo, CasflLogo } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const success = login(email, password);
    
    if (!success) {
      toast({
        variant: 'destructive',
        title: 'Error de acceso',
        description: 'Credenciales inválidas. Por favor verifique su correo y contraseña.',
      });
      setIsLoading(false);
    }
  };
  
  const bgImage = PlaceHolderImages.find(img => img.id === 'login-background');

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center p-4">
      <div className="absolute inset-0 z-0">
        {bgImage && (
            <Image
                src={bgImage.imageUrl}
                alt={bgImage.description}
                data-ai-hint={bgImage.imageHint}
                fill
                className="object-cover"
                priority
            />
        )}
        <div className="absolute inset-0 bg-primary/60 backdrop-blur-[3px] mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
      </div>

      <Card className="relative z-10 w-full max-w-[480px] shadow-2xl border-white/20 bg-white/95 backdrop-blur-xl overflow-hidden rounded-[2.5rem]">
        <CardContent className="p-8 md:p-12">
          <div className="flex flex-col justify-center items-center mb-10">
              <Logo className="h-32 w-32 text-primary" />
              <div className="mt-6 flex flex-col items-center">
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
              </div>
              <div className="mt-8 px-4 py-2 bg-primary/5 rounded-full border border-primary/10">
                <span className="text-[14px] font-body font-black text-primary uppercase tracking-[0.15em] text-center leading-none">
                  SISTEMA DE INSPECCIÓN ASFL
                </span>
              </div>
          </div>

          <form onSubmit={handleLogin} className="grid gap-6">
            <div className="grid gap-2.5">
              <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Correo Institucional</Label>
              <Input
                id="email"
                type="email"
                placeholder="usuario@cultura.gob.do"
                required
                className="h-12 border-primary/10 focus:ring-primary/20 bg-white shadow-sm font-bold"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2.5">
              <div className="flex items-center">
                <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Contraseña</Label>
                <button
                  type="button"
                  className="ml-auto inline-block text-[10px] font-bold underline text-muted-foreground hover:text-primary transition-colors"
                  onClick={(e) => {
                    e.preventDefault();
                    toast({
                      title: "Recuperación de cuenta",
                      description: "Contacte al departamento de TI del Ministerio para restablecer su clave.",
                    });
                  }}
                >
                  ¿Olvidó su contraseña?
                </button>
              </div>
              <Input 
                id="password" 
                type="password" 
                required
                className="h-12 border-primary/10 focus:ring-primary/20 bg-white shadow-sm font-bold"
                value={password}
                onChange={(e) => setPassword(e.target.value)} 
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full h-14 text-base font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 mt-2" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                  Iniciando...
                </>
              ) : (
                'Acceder al Sistema'
              )}
            </Button>
          </form>
          
          <div className="mt-10 text-center space-y-4 flex flex-col items-center">
            <CasflLogo className="h-8 w-auto opacity-80" />
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Acceso restringido a personal autorizado
              </p>
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.1em]">
                Centro Nacional de fomento y promoción de la ASFL (CASFL)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}