import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Vote, CheckCircle2, LayoutGrid, LogOut, Info, Trophy, ShieldCheck } from 'lucide-react';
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
    refetchInterval: 10000
  });
  if (!user) {
    navigate('/');
    return null;
  }
  const formatGhanaDate = (ts: number) => {
    try {
      return format(new Date(ts), 'do MMMM yyyy');
    } catch (e) {
      return new Date(ts).toLocaleDateString();
    }
  };
  const maskPhone = (phone: string) => {
    if (!phone) return 'Verified Identity';
    const clean = phone.replace('+', '');
    if (clean.length < 8) return phone;
    return `+${clean.substring(0, 3)} ******${clean.slice(-3)}`;
  };
  const districtElections = elections?.filter(e =>
    e.targetDistrict === 'National' || e.targetDistrict === user.district
  ) || [];
  const openElections = districtElections.filter(e => e.status === 'active');
  const closedElections = districtElections.filter(e => e.status === 'closed');
  const displayElections = focusId ? openElections.filter(e => e.id === focusId) : openElections;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SEO 
        title="Your Voter Dashboard"
        description="Access your eligible elections and cast your vote securely using your verified Ghana phone identity."
        ogImage="https://images.unsplash.com/photo-1577563908411-5077b6dc7624?auto=format&fit=crop&q=80&w=1200"
      />
      <ThemeToggle />
      <div className="py-8 md:py-12 space-y-12 animate-fade-in">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 bg-card/30 backdrop-blur rounded-2xl border border-border/50">
          <div className="space-y-2">
            <h1 className="text-3xl font-display font-bold tracking-tight">Identity Dashboard</h1>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-lg font-semibold">{user.name}</span>
              <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 text-xs font-mono font-bold border border-blue-100">
                <ShieldCheck className="h-3 w-3" /> {maskPhone(user.phone)}
              </div>
              <Badge variant="secondary" className="uppercase tracking-widest text-[10px]">{user.district || 'National'}</Badge>
            </div>
          </div>
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors" onClick={() => { logout(); navigate('/'); }}>
            <LogOut className="h-4 w-4" /> Secure Sign Out
          </Button>
        </header>
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Vote className="h-5 w-5 text-blue-500" />
              <h2 className="text-2xl font-bold">{focusId ? 'Targeted Election Access' : 'Active Polls'}</h2>
            </div>
            {focusId && (
              <Button variant="outline" size="sm" onClick={() => setSearchParams({})}>Show all polls</Button>
            )}
          </div>
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />)}
            </div>
          ) : displayElections.length === 0 ? (
            <Card className="bg-muted/30 border-dashed border-2 p-12 text-center">
              <Info className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground font-medium">No active elections currently match your eligibility criteria.</p>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayElections.map(election => {
                const hasVoted = election.votedUserIds.includes(user.id);
                return (
                  <Card key={election.id} className={cn(
                    "group overflow-hidden border-2 transition-all",
                    hasVoted ? "bg-muted/20 opacity-80" : "hover:border-blue-500 hover:shadow-xl",
                    election.id === focusId && "border-blue-500 ring-4 ring-blue-500/10 shadow-glow"
                  )}>
                    <div className={cn("h-1.5 w-full", hasVoted ? "bg-emerald-500" : "bg-blue-600")} />
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-xl font-bold line-clamp-1">{election.title}</CardTitle>
                        {hasVoted && (
                          <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200">
                            VERIFIED
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="line-clamp-2 mt-1">{election.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
                        <LayoutGrid className="h-3 w-3" /> {election.candidates.length} Registered Candidates
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button
                        className={cn("w-full h-11 transition-all", hasVoted ? "bg-secondary" : "bg-blue-600 hover:bg-blue-700 text-white font-bold")}
                        disabled={hasVoted}
                        onClick={() => navigate(`/voter/election/${election.id}`)}
                      >
                        {hasVoted ? 'Ballot Recorded' : 'Cast Your Vote'}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
        {closedElections.length > 0 && !focusId && (
          <section className="space-y-6 pt-12 border-t">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-orange-500" />
              <h2 className="text-2xl font-bold">Concluded Elections</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {closedElections.map(election => (
                <Card key={election.id} className="bg-card shadow-soft border-none opacity-90 grayscale-[0.5] hover:grayscale-0 transition-all">
                  <CardHeader>
                    <CardTitle className="text-lg">{election.title}</CardTitle>
                    <CardDescription className="text-xs uppercase font-bold tracking-widest text-muted-foreground mt-1">
                      Concluded: {formatGhanaDate(election.createdAt)}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Button variant="outline" className="w-full font-bold" onClick={() => navigate(`/voter/results/${election.id}`)}>
                      View Results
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