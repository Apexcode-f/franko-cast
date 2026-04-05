import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, User, ShieldAlert, Fingerprint } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useAuthStore, MOCK_ADMIN, MOCK_VOTER, MOCK_GUEST_VOTER } from '@/store/useAuthStore';
import { ThemeToggle } from '@/components/ThemeToggle';
import { SEO } from '@/components/SEO';
export function AuthPage() {
  const navigate = useNavigate();
  const login = useAuthStore(s => s.login);
  const handleLogin = (role: 'admin' | 'voter' | 'guest') => {
    let user;
    if (role === 'admin') user = MOCK_ADMIN;
    else if (role === 'voter') user = MOCK_VOTER;
    else user = MOCK_GUEST_VOTER;
    login(user);
    navigate(role === 'admin' ? '/admin' : '/voter');
  };
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "FrankoCast Ghana",
    "url": window.location.origin,
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${window.location.origin}/voter?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };
  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-2">
      <SEO 
        title="Secure Registry Portal" 
        jsonLd={websiteSchema}
        preloadAssets={['https://images.unsplash.com/photo-1540910419892-f0c74b0e8968?auto=format&fit=crop&q=80&w=1200']}
      />
      <ThemeToggle />
      <div className="flex-1 lg:flex flex-col justify-center p-8 sm:p-12 md:p-16 lg:p-20 bg-brand-dark text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-mesh opacity-20" />
        <div className="relative z-10 space-y-6 max-w-xl">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-orange-600 flex items-center justify-center shadow-lg">
              <ShieldCheck className="h-10 w-10" />
            </div>
            <h1 className="text-3xl font-display font-bold tracking-tight">FrankoCast</h1>
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold leading-[1.1]">
              Secure. <span className="text-orange-500">Ghana.</span> Elections.
            </h2>
            <p className="text-lg sm:text-xl text-slate-400 font-medium">
              Enterprise-grade electoral integrity powered by FrankoCast verifiable phone identities.
            </p>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center p-6 sm:p-12 lg:p-24 bg-background">
        <Card className="w-full max-w-md shadow-2xl border-none bg-card/50 backdrop-blur rounded-3xl overflow-hidden">
          <CardHeader className="text-center space-y-3 pb-8 pt-10">
            <CardTitle className="text-3xl font-bold tracking-tight">Identity Portal</CardTitle>
            <CardDescription className="text-base">Verify your role to access FrankoCast</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pb-12">
            <Button
              size="lg"
              className="w-full h-16 text-lg sm:text-xl gap-4 bg-orange-600 hover:bg-orange-700 shadow-xl shadow-orange-500/10 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] text-white"
              onClick={() => handleLogin('voter')}
            >
              <User className="h-6 w-6" /> Verified Login
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full h-16 text-lg sm:text-xl gap-4 border-2 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] bg-card"
              onClick={() => handleLogin('guest')}
            >
              <Fingerprint className="h-6 w-6" /> New Registration
            </Button>
            <div className="relative py-6">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-[0.2em] font-bold"><span className="bg-background px-4 text-muted-foreground/60">Official Command</span></div>
            </div>
            <Button
              variant="ghost"
              size="lg"
              className="w-full h-14 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl"
              onClick={() => handleLogin('admin')}
            >
              <ShieldAlert className="h-5 w-5 mr-3" /> Command Center
            </Button>
          </CardContent>
        </Card>
        <p className="mt-10 text-xs text-center text-muted-foreground uppercase tracking-widest font-bold opacity-40">
          Powered by Global Durable Objects
        </p>
      </div>
    </div>
  );
}