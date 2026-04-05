import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Vote, CheckCircle2, Calendar, LayoutGrid, LogOut, Info } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/useAuthStore';
import type { Election } from '@shared/types';
import { ThemeToggle } from '@/components/ThemeToggle';
export function VoterDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const { data: elections, isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => api<Election[]>('/api/elections'),
    refetchInterval: 5000 // Real-time polling
  });
  if (!user) {
    navigate('/');
    return null;
  }
  const votedElections = elections?.filter(e => e.votedUserIds.includes(user.id)) || [];
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ThemeToggle />
      <div className="py-8 md:py-12 space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-display font-bold tracking-tight">Voter Dashboard</h1>
            <p className="text-muted-foreground text-lg">
              Welcome, <span className="text-foreground font-semibold">{user.name}</span>. 
              Region: <Badge variant="outline">{user.district || 'Unassigned'}</Badge>
            </p>
          </div>
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground" onClick={() => { logout(); navigate('/'); }}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </header>
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Vote className="h-5 w-5 text-blue-500" />
            <h2 className="text-2xl font-bold">Open Polls</h2>
          </div>
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />)}
            </div>
          ) : elections?.length === 0 ? (
            <Card className="bg-muted/50 border-dashed border-2 p-12 text-center">
              <Info className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">There are currently no active elections scheduled for your district.</p>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {elections?.map(election => {
                const hasVoted = election.votedUserIds.includes(user.id);
                return (
                  <Card key={election.id} className={`group overflow-hidden border-2 transition-all ${hasVoted ? 'bg-muted/30 opacity-80' : 'hover:border-blue-500/50 hover:shadow-xl'}`}>
                    <div className={`h-2 w-full ${hasVoted ? 'bg-muted' : 'bg-blue-600'}`} />
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-xl font-bold">{election.title}</CardTitle>
                        {hasVoted && (
                          <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200 gap-1 px-3 py-1">
                            <CheckCircle2 className="h-3 w-3" /> Registered
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="line-clamp-2">{election.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {election.status.toUpperCase()}</div>
                        <div className="flex items-center gap-1"><LayoutGrid className="h-4 w-4" /> {election.candidates.length} Candidates</div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button
                        className={`w-full h-12 text-lg ${hasVoted ? 'bg-secondary' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
                        disabled={hasVoted || election.status !== 'active'}
                        onClick={() => navigate(`/voter/election/${election.id}`)}
                      >
                        {hasVoted ? 'Ballot Cast' : election.status === 'active' ? 'Cast Your Vote' : 'Closed'}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
        {votedElections.length > 0 && (
          <section className="space-y-6 pt-12 border-t">
            <h2 className="text-2xl font-bold">Your Voting History</h2>
            <div className="space-y-4">
              {votedElections.map(election => (
                <div key={election.id} className="flex items-center justify-between p-4 rounded-lg bg-emerald-500/5 border border-emerald-200/20">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <div>
                      <p className="font-semibold">{election.title}</p>
                      <p className="text-xs text-muted-foreground italic">Anonymous Ballot Verified</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-emerald-600 border-emerald-200">Receipt Issued</Badge>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}