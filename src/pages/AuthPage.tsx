import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, User, ShieldAlert, UserPlus, Fingerprint } from 'lucide-react';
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
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <SEO title="Registry Portal" />
      <ThemeToggle />
      <div className="hidden lg:flex flex-col justify-center p-12 bg-civic-dark text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-mesh opacity-20" />
        <div className="relative z-10 space-y-6 max-w-xl">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-10 w-10 text-blue-500" />
            <h1 className="text-3xl font-display font-bold">CivicCast Ghana</h1>
          </div>
          <h2 className="text-5xl font-display font-bold leading-tight">Secure. <span className="text-blue-500">Anonymous.</span> Verifiable.</h2>
          <p className="text-xl text-slate-300">Identity verification powered by unique Ghana phone number mapping.</p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center p-8 bg-background">
        <Card className="w-full max-w-md shadow-2xl border-none bg-card/50 backdrop-blur">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-3xl font-bold">Identity Portal</CardTitle>
            <CardDescription>Select your access mode to continue</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              size="lg"
              className="w-full h-16 text-lg gap-3 bg-blue-600 hover:bg-blue-700 shadow-lg text-white"
              onClick={() => handleLogin('voter')}
            >
              <User className="h-6 w-6" /> Verified Login
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full h-16 text-lg gap-3 border-2"
              onClick={() => handleLogin('guest')}
            >
              <Fingerprint className="h-6 w-6" /> New Registration
            </Button>
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Internal Affairs</span></div>
            </div>
            <Button
              variant="ghost"
              size="lg"
              className="w-full h-12 text-muted-foreground hover:text-foreground"
              onClick={() => handleLogin('admin')}
            >
              <ShieldAlert className="h-5 w-5 mr-2" /> Official Command Center
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}