import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, User, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useAuthStore, MOCK_ADMIN, MOCK_VOTER } from '@/store/useAuthStore';
import { ThemeToggle } from '@/components/ThemeToggle';
import { SEO } from '@/components/SEO';
export function HomePage() {
  const navigate = useNavigate();
  // Strict selector pattern: stable functions only
  const login = useAuthStore(s => s.login);
  const handleLogin = (role: 'admin' | 'voter') => {
    const user = role === 'admin' ? MOCK_ADMIN : MOCK_VOTER;
    login(user);
    navigate(role === 'admin' ? '/admin' : '/voter');
  };
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <SEO
        title="FrankoCast Ghana - Secure Online Voting Platform"
        description="Enterprise-grade anonymous voting for Ghana elections. Protect the integrity of the vote with FrankoCast phone-based verification and real-time results."
        ogImage="https://images.unsplash.com/photo-1540910419892-f0c74b0e8968?auto=format&fit=crop&q=80&w=1200"
      />
      <ThemeToggle />
      <div className="hidden lg:flex flex-col justify-center p-12 bg-brand-dark text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-mesh opacity-20" />
        <div className="relative z-10 space-y-6 max-w-xl">
          <div className="flex items-center gap-3">
            <div className="bg-orange-600 p-2 rounded-lg">
              <ShieldCheck className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-display font-bold">FrankoCast Ghana</h1>
          </div>
          <h2 className="text-5xl font-display font-bold leading-tight">
            The Future of <span className="text-orange-500">Secure</span> Ghana Elections.
          </h2>
          <p className="text-xl text-slate-300">
            Protecting the integrity of the vote with FrankoCast phone-based anti-duplication and anonymous balloting.
          </p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center p-8 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center">
          <Card className="w-full max-w-md shadow-2xl border-none bg-card/50 backdrop-blur">
            <CardHeader className="text-center space-y-2">
              <CardTitle className="text-3xl font-bold text-foreground">Registry Portal</CardTitle>
              <CardDescription className="text-muted-foreground">Verify your identity to proceed</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                size="lg"
                className="w-full h-16 text-lg gap-3 bg-orange-600 hover:bg-orange-700 shadow-lg transition-all hover:scale-[1.02] text-white"
                onClick={() => handleLogin('voter')}
              >
                <User className="h-6 w-6" />
                Enter Voter Portal
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-input" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Official Access</span>
                </div>
              </div>
              <Button
                variant="outline"
                size="lg"
                className="w-full h-16 text-lg gap-3 border-2 transition-all hover:scale-[1.02] bg-secondary text-secondary-foreground"
                onClick={() => handleLogin('admin')}
              >
                <ShieldAlert className="h-6 w-6" />
                Admin Command Center
              </Button>
            </CardContent>
          </Card>
          <p className="mt-8 text-sm text-muted-foreground">
            © 2024 FrankoCast Ghana. Multi-Factor Identity Verification via Registered Phone ID.
          </p>
        </div>
      </div>
    </div>
  );
}