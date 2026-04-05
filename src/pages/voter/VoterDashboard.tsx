import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Vote, CheckCircle2, LayoutGrid, LogOut, Info, Trophy, ShieldCheck, User } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/useAuthStore';
import type { Election } from '@shared/types';
import { ThemeToggle } from '@/components/ThemeToggle';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { SEO } from '@/components/SEO';
export function VoterDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get('focus');
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const { data: elections, isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => api<Election[]>('/api/elections'),
    refetchInterval: 15000
  });
  const maskPhone = (phone?: string) => {
    if (!phone) return 'Verified Identity';
    try {
      const clean = phone.replace('+', '');
      if (clean.length < 10) return phone;
      // Format: +233 ******789
      return `+${clean.substring(0, 3)} ******${clean.slice(-3)}`;
    } catch {
      return 'Verified Identity';
    }
  };
  const { openElections, closedElections } = useMemo(() => {
    if (!elections || !user) return { openElections: [], closedElections: [] };
    const relevant = elections.filter(e =>
      e.targetDistrict === 'National' || e.targetDistrict === user.district
    );
    return {
      openElections: relevant.filter(e => e.status === 'active'),
      closedElections: relevant.filter(e => e.status === 'closed')
    };
  }, [elections, user]);
  const displayElections = focusId 
    ? openElections.filter(e => e.id === focusId) 
    : openElections;
  if (!user) {
    navigate('/');
    return null;
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SEO
        title="Voter Dashboard"
        description="Securely cast your vote and view election results using your verified Ghana identity."
        ogImage="https://images.unsplash.com/photo-1577563908411-5077b6dc7624?auto=format&fit=crop&q=80&w=1200"
      />
      <ThemeToggle />
      <div className="py-8 md:py-12 space-y-10 animate-fade-in">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 md:p-8 bg-card/40 backdrop-blur-sm rounded-3xl border border-border/50 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <User className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">{user.name}</h1>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[11px] font-mono font-bold border border-blue-100/50">
                  <ShieldCheck className="h-3 w-3" /> {maskPhone(user.phone)}
                </div>
                <Badge variant="secondary" className="uppercase tracking-widest text-[9px] font-bold py-0.5">{user.district || 'National'}</Badge>
              </div>
            </div>
          </div>
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all group px-4" onClick={() => { logout(); navigate('/'); }}>
            <LogOut className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" /> Secure Sign Out
          </Button>
        </header>
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center">
                <Vote className="h-4 w-4 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                {focusId ? 'Direct Election Access' : 'Active Ballots'}
              </h2>
            </div>
            {focusId && (
              <Button variant="outline" size="sm" className="rounded-full px-4" onClick={() => setSearchParams({})}>
                Browse all ballots
              </Button>
            )}
          </div>
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-3xl bg-muted/50 animate-pulse" />)}
            </div>
          ) : displayElections.length === 0 ? (
            <Card className="bg-muted/10 border-dashed border-2 py-20 text-center rounded-3xl">
              <div className="h-16 w-16 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Info className="h-8 w-8 text-muted-foreground/60" />
              </div>
              <p className="text-muted-foreground font-medium text-lg">No active elections currently match your district.</p>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayElections.map(election => {
                const hasVoted = election.votedUserIds.includes(user.id);
                const isFocused = election.id === focusId;
                return (
                  <Card key={election.id} className={cn(
                    "group overflow-hidden border-2 transition-all duration-300 rounded-3xl bg-card/50",
                    hasVoted ? "opacity-75 grayscale-[0.2]" : "hover:border-blue-500 hover:shadow-2xl hover:bg-card",
                    isFocused && "border-blue-500 ring-4 ring-blue-500/10 animate-pulse-slow"
                  )}>
                    <div className={cn("h-2 w-full", hasVoted ? "bg-emerald-500" : "bg-blue-600")} />
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start gap-4">
                        <CardTitle className="text-xl font-bold leading-snug">{election.title}</CardTitle>
                        {hasVoted && (
                          <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200/50 uppercase text-[9px] shrink-0">
                            Verified
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="line-clamp-2 mt-2 leading-relaxed">{election.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pb-6">
                      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        <LayoutGrid className="h-3 w-3" /> {election.candidates.length} Candidates
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0">
                      <Button
                        className={cn(
                          "w-full h-12 rounded-2xl font-bold text-sm transition-all",
                          hasVoted 
                            ? "bg-secondary/50 text-muted-foreground cursor-default" 
                            : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 active:scale-95"
                        )}
                        disabled={hasVoted}
                        onClick={() => navigate(`/voter/election/${election.id}`)}
                      >
                        {hasVoted ? 'Ballot Cast' : 'Vote Now'}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
        {closedElections.length > 0 && !focusId && (
          <section className="space-y-6 pt-12 border-t border-border/50">
            <div className="flex items-center gap-3 px-2">
              <div className="h-8 w-8 rounded-lg bg-orange-100 dark:bg-orange-950/40 flex items-center justify-center">
                <Trophy className="h-4 w-4 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Recent Outcomes</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {closedElections.map(election => (
                <Card key={election.id} className="bg-card/30 shadow-sm border-none group hover:bg-card/50 transition-all rounded-3xl overflow-hidden">
                  <CardHeader>
                    <CardTitle className="text-lg leading-tight">{election.title}</CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mt-2">
                      Concluded {format(new Date(election.createdAt), 'MMM yyyy')}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="pt-0 pb-6">
                    <Button 
                      variant="outline" 
                      className="w-full font-bold rounded-2xl border-2 hover:bg-accent group-hover:border-accent transition-all" 
                      onClick={() => navigate(`/voter/results/${election.id}`)}
                    >
                      Certify Results
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}