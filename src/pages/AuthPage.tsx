import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, User, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useAuthStore, MOCK_ADMIN, MOCK_VOTER } from '@/store/useAuthStore';
import { ThemeToggle } from '@/components/ThemeToggle';
export function AuthPage() {
  const navigate = useNavigate();
  const login = useAuthStore(s => s.login);
  const handleLogin = (role: 'admin' | 'voter') => {
    const mockUser = role === 'admin' ? MOCK_ADMIN : MOCK_VOTER;
    login(mockUser);
    navigate(role === 'admin' ? '/admin' : '/voter');
  };
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <ThemeToggle />
      <div className="hidden lg:flex flex-col justify-center p-12 bg-civic-dark text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-mesh opacity-20" />
        <div className="relative z-10 space-y-6 max-w-xl">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-10 w-10 text-blue-500" />
            <h1 className="text-3xl font-display font-bold">CivicCast Ghana</h1>
          </div>
          <h2 className="text-5xl font-display font-bold leading-tight">
            The Future of <span className="text-blue-500">Secure</span> Ghana Elections.
          </h2>
          <p className="text-xl text-slate-300">
            Enterprise-grade anti-dupe verification with Ghana phone number mapping and real-time verifiable results.
          </p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center p-8 bg-background">
        <Card className="w-full max-w-md shadow-2xl border-none bg-card/50 backdrop-blur">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-3xl font-bold">Registry Portal</CardTitle>
            <CardDescription>Verified Access for Registered Voters & Officials</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              size="lg"
              className="w-full h-16 text-lg gap-3 bg-blue-600 hover:bg-blue-700 shadow-lg transition-all hover:scale-[1.02] text-white"
              onClick={() => handleLogin('voter')}
            >
              <User className="h-6 w-6" />
              Enter Voter Portal
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Electoral Management</span>
              </div>
            </div>
            <Button
              variant="outline"
              size="lg"
              className="w-full h-16 text-lg gap-3 border-2 transition-all hover:scale-[1.02]"
              onClick={() => handleLogin('admin')}
            >
              <ShieldAlert className="h-6 w-6" />
              Command Center
            </Button>
          </CardContent>
        </Card>
        <p className="mt-8 text-sm text-muted-foreground">
          © 2024 CivicCast Ghana. All ballots cryptographically sealed via phone verification.
        </p>
      </div>
    </div>
  );
}