import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Vote, CheckCircle2, Calendar, LayoutGrid, LogOut, Info, Trophy, Sparkles } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/useAuthStore';
import type { Election } from '@shared/types';
import { ThemeToggle } from '@/components/ThemeToggle';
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
  // Filter based on user district
  const districtElections = elections?.filter(e =>
    e.targetDistrict === 'National' || e.targetDistrict === user.district
  ) || [];
  const openElections = districtElections.filter(e => e.status === 'active');
  const closedElections = districtElections.filter(e => e.status === 'closed');
  // Priority focus logic
  const focusedElection = focusId ? openElections.find(e => e.id === focusId) : null;
  const displayElections = focusedElection ? [focusedElection] : openElections;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ThemeToggle />
      <div className="py-8 md:py-12 space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-display font-bold tracking-tight">Voter Dashboard</h1>
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground text-lg">
              Welcome, <span className="text-foreground font-semibold">{user.name}</span>.
              Region: <Badge variant="secondary">{user.district || 'Unassigned'}</Badge>
            </div>
          </div>
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground" onClick={() => { logout(); navigate('/'); }}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </header>
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Vote className="h-5 w-5 text-blue-500" />
              <h2 className="text-2xl font-bold">{focusId ? 'Direct Link Access' : 'Open Polls'}</h2>
            </div>
            {focusId && (
              <Button variant="outline" size="sm" onClick={() => setSearchParams({})}>
                Show all elections
              </Button>
            )}
          </div>
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />)}
            </div>
          ) : displayElections.length === 0 ? (
            <Card className="bg-muted/30 border-dashed border-2 p-12 text-center">
              <Info className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground font-medium">No active elections matching your current view.</p>
              {focusId && <Button variant="link" onClick={() => setSearchParams({})}>View other polls</Button>}
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayElections.map(election => {
                const hasVoted = election.votedUserIds.includes(user.id);
                const isFocused = election.id === focusId;
                return (
                  <Card key={election.id} className={`group overflow-hidden border-2 transition-all ${hasVoted ? 'bg-muted/20 opacity-90' : isFocused ? 'border-blue-500 shadow-glow' : 'hover:border-blue-500/50 hover:shadow-xl'}`}>
                    <div className={`h-2 w-full ${hasVoted ? 'bg-emerald-500' : 'bg-blue-600'}`} />
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <CardTitle className="text-xl font-bold">{election.title}</CardTitle>
                          {isFocused && (
                            <div className="flex items-center gap-1 text-xs font-bold text-blue-600 uppercase tracking-tighter">
                              <Sparkles className="h-3 w-3" /> Targeted Election
                            </div>
                          )}
                        </div>
                        {hasVoted && (
                          <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200">
                            <CheckCircle2 className="h-3 w-3 mr-1" /> Registered
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="line-clamp-2 mt-1">{election.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1"><LayoutGrid className="h-4 w-4" /> {election.candidates.length} Candidates</div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button
                        className={`w-full h-11 ${hasVoted ? 'bg-secondary' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
                        disabled={hasVoted}
                        onClick={() => navigate(`/voter/election/${election.id}`)}
                      >
                        {hasVoted ? 'Ballot Cast' : 'Cast Your Vote'}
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
                <Card key={election.id} className="bg-muted/10 border-muted">
                  <CardHeader>
                    <CardTitle className="text-lg">{election.title}</CardTitle>
                    <CardDescription>Finalized results are now public.</CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Button variant="outline" className="w-full gap-2" onClick={() => navigate(`/voter/results/${election.id}`)}>
                      View Official Tally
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